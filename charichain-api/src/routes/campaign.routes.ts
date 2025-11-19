import { Router } from "express";
import { requireAuth, requireAdmin } from "../middleware/auth";
import {
  listCampaigns,
  getCampaign,
  createCampaign,
  updateCampaign,
  deleteCampaign,
} from "../controllers/campaign.controller";

const r = Router();

// public (atau sesuai kebutuhanmu)
r.get("/", listCampaigns);
r.get("/:id", getCampaign);

// ADMIN only:
r.post("/", requireAuth, requireAdmin, createCampaign);
r.put("/:id", requireAuth, requireAdmin, updateCampaign);
r.delete("/:id", requireAuth, requireAdmin, deleteCampaign);

export default r;
