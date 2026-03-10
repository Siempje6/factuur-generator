import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const invoices = await prisma.invoice.findMany({
      orderBy: { createdAt: "desc" },
    });
    const result = await Promise.all(
      invoices.map(async (inv) => {
        const client = await prisma.client.findUnique({
          where: { id: inv.clientId },
        });
        return { ...inv, client: client ?? { name: "—", email: "" } };
      })
    );
    return NextResponse.json(result);
  } catch (e) {
    console.error(e);
    return NextResponse.json([]);
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber: body.invoiceNumber,
        invoiceDate: body.invoiceDate,
        dueDate: body.dueDate ?? "",
        items: JSON.stringify(body.items),
        discountPercent: Number(body.discountPercent ?? 0),
        notes: body.notes ?? "",
        totalAmount: Number(body.totalAmount),
        clientId: Number(body.clientId),
      },
    });
    const client = await prisma.client.findUnique({
      where: { id: invoice.clientId },
    });
    return NextResponse.json({ ...invoice, client: client ?? { name: "—", email: "" } });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Opslaan mislukt" }, { status: 500 });
  }
}