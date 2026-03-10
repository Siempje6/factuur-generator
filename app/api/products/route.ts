import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const company = await prisma.company.findFirst();
    if (!company) return NextResponse.json([]);

    const products = await prisma.product.findMany({
      where: { companyId: company.id },
      select: {
        id: true,
        name: true,
        price: true,
        vatRate: true,
        companyId: true,
      },
    });

    return NextResponse.json(products);
  } catch (e: any) {
    console.error("GET products error:", e?.message);
    return NextResponse.json([]);
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (!body.name || body.price === undefined || !body.companyId) {
      return NextResponse.json(
        { error: "name, price en companyId zijn verplicht" },
        { status: 400 }
      );
    }

    const product = await prisma.product.create({
      data: {
        name: String(body.name),
        price: Number(body.price),
        vatRate: Number(body.vatRate ?? 21),
        companyId: Number(body.companyId),
      },
      select: {
        id: true,
        name: true,
        price: true,
        vatRate: true,
        companyId: true,
      },
    });

    return NextResponse.json(product);
  } catch (e: any) {
    console.error("POST product error:", e?.message);
    return NextResponse.json(
      { error: `Mislukt: ${e?.message}` },
      { status: 500 }
    );
  }
}