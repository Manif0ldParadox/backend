import express from "express";
import cors from "cors";

import authRoutes from "./routes/auth.routes";
import campaignRoutes from "./routes/campaign.routes";
import donationRoutes from "./routes/donation.routes";
import paymentRoutes from "./routes/payment.routes";
import webhookRoutes from "./routes/webhook.routes";

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/auth", authRoutes);
app.use("/campaigns", campaignRoutes);
app.use("/donations", donationRoutes); // -> /donations/...
app.use("/payments", paymentRoutes); // -> /payments/charge
app.use("/webhook", webhookRoutes); // -> /webhook/midtrans

app.use((_, res) => res.status(404).json({ message: "Not Found" }));

export default app;
