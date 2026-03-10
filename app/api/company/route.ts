import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const company = await prisma.company.findFirst();
    if (!company) return NextResponse.json({});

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

    return NextResponse.json({ ...company, products });
  } catch (e: any) {
    console.error("GET company error:", e?.message);
    return NextResponse.json({});
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const data = {
      name: String(body.name ?? ""),
      address: String(body.address ?? ""),
      email: String(body.email ?? ""),
      phone: String(body.phone ?? ""),
      logo: String(body.logo ?? ""),
      bank: String(body.bank ?? ""),
      bankName: String(body.bankName ?? ""),
    };

    const existing = await prisma.company.findFirst();
    let company;

    if (existing) {
      company = await prisma.company.update({
        where: { id: existing.id },
        data,
      });
    } else {
      company = await prisma.company.create({ data });
    }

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

    return NextResponse.json({ ...company, products });
  } catch (e: any) {
    console.error("POST company error:", e?.message);
    return NextResponse.json(
      { error: `Opslaan mislukt: ${e?.message}` },
      { status: 500 }
    );
  }
}