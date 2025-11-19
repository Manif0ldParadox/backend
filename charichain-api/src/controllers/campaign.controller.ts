// src/controllers/campaign.controller.ts
import { Response } from "express";
import { prisma } from "../lib/prisma";
import { z } from "zod";
import type { AuthRequest } from "../middleware/auth";

const campaignSchema = z.object({
  title: z.string().min(3).trim(),
  description: z.string().min(10).trim(),

  // Terima: undefined, null, atau string. "" akan diubah ke undefined.
  imageUrl: z.preprocess((v) => {
    if (typeof v === "string") {
      const t = v.trim();
      return t.length === 0 ? undefined : t;
    }
    return v === "" ? undefined : v;
  }, z.string().url().optional().nullable()),

  // Coerce agar "78000000" (string) otomatis jadi number
  goalAmount: z.coerce.number().int().positive(),
  status: z.enum(["ACTIVE", "COMPLETED", "ARCHIVED"]).optional(),
});

export async function listCampaigns(req: AuthRequest, res: Response) {
  const status = (req.query.status as string) ?? undefined;
  const data = await prisma.campaign.findMany({
    where: status ? { status: status as any } : undefined,
    orderBy: { createdAt: "desc" },
  });
  res.json(data);
}

export async function getCampaign(req: AuthRequest, res: Response) {
  const id = Number(req.params.id);
  const c = await prisma.campaign.findUnique({ where: { id } });
  if (!c) return res.status(404).json({ message: "Not found" });
  res.json(c);
}

// helper sederhana
function normalizeUnsplash(url?: string | null): string | null | undefined {
  if (!url) return url;
  const u = url.trim();
  const m = u.match(/unsplash\.com\/photos\/([A-Za-z0-9_-]+)/);
  if (!m) return u;
  const slugOrId = m[1]; // contoh: "turned-on-laptop-on-table-HyTwtsk8XqA"
  // ambil ID di belakang (setelah tanda -) bila ada
  const id = slugOrId.split("-").pop() || slugOrId;
  return `https://source.unsplash.com/${id}/1200x800`;
}

export async function createCampaign(req: AuthRequest, res: Response) {
  try {
    // Debug bila perlu:
    // console.log("BODY:", req.body);

    const body = campaignSchema.parse(req.body);

    const created = await prisma.campaign.create({
      data: {
        title: body.title,
        description: body.description,
        imageUrl: normalizeUnsplash(body.imageUrl ?? null),
        goalAmount: body.goalAmount,
        ownerId: req.user!.id,
        status: body.status ?? "ACTIVE",
      },
    });

    res.status(201).json(created);
  } catch (e: any) {
    res.status(400).json({ message: e?.issues ?? e?.message ?? "Bad request" });
  }
}

export async function updateCampaign(req: AuthRequest, res: Response) {
  const id = Number(req.params.id);
  try {
    const body = campaignSchema.partial().parse(req.body);
    const updated = await prisma.campaign.update({
      where: { id },
      data: {
        ...(body.title && { title: body.title }),
        ...(body.description && { description: body.description }),
        ...(body.goalAmount !== undefined && { goalAmount: body.goalAmount }),
        ...(body.status && { status: body.status }),
        ...(body.imageUrl !== undefined && {
          imageUrl: normalizeUnsplash(body.imageUrl) ?? null,
        }),
      },
    });

    res.json(updated);
  } catch (e: any) {
    res.status(400).json({ message: e?.issues ?? e?.message ?? "Bad request" });
  }
}

export async function deleteCampaign(req: AuthRequest, res: Response) {
  const id = Number(req.params.id);
  await prisma.campaign.delete({ where: { id } });
  res.json({ success: true });
}
