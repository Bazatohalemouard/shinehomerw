import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const allowed = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "COMPLETED", "CANCELLED"];
const reservingStatuses = ["PENDING", "CONFIRMED", "PROCESSING"];

export async function GET() {
  if (!await getSession()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json(
    await prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
      take: 200
    })
  );
}

export async function PATCH(req: Request) {
  if (!await getSession()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id, status } = await req.json();
    if (typeof id !== "string" || !id.trim() || !allowed.includes(status)) {
      return NextResponse.json({ error: "Invalid order ID or status." }, { status: 400 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({ where: { id }, include: { items: true } });
      if (!order) throw new Error("Order not found.");

      if (order.status === status) return order;

      if (status === "CANCELLED" && order.status !== "CANCELLED") {
        if (order.status === "SHIPPED" || order.status === "COMPLETED") {
          throw new Error("A shipped or completed order cannot be cancelled here.");
        }
        for (const item of order.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } }
          });
        }
      } else if (order.status === "CANCELLED" && status !== "CANCELLED") {
        for (const item of order.items) {
          const reserved = await tx.product.updateMany({
            where: { id: item.productId, active: true, stock: { gte: item.quantity } },
            data: { stock: { decrement: item.quantity } }
          });
          if (reserved.count !== 1) {
            throw new Error("Not enough stock to reactivate this cancelled order.");
          }
        }
      }

      return tx.order.update({ where: { id }, data: { status } });
    });

    return NextResponse.json(updated);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not update order.";
    return NextResponse.json(
      { error: message },
      { status: message.includes("stock") || message.includes("cancelled") ? 409 : 400 }
    );
  }
}

export async function DELETE(req: Request) {
  if (!await getSession()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await req.json();
    if (typeof id !== "string" || !id.trim()) {
      return NextResponse.json({ error: "Invalid order ID." }, { status: 400 });
    }

    await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({ where: { id }, include: { items: true } });
      if (!order) throw new Error("Order not found.");

      // Restore stock only for orders that were still reserving inventory.
      // Shipped/completed orders remain counted as sold; cancelled orders were already restored.
      if (reservingStatuses.includes(order.status)) {
        for (const item of order.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } }
          });
        }
      }

      await tx.order.delete({ where: { id } });
    });

    return NextResponse.json({ success: true, message: "Order and its items deleted successfully." });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not delete order.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
