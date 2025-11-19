// src/controllers/auth.controller.ts
import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z, ZodError } from "zod";
import { prisma } from "../lib/prisma";

const JWT_SECRET = process.env.JWT_SECRET || "supersecret_dev";

const registerSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter"),
  email: z.string().email("Format email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
});

const loginSchema = z.object({
  email: z.string().email("Format email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
});

function signToken(payload: { id: number; role: "USER" | "ADMIN" }) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export async function register(req: Request, res: Response) {
  try {
    const body = registerSchema.parse(req.body);

    // cek email unik
    const exists = await prisma.user.findUnique({
      where: { email: body.email },
    });
    if (exists) {
      return res.status(409).json({ message: "Email sudah terdaftar" });
    }

    // hash password
    const passwordHash = await bcrypt.hash(body.password, 10);

    // buat user
    const created = await prisma.user.create({
      data: { name: body.name, email: body.email, passwordHash, role: "USER" },
      select: { id: true, name: true, email: true, role: true },
    });

    // generate token dan kembalikan struktur yang sama dengan /auth/login
    const token = signToken({
      id: created.id,
      role: created.role as "USER" | "ADMIN",
    });
    return res.status(201).json({ token, user: created });
  } catch (e: any) {
    if (e instanceof ZodError) {
      return res
        .status(400)
        .json({ message: e.errors[0]?.message || "Bad request" });
    }
    // Prisma unique constraint safeguard (kalau balapan request)
    if (e?.code === "P2002") {
      return res.status(409).json({ message: "Email sudah terdaftar" });
    }
    console.error("register error:", e);
    return res.status(500).json({ message: e.message || "Register failed" });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const body = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({ where: { email: body.email } });
    if (!user)
      return res.status(401).json({ message: "Email atau password salah" });

    const ok = await bcrypt.compare(body.password, user.passwordHash);
    if (!ok)
      return res.status(401).json({ message: "Email atau password salah" });

    const payload = { id: user.id, role: user.role as "USER" | "ADMIN" };
    const token = signToken(payload);

    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (e: any) {
    if (e instanceof ZodError) {
      return res
        .status(400)
        .json({ message: e.errors[0]?.message || "Bad request" });
    }
    console.error("login error:", e);
    return res.status(500).json({ message: e.message || "Login failed" });
  }
}

export async function me(req: any, res: Response) {
  try {
    if (!req.user?.id) return res.status(401).json({ message: "Unauthorized" });

    const u = await prisma.user.findUnique({
      where: { id: Number(req.user.id) },
      select: { id: true, name: true, email: true, role: true },
    });
    if (!u) return res.status(404).json({ message: "User not found" });

    return res.json(u);
  } catch (e: any) {
    console.error("me error:", e);
    return res
      .status(500)
      .json({ message: e.message || "Failed to fetch user" });
  }
}
