import { Router } from "express";
import { midtransWebhook } from "../controllers/webhook.controller"; // ✅ betul

const r = Router();

// final URL: /webhook/midtrans
r.post("/midtrans", midtransWebhook);

export default r;
