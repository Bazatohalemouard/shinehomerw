import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const prisma = new PrismaClient();
async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_INITIAL_PASSWORD;
  if (!email || !password || password.length < 12) throw new Error("Set ADMIN_EMAIL and ADMIN_INITIAL_PASSWORD (minimum 12 characters) in .env first.");
  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.adminUser.upsert({ where: { email }, update: { passwordHash, role: "SUPER_ADMIN" }, create: { email, passwordHash, role: "SUPER_ADMIN" } });
  console.log("Admin account ready:", email);
}
main().finally(() => prisma.$disconnect());
