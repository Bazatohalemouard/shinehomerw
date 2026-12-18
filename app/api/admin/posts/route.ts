import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
export async function GET() {
  if (!await getSession()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(await prisma.storePost.findMany({ orderBy: { createdAt: "desc" } }));
}
export async function POST(req: Request) {
  if (!await getSession()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await req.json();
    const title = String(body.title || "").trim();
    const content = String(body.content || "").trim();
    const image = String(body.image || "").trim();
    if (!title) return NextResponse.json({ error: "A post title is required." }, { status: 400 });
    const post = await prisma.storePost.create({ data: { title, content, image, active: body.active !== false } });
    return NextResponse.json(post, { status: 201 });
  } catch { return NextResponse.json({ error: "Could not publish this post." }, { status: 400 }); }
}
export async function PATCH(req: Request) {
  if (!await getSession()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await req.json();
    const post = await prisma.storePost.update({ where: { id: String(body.id) }, data: { active: Boolean(body.active) } });
    return NextResponse.json(post);
  } catch { return NextResponse.json({ error: "Could not update post." }, { status: 400 }); }
}
export async function DELETE(req: Request) {
  if (!await getSession()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { id } = await req.json();
    await prisma.storePost.delete({ where: { id: String(id) } });
    return NextResponse.json({ success: true });
  } catch { return NextResponse.json({ error: "Could not delete post." }, { status: 400 }); }
}
