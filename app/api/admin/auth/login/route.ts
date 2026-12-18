import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";
export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    if (typeof email !== "string" || typeof password !== "string" || password.length > 200) return NextResponse.json({error:"Invalid email or password."},{status:400});
    const admin = await prisma.adminUser.findUnique({where:{email:email.trim().toLowerCase()}});
    if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) return NextResponse.json({error:"Invalid email or password."},{status:401});
    await createSession(admin.id);
    return NextResponse.json({success:true,email:admin.email});
  } catch { return NextResponse.json({error:"Unable to sign in. Check server configuration."},{status:500}); }
}
