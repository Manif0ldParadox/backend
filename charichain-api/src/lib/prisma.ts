import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient(); // named export
export default prisma; // default export (opsional, biar dua-duanya jalan)
