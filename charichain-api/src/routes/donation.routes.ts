import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import {
  createDonation,
  myDonations,
  donationsByCampaign,
} from "../controllers/donation.controller";
import { prisma } from "../lib/prisma"; // ✅ named import (sudah cocok dengan export di atas)

const r = Router();

// prefix akhir: /donations
r.post("/", requireAuth, createDonation);
r.get("/mine", requireAuth, myDonations);
r.get("/campaign/:campaignId", donationsByCampaign);

// ✅ polling status donasi
r.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const d = await prisma.donation.findUnique({ where: { id } });
  if (!d) return res.status(404).json({ message: "Not found" });
  res.json(d);
});

export default r;
