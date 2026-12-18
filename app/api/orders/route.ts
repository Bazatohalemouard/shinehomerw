import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { getCustomerSession } from "@/lib/customer-auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const customerName = typeof body.customerName === "string" ? body.customerName.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const address = typeof body.address === "string" ? body.address.trim() : "";
    const district = typeof body.district === "string" ? body.district.trim() : "";
    const email = typeof body.email === "string" && body.email.trim() ? body.email.trim().toLowerCase() : null;
    const notes = typeof body.notes === "string" && body.notes.trim() ? body.notes.trim().slice(0, 1000) : null;
    const paymentMethod = typeof body.paymentMethod === "string" && body.paymentMethod.trim()
      ? body.paymentMethod.trim().slice(0, 80)
      : "To be confirmed";

    if (!customerName || !phone || !address || !district || customerName.length > 120 ||
        phone.length > 40 || address.length > 300 || district.length > 100) {
      return NextResponse.json(
        { error: "Please provide valid customer name, phone, district and delivery address." },
        { status: 400 }
      );
    }

    if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 50) {
      return NextResponse.json({ error: "Please provide between 1 and 50 order items." }, { status: 400 });
    }

    const quantities = new Map<string, number>();
    for (const item of body.items) {
      if (!item || typeof item.productId !== "string" || !item.productId.trim() ||
          !Number.isSafeInteger(Number(item.quantity)) || Number(item.quantity) < 1 || Number(item.quantity) > 50) {
        return NextResponse.json({ error: "Each order item must have a valid product and quantity (1–50)." }, { status: 400 });
      }
      const id = item.productId.trim();
      quantities.set(id, (quantities.get(id) || 0) + Number(item.quantity));
      if ((quantities.get(id) || 0) > 50) {
        return NextResponse.json({ error: "Maximum quantity per product is 50." }, { status: 400 });
      }
    }

    const session = await getCustomerSession();
    const customer = session
      ? await prisma.customerUser.findUnique({ where: { id: session.userId }, select: { id: true } })
      : null;

    const order = await prisma.$transaction(async (tx) => {
      const ids = [...quantities.keys()];
      const products = await tx.product.findMany({
        where: { id: { in: ids }, active: true }
      });

      if (products.length !== ids.length) {
        throw new Error("One or more products are unavailable. Please refresh the store and try again.");
      }

      let subtotal = 0;
      const orderItems = [];

      for (const product of products) {
        const quantity = quantities.get(product.id)!;
        const updated = await tx.product.updateMany({
          where: { id: product.id, active: true, stock: { gte: quantity } },
          data: { stock: { decrement: quantity } }
        });

        if (updated.count !== 1) {
          throw new Error(`${product.name} does not have enough stock for this order.`);
        }

        subtotal += product.price * quantity;
        orderItems.push({
          productId: product.id,
          productName: product.name,
          quantity,
          unitPrice: product.price
        });
      }

      const orderNumber = `SH-${Date.now()}-${randomBytes(3).toString("hex").toUpperCase()}`;

      return tx.order.create({
        data: {
          userId: customer?.id || null,
          orderNumber,
          customerName,
          phone,
          email,
          address,
          district,
          paymentMethod,
          notes,
          subtotal,
          deliveryFee: 0,
          total: subtotal,
          items: { create: orderItems }
        },
        select: { orderNumber: true, total: true }
      });
    });

    return NextResponse.json(
      { success: true, orderNumber: order.orderNumber, total: order.total },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not create order.";
    const status = message.includes("not have enough stock") || message.includes("unavailable") ? 409 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
