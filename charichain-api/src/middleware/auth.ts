import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthRequest extends Request {
  user?: { id: number; role: "USER" | "ADMIN" };
}

const JWT_SECRET = process.env.JWT_SECRET || "supersecret_dev";

export function requireAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  const h = req.headers.authorization;
  if (!h?.startsWith("Bearer "))
    return res.status(401).json({ message: "Unauthorized" });
  try {
    const token = h.slice(7);
    const payload = jwt.verify(token, JWT_SECRET) as {
      id: number;
      role: "USER" | "ADMIN";
    };
    req.user = { id: payload.id, role: payload.role };
    next();
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
}

export function requireAdmin(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  if (!req.user || req.user.role !== "ADMIN") {
    return res.status(403).json({ message: "Forbidden (admin only)" });
  }
  next();
}
