import { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { PaymentStatus } from "@prisma/client";
import { snap } from "../lib/midtransClient"; // pastikan getSnap atau snap diexport dari file ini
import dotenv from "dotenv";

dotenv.config();

export const charge = async (req: Request, res: Response) => {
  try {
    const {
      amount,
      method,
      campaignId,
      donorName,
      donorEmail,
      userId: userIdBody,
    } = req.body;

    // Ambil userId dari token (Auth) atau body (kalau tes via Postman)
    const userId = Number((req as any).user?.id ?? userIdBody);
    if (!userId) {
      return res
        .status(400)
        .json({ message: "userId is required (from token or body)" });
    }

    const m = String(method || "QRIS").toLowerCase();

    // 1️⃣ Simpan donasi status awal (PENDING)
    const donation = await prisma.donation.create({
      data: {
        userId,
        campaignId,
        amount,
        donorName: donorName || "Anon Donor",
        donorEmail: donorEmail || "anon@example.com",
        paymentStatus: PaymentStatus.PENDING,
        paymentMethod: m.toUpperCase(),
      },
    });

    // 2️⃣ Buat orderId unik
    const orderId = `don-${donation.id}-${Date.now()}`;

    // 3️⃣ Siapkan parameter Midtrans
    const params: any = {
      transaction_details: {
        order_id: orderId,
        gross_amount: amount,
      },
      customer_details: {
        first_name: donorName || "Donor",
        email: donorEmail || "donor@example.com",
      },
      callbacks: {
        finish:
          process.env.APP_BASE_URL || "http://localhost:8080/payments/finish",
      },
    };

    if (m === "qris") {
      params.payment_type = "qris";
    } else if (m === "ewallet") {
      params.payment_type = "gopay";
      params.gopay = {
        enable_callback: true,
        callback_url: params.callbacks.finish,
      };
    } else if (m === "bank") {
      params.payment_type = "bank_transfer";
      params.bank_transfer = { bank: "bca" };
    }

    // 4️⃣ Kirim ke Midtrans
    console.log("🟡 Midtrans params:", JSON.stringify(params, null, 2));

    let resp: any;
    try {
      resp = await snap.createTransaction(params);
      console.log("🟢 Midtrans response:", resp);
    } catch (err: any) {
      console.error(
        "❌ Midtrans error:",
        err.ApiResponse || err.message || err
      );
      return res
        .status(500)
        .json({ message: "Midtrans charge failed", detail: err.message });
    }

    // 5️⃣ Ambil URL / token dari Midtrans response
    const redirectUrl =
      resp.redirect_url ||
      resp.actions?.find((a: any) => a.name?.includes("deeplink"))?.url ||
      null;

    const qrisUrl =
      resp.qris_url ||
      resp.actions?.find((a: any) =>
        ["generate-qr-code", "deeplink-redirect"].includes(a.name)
      )?.url ||
      null;

    const txToken = resp.token || null;

    // 6️⃣ Update data donasi di database
    await prisma.donation.update({
      where: { id: donation.id },
      data: { orderId, paymentTxId: txToken, redirectUrl, qrisUrl },
    });

    // 7️⃣ Kirim respons ke frontend
    return res.json({
      donationId: donation.id,
      paymentMethod: m.toUpperCase(),
      redirectUrl,
      qrisUrl,
    });
  } catch (e: any) {
    console.error("🚨 Payment error:", e);
    return res
      .status(500)
      .json({ message: e.message || "Midtrans charge failed" });
  }
};
