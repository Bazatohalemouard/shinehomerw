import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 90);
async function authorized() { return !!(await getSession()); }

export async function GET() {
  if (!await authorized()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const products = await prisma.product.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json(products);
}
export async function POST(req: Request) {
  if (!await authorized()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const b = await req.json();
    const name = String(b.name || "").trim(), category = String(b.category || "").trim(), image = String(b.image || "").trim();
    const price = Number(b.price), stock = Number(b.stock);
    if (!name || !category || !image || !Number.isSafeInteger(price) || price < 0 || !Number.isSafeInteger(stock) || stock < 0)
      return NextResponse.json({ error: "Enter product name, category, photo, valid price and stock." }, { status: 400 });
    const slug = slugify(String(b.slug || name));
    if (!slug) return NextResponse.json({ error: "Enter a valid product name." }, { status: 400 });
    const p = await prisma.product.create({ data: { name, slug, category, brand: String(b.brand || ""), description: String(b.description || ""), price, compareAtPrice: b.compareAtPrice ? Number(b.compareAtPrice) : null, stock, image, images: Array.isArray(b.images) ? b.images.map(String) : [], featured: !!b.featured, active: b.active !== false } });
    return NextResponse.json(p, { status: 201 });
  } catch { return NextResponse.json({ error: "Could not create product. Check that its slug is unique." }, { status: 400 }); }
}
export async function PUT(req: Request) {
  if (!await authorized()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const b = await req.json(); if (!b.id) return NextResponse.json({ error: "Product ID required." }, { status: 400 });
    const data: Record<string, unknown> = {};
    for (const k of ["name", "slug", "description", "category", "brand", "image"]) if (b[k] !== undefined) data[k] = String(b[k]);
    for (const k of ["price", "stock", "compareAtPrice"]) if (b[k] !== undefined) data[k] = b[k] === "" || b[k] === null ? null : Number(b[k]);
    for (const k of ["featured", "active"]) if (b[k] !== undefined) data[k] = !!b[k];
    if (b.images !== undefined) data.images = Array.isArray(b.images) ? b.images.map(String) : [];
    return NextResponse.json(await prisma.product.update({ where: { id: String(b.id) }, data }));
  } catch { return NextResponse.json({ error: "Could not update product. Check fields and slug uniqueness." }, { status: 400 }); }
}
export async function PATCH(req: Request) {
  if (!await authorized()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const b = await req.json();
    if (!b.id || typeof b.active !== "boolean") return NextResponse.json({ error: "Product ID and visibility state are required." }, { status: 400 });
    const product = await prisma.product.update({ where: { id: String(b.id) }, data: { active: b.active } });
    return NextResponse.json(product);
  } catch { return NextResponse.json({ error: "Could not change product visibility." }, { status: 400 }); }
}
export async function DELETE(req: Request) {
  if (!await authorized()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { id } = await req.json();
    if (!id) return NextResponse.json({ error: "Product ID required." }, { status: 400 });
    const linkedOrders = await prisma.orderItem.count({ where: { productId: String(id) } });
    if (linkedOrders > 0) return NextResponse.json({ error: "This product is linked to past orders. Turn visibility OFF instead so order history remains intact." }, { status: 409 });
    await prisma.product.delete({ where: { id: String(id) } });
    return NextResponse.json({ success: true });
  } catch { return NextResponse.json({ error: "Could not permanently delete this product." }, { status: 400 }); }
}
