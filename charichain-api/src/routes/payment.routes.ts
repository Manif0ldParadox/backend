import { Router } from "express";
import { charge } from "../controllers/payment.controller";
import { requireAuth } from "../middleware/auth"; // ⬅️ tambahkan

const r = Router();

// endpoint bayar: WAJIB AUTH
r.post("/charge", requireAuth, charge); // ⬅️ ubah: tambahkan requireAuth

export default r;
