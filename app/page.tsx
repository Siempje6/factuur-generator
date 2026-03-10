"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import InvoiceForm from "@/components/InvoiceForm";
import InvoicePreview from "@/components/InvoicePreview";
import InvoicePDF from "@/components/InvoicePDF";
import { Invoice } from "@/types/invoice";
import { pdf } from "@react-pdf/renderer";

const PDFDownloadLinkDynamic = dynamic(
  () => import("@react-pdf/renderer").then((mod) => mod.PDFDownloadLink),
  { ssr: false }
);

function makeInvoiceNumber() {
  return `INV-${Date.now()}`;
}

function todayString() {
  return new Date().toISOString().split("T")[0];
}

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [saved, setSaved] = useState(false);
  const [sending, setSending] = useState(false);
  const [clients, setClients] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    // Initialiseer invoice volledig client-side
    setInvoice({
      companyName: "", companyAddress: "", companyEmail: "",
      companyPhone: "", companyLogo: "", clientName: "",
      clientAddress: "", clientEmail: "",
      invoiceNumber: makeInvoiceNumber(),
      invoiceDate: todayString(),
      dueDate: "", bankAccount: "", bankName: "",
      items: [{ description: "", quantity: 1, unitPrice: 0, vatRate: 21 }],
      discountPercent: 0, notes: "",
    });

    fetch("/api/company")
      .then((r) => r.text().then((text) => (text ? JSON.parse(text) : null)))
      .then((data) => {
        if (data && data.id) {
          setInvoice((prev) => prev ? {
            ...prev,
            companyName: data.name ?? "",
            companyAddress: data.address ?? "",
            companyEmail: data.email ?? "",
            companyPhone: data.phone ?? "",
            companyLogo: data.logo ?? "",
            bankAccount: data.bank ?? "",
            bankName: data.bankName ?? "",
          } : prev);
          if (data.products) setProducts(data.products);
        }
      })
      .catch(() => { });

    fetch("/api/clients").then((r) => r.json()).then(setClients).catch(() => { });
    setMounted(true);
  }, []);

  if (!mounted || !invoice) return (
    <main style={{ minHeight: "100vh", background: "var(--cream)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <p style={{ fontFamily: "'Jost'", fontSize: "11px", letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--light)" }}>
        Loading...
      </p>
    </main>
  );

  const handleSave = async () => {
    const subtotal = invoice.items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
    const discount = subtotal * (invoice.discountPercent / 100);
    const vat = invoice.items.reduce((s, i) => s + i.quantity * i.unitPrice * (i.vatRate / 100), 0);
    const totalAmount = subtotal - discount + vat;

    let client = clients.find((c) => c.email === invoice.clientEmail);
    if (!client && invoice.clientEmail) {
      const res = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: invoice.clientName, address: invoice.clientAddress, email: invoice.clientEmail }),
      });
      client = await res.json();
      setClients((prev) => [...prev, client]);
    }
    if (!client) return alert("Voeg een klant toe");

    await fetch("/api/invoices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...invoice, totalAmount, clientId: client.id }),
    });

    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleSendEmail = async () => {
    setSending(true);
    try {
      const blob = await pdf(<InvoicePDF invoice={invoice} />).toBlob();
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onload = async () => {
        const base64 = (reader.result as string).split(",")[1];
        await fetch("/api/send-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            clientEmail: invoice.clientEmail,
            clientName: invoice.clientName,
            invoiceNumber: invoice.invoiceNumber,
            companyName: invoice.companyName,
            pdfBase64: base64,
          }),
        });
        setSending(false);
        alert("✓ Factuur verzonden");
      };
    } catch {
      setSending(false);
      alert("Er ging iets mis");
    }
  };

  return (
    <main style={{ minHeight: "100vh", background: "var(--cream)", padding: "40px 0" }}>
      <div style={{
        maxWidth: "1400px", margin: "0 auto", padding: "0 48px",
        display: "grid", gridTemplateColumns: "1fr 1fr", gap: "48px", alignItems: "start",
      }}>
        <div>
          <InvoiceForm invoice={invoice} onChange={setInvoice} clients={clients} products={products} />
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "24px" }}>
            <button onClick={handleSave} className="btn-primary">
              {saved ? "Saved ✓" : "Save Invoice"}
            </button>
            <PDFDownloadLinkDynamic document={<InvoicePDF invoice={invoice} />} fileName={`${invoice.invoiceNumber}.pdf`}>
              {({ loading }: { loading: boolean }) => (
                <button className="btn-secondary">{loading ? "Preparing..." : "Download PDF"}</button>
              )}
            </PDFDownloadLinkDynamic>
            <button onClick={handleSendEmail} disabled={sending} className="btn-secondary" style={{ opacity: sending ? 0.5 : 1 }}>
              {sending ? "Sending..." : "Send to Client"}
            </button>
          </div>
        </div>
        <div>
          <p style={{ fontFamily: "'Jost'", fontSize: "10px", fontWeight: 500, letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--light)", marginBottom: "16px" }}>
            Preview
          </p>
          <InvoicePreview invoice={invoice} />
        </div>
      </div>
    </main>
  );
}