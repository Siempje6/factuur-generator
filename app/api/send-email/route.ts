import { NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  const body = await req.json();
  const { clientEmail, clientName, invoiceNumber, companyName, pdfBase64 } = body;

  try {
    await resend.emails.send({
      from: "onboarding@resend.dev",
      to: clientEmail,
      subject: `Factuur ${invoiceNumber} van ${companyName}`,
      html: `
        <div style="font-family:'Helvetica Neue',sans-serif;max-width:560px;margin:0 auto;color:#1a1a1a;">
          <h2 style="font-weight:300;font-size:28px;letter-spacing:0.04em;margin-bottom:24px;">${companyName}</h2>
          <p style="font-size:14px;line-height:1.7;color:#555;">Beste ${clientName},</p>
          <p style="font-size:14px;line-height:1.7;color:#555;">
            Bijgaand ontvangt u factuur <strong>${invoiceNumber}</strong>.
          </p>
          <p style="font-size:14px;line-height:1.7;color:#555;">Met vriendelijke groet,<br/>${companyName}</p>
          <hr style="border:none;border-top:1px solid #e2e0db;margin:32px 0;" />
          <p style="font-size:11px;color:#9a9a94;letter-spacing:0.08em;">Automatisch gegenereerde e-mail.</p>
        </div>
      `,
      attachments: [{ filename: `${invoiceNumber}.pdf`, content: pdfBase64 }],
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Email error:", error);
    return NextResponse.json({ error: "Versturen mislukt" }, { status: 500 });
  }
}