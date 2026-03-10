import { Invoice } from "@/types/invoice";

function fmt(n: number) {
  return `€ ${n.toFixed(2).replace(".", ",")}`;
}

export default function InvoicePreview({ invoice }: { invoice: Invoice }) {
  const subtotal = invoice.items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
  const discount = subtotal * (invoice.discountPercent / 100);
  const vat = invoice.items.reduce((s, i) => s + i.quantity * i.unitPrice * (i.vatRate / 100), 0);
  const total = subtotal - discount + vat;

  const colLabel: React.CSSProperties = {
    fontSize: "10px", letterSpacing: "0.14em",
    textTransform: "uppercase", color: "var(--light)",
    fontFamily: "'Jost', sans-serif",
  };

  return (
    <div style={{
      background: "var(--warm-white)", padding: "48px",
      fontFamily: "'Jost', sans-serif", fontWeight: 300,
      color: "var(--charcoal)", position: "sticky", top: "24px",
    }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "48px" }}>
        <div>
          {invoice.companyLogo
            ? <img src={invoice.companyLogo} style={{ height: 48, objectFit: "contain" }} alt="logo" />
            : <span style={{ fontFamily: "'Cormorant Garamond'", fontSize: "22px", letterSpacing: "0.1em" }}>
                {invoice.companyName || "COMPANY"}
              </span>
          }
        </div>
        <div style={{ textAlign: "right" }}>
          <p style={{ fontSize: "12px", color: "var(--mid)", margin: "0 0 2px" }}>{invoice.companyAddress}</p>
          <p style={{ fontSize: "12px", color: "var(--mid)", margin: "0 0 2px" }}>{invoice.companyEmail}</p>
          <p style={{ fontSize: "12px", color: "var(--mid)", margin: 0 }}>{invoice.companyPhone}</p>
        </div>
      </div>

      {/* Title */}
      <div style={{ marginBottom: "40px" }}>
        <p style={{ fontFamily: "'Cormorant Garamond'", fontSize: "36px", fontWeight: 300, letterSpacing: "0.08em", margin: "0 0 4px" }}>
          Invoice
        </p>
        <p style={{ fontSize: "11px", letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--light)", margin: 0 }}>
          {invoice.invoiceNumber}
        </p>
      </div>

      {/* Client + Dates */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "32px", marginBottom: "40px" }}>
        <div>
          <p style={{ ...colLabel, marginBottom: "10px" }}>Bill to</p>
          <p style={{ fontSize: "13px", fontWeight: 400, margin: "0 0 2px" }}>{invoice.clientName || "—"}</p>
          <p style={{ fontSize: "12px", color: "var(--mid)", margin: "0 0 2px" }}>{invoice.clientAddress}</p>
          <p style={{ fontSize: "12px", color: "var(--mid)", margin: 0 }}>{invoice.clientEmail}</p>
        </div>
        <div>
          <p style={{ ...colLabel, marginBottom: "10px" }}>Details</p>
          <p style={{ fontSize: "12px", color: "var(--mid)", margin: "0 0 2px" }}>Date — {invoice.invoiceDate || "—"}</p>
          <p style={{ fontSize: "12px", color: "var(--mid)", margin: 0 }}>Due — {invoice.dueDate || "—"}</p>
        </div>
      </div>

      {/* Divider */}
      <div style={{ borderTop: "1px solid var(--border)", marginBottom: "20px" }} />

      {/* Items header */}
      <div style={{ display: "grid", gridTemplateColumns: "3fr 1fr 1fr 1fr", gap: "12px", marginBottom: "12px" }}>
        {["Item", "Qty", "Price", "Total"].map((h) => (
          <p key={h} style={{ ...colLabel, margin: 0 }}>{h}</p>
        ))}
      </div>

      {/* Items */}
      {invoice.items.map((item, i) => (
        <div key={i} style={{
          display: "grid", gridTemplateColumns: "3fr 1fr 1fr 1fr",
          gap: "12px", padding: "12px 0", borderTop: "1px solid var(--border)",
        }}>
          <p style={{ fontSize: "13px", margin: 0 }}>{item.description || "—"}</p>
          <p style={{ fontSize: "13px", color: "var(--mid)", margin: 0 }}>{item.quantity}</p>
          <p style={{ fontSize: "13px", color: "var(--mid)", margin: 0 }}>{fmt(item.unitPrice)}</p>
          <p style={{ fontSize: "13px", fontWeight: 400, margin: 0 }}>{fmt(item.quantity * item.unitPrice)}</p>
        </div>
      ))}

      {/* Totals */}
      <div style={{ marginTop: "32px", display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "8px" }}>
        {[
          { label: "Subtotal", value: fmt(subtotal) },
          ...(invoice.discountPercent > 0 ? [{ label: `Discount ${invoice.discountPercent}%`, value: `− ${fmt(discount)}` }] : []),
          { label: "VAT", value: fmt(vat) },
        ].map(({ label, value }) => (
          <div key={label} style={{ display: "flex", justifyContent: "space-between", width: "200px" }}>
            <span style={{ fontSize: "12px", color: "var(--mid)" }}>{label}</span>
            <span style={{ fontSize: "12px" }}>{value}</span>
          </div>
        ))}
        <div style={{
          borderTop: "1px solid var(--charcoal)", paddingTop: "10px", marginTop: "4px",
          display: "flex", justifyContent: "space-between", width: "200px",
        }}>
          <span style={{ fontSize: "13px", fontWeight: 500, letterSpacing: "0.06em" }}>Total</span>
          <span style={{ fontSize: "13px", fontWeight: 500 }}>{fmt(total)}</span>
        </div>
      </div>

      {/* Payment */}
      {(invoice.bankName || invoice.bankAccount) && (
        <div style={{ marginTop: "40px", borderTop: "1px solid var(--border)", paddingTop: "24px" }}>
          <p style={{ ...colLabel, marginBottom: "8px" }}>Payment</p>
          <p style={{ fontSize: "12px", color: "var(--mid)", margin: "0 0 2px" }}>{invoice.bankName}</p>
          <p style={{ fontSize: "12px", color: "var(--mid)", margin: 0 }}>{invoice.bankAccount}</p>
        </div>
      )}

      {invoice.notes && (
        <p style={{ marginTop: "24px", fontSize: "11px", color: "var(--light)", fontStyle: "italic" }}>
          {invoice.notes}
        </p>
      )}
    </div>
  );
}