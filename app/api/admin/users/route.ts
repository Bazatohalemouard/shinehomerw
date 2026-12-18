
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  if (!await getSession()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const users = await prisma.customerUser.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      createdAt: true,
      _count: { select: { orders: true } }
    },
    orderBy: { createdAt: "desc" },
    take: 500
  });

  return NextResponse.json(users);
}

export async function DELETE(req: Request) {
  if (!await getSession()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await req.json();

    if (typeof id !== "string" || !id.trim()) {
      return NextResponse.json(
        { error: "Invalid customer ID." },
        { status: 400 }
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.order.updateMany({
        where: { userId: id },
        data: {
          userId: null,
          customerName: "Deleted customer",
          phone: "",
          email: null,
          address: "",
          district: "",
          notes: null
        }
      });

      await tx.customerUser.delete({
        where: { id }
      });
    });

    return NextResponse.json({
      success: true,
      message: "Customer deleted successfully. Order history was preserved."
    });
  } catch {
    return NextResponse.json(
      { error: "Could not delete customer. Check whether the customer exists." },
      { status: 400 }
    );
  }
}
