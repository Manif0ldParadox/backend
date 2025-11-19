import { Response } from "express";
import { prisma } from "../lib/prisma";
import { z } from "zod";
import { AuthRequest } from "../middleware/auth";

const donationSchema = z.object({
  campaignId: z.number().int().positive(),
  amount: z.number().int().positive(),
  paymentMethod: z.enum(["QRIS", "EWALLET", "BANK"]).optional(),
});

export async function createDonation(req: AuthRequest, res: Response) {
  try {
    const payload = donationSchema.parse({
      campaignId: Number(req.body.campaignId),
      amount: Number(req.body.amount),
      paymentMethod: req.body.paymentMethod,
    });

    const created = await prisma.donation.create({
      data: {
        userId: req.user!.id,
        campaignId: payload.campaignId,
        amount: payload.amount,
        paymentStatus: "PENDING",
      },
    });
    res.status(201).json(created);
  } catch (e: any) {
    res.status(400).json({ message: e.message ?? "Bad request" });
  }
}

export async function myDonations(req: AuthRequest, res: Response) {
  const list = await prisma.donation.findMany({
    where: { userId: req.user!.id },
    orderBy: { createdAt: "desc" },
  });
  res.json(list);
}

export async function donationsByCampaign(req: AuthRequest, res: Response) {
  const campaignId = Number(req.params.campaignId);
  const list = await prisma.donation.findMany({
    where: { campaignId },
    orderBy: { createdAt: "desc" },
  });
  res.json(list);
}
