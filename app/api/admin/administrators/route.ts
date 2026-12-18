import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

async function superAdmin() {
  const session = await getSession();
  if (!session) return null;
  const admin = await prisma.adminUser.findUnique({ where: { id: session.adminId } });
  return admin?.role === "SUPER_ADMIN" ? admin : null;
}

export async function GET() {
  const actor = await superAdmin();
  if (!actor) return NextResponse.json({ error: "Super administrator access required." }, { status: 403 });
  const admins = await prisma.adminUser.findMany({
    select: { id: true, email: true, role: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json(admins);
}

export async function POST(req: Request) {
  const actor = await superAdmin();
  if (!actor) return NextResponse.json({ error: "Super administrator access required." }, { status: 403 });
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 12) {
      return NextResponse.json({ error: "Enter a valid email and a temporary password of at least 12 characters." }, { status: 400 });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const created = await prisma.adminUser.create({
      data: { email, passwordHash, role: "ADMIN" },
      select: { id: true, email: true, role: true, createdAt: true },
    });
    return NextResponse.json(created, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not create administrator. This email may already be registered." }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const actor = await superAdmin();
  if (!actor) return NextResponse.json({ error: "Super administrator access required." }, { status: 403 });
  try {
    const { id } = await req.json();
    if (!id || id === actor.id) return NextResponse.json({ error: "You cannot remove your own account." }, { status: 400 });
    const target = await prisma.adminUser.findUnique({ where: { id: String(id) } });
    if (!target) return NextResponse.json({ error: "Administrator not found." }, { status: 404 });
    if (target.role === "SUPER_ADMIN") {
      const count = await prisma.adminUser.count({ where: { role: "SUPER_ADMIN" } });
      if (count <= 1) return NextResponse.json({ error: "At least one Super Admin must remain." }, { status: 400 });
    }
    await prisma.adminUser.delete({ where: { id: String(id) } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Could not remove administrator." }, { status: 400 });
  }
}
