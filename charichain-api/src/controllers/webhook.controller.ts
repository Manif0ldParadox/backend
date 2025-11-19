import { Request, Response } from "express";
import crypto from "crypto";
import { prisma } from "../lib/prisma";
import { PaymentStatus } from "@prisma/client";
import { getOnchain } from "../lib/onchain";

// Fungsi helper untuk mapping status Midtrans ke enum PaymentStatus
function mapMidtransStatus(s: string): PaymentStatus {
  const x = s.toLowerCase();
  if (x === "settlement" || x === "capture" || x === "success")
    return PaymentStatus.SETTLEMENT;
  if (["deny", "cancel", "expire", "failure"].includes(x))
    return PaymentStatus.FAILED;
  return PaymentStatus.PENDING;
}

// Controller utama webhook
export const midtransWebhook = async (req: Request, res: Response) => {
  try {
    const {
      order_id,
      status_code,
      gross_amount,
      signature_key,
      transaction_status,
    } = req.body;

    // 1) Verifikasi signature
    const serverKey = process.env.MIDTRANS_SERVER_KEY as string;
    const calcSig = crypto
      .createHash("sha512")
      .update(order_id + status_code + gross_amount + serverKey)
      .digest("hex");

    if (calcSig !== signature_key)
      return res.status(401).json({ message: "Invalid signature" });

    // 2) Cari data donasi berdasarkan order_id
    const donation = await prisma.donation.findUnique({
      where: { orderId: order_id },
    });

    if (!donation)
      return res.status(404).json({ message: "Donation not found" });

    // 3) Map status midtrans → PaymentStatus dan hanya update bila berubah
    const newStatus = mapMidtransStatus(transaction_status);

    if (donation.paymentStatus !== newStatus) {
      // 3.1) Update status pembayaran di database
      await prisma.donation.update({
        where: { id: donation.id },
        data: { paymentStatus: newStatus },
      });

      // 3.2) Jika naik menjadi SETTLEMENT → tambahkan ke collectedAmount campaign
      if (newStatus === PaymentStatus.SETTLEMENT) {
        await prisma.campaign.update({
          where: { id: donation.campaignId },
          data: { collectedAmount: { increment: donation.amount } },
        });
      }
      // (opsional) Jika ingin handle penurunan dari SETTLEMENT, bisa tambahkan decrement di sini.
    }

    // 4) Jika status saat ini SETTLEMENT, catat di blockchain (sekali saja)
    if (newStatus === PaymentStatus.SETTLEMENT) {
      const rec = await prisma.donation.findUnique({
        where: { orderId: order_id },
      });

      if (rec && !rec.chainTxHash) {
        const { contract } = getOnchain();

        // anggap donor belum punya wallet → kirim address 0 sebagai placeholder
        const tx = await contract.recordDonation(
          "0x0000000000000000000000000000000000000000",
          rec.campaignId,
          BigInt(rec.amount), // nominal rupiah sebagai integer
          rec.orderId || ""
        );

        const receipt = await tx.wait();
        await prisma.donation.update({
          where: { id: rec.id },
          data: {
            chainTxHash: receipt?.hash ?? tx.hash,
            chainNetwork: "polygon-amoy",
          },
        });

        console.log("✅ Donation recorded on-chain:", tx.hash);
      }
    }

    return res.json({ ok: true });
  } catch (e: any) {
    console.error("❌ Webhook error:", e);
    return res.status(500).json({ message: e.message || "Webhook failed" });
  }
};
