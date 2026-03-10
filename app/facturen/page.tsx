"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Invoice = {
  id: number; invoiceNumber: string; invoiceDate: string;
  dueDate: string; status: string; totalAmount: number;
  client: { name: string; email: string };
};

export default function FacturenPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetch("/api/invoices").then((r) => r.json()).then((d) => { setInvoices(d); setLoading(false); });
  }, []);

  const updateStatus = async (id: number, status: string) => {
    await fetch(`/api/invoices/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    setInvoices((prev) => prev.map((inv) => inv.id === id ? { ...inv, status } : inv));
  };

  const deleteInvoice = async (id: number) => {
    if (!confirm("Factuur verwijderen?")) return;
    await fetch(`/api/invoices/${id}`, { method: "DELETE" });
    setInvoices((prev) => prev.filter((inv) => inv.id !== id));
  };

  const fmt = (n: number) => `€ ${n.toFixed(2).replace(".", ",")}`;

  const statusDot: Record<string, string> = {
    concept: "#c8c8c0", verzonden: "#7a9fc4", betaald: "#7abf8a",
  };

  const filtered = filter === "all" ? invoices : invoices.filter((i) => i.status === filter);
  const total = filtered.reduce((s, i) => s + i.totalAmount, 0);

  return (
    <main style={{ minHeight: "100vh", background: "var(--cream)", padding: "40px 0" }}>
      <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "0 48px" }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "40px" }}>
          <div>
            <p style={{ fontFamily: "'Cormorant Garamond'", fontSize: "32px", fontWeight: 300, letterSpacing: "0.04em", margin: "0 0 4px", color: "var(--charcoal)" }}>
              Invoices
            </p>
            <p style={{ fontFamily: "'Jost'", fontSize: "11px", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--light)", margin: 0 }}>
              {invoices.length} total · {fmt(invoices.reduce((s, i) => s + i.totalAmount, 0))}
            </p>
          </div>
          <Link href="/">
            <button className="btn-secondary" style={{ width: "auto", padding: "12px 24px" }}>
              + New Invoice
            </button>
          </Link>
        </div>

        {/* Filters */}
        <div style={{ display: "flex", gap: "2px", marginBottom: "24px" }}>
          {["all", "concept", "verzonden", "betaald"].map((f) => (
            <button key={f} onClick={() => setFilter(f)} style={{
              fontFamily: "'Jost'", fontSize: "11px", fontWeight: 500,
              letterSpacing: "0.12em", textTransform: "uppercase",
              padding: "10px 20px", border: "none", cursor: "pointer",
              background: filter === f ? "var(--charcoal)" : "var(--warm-white)",
              color: filter === f ? "white" : "var(--light)",
              transition: "all 0.15s",
            }}>
              {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {loading ? (
          <p style={{ fontFamily: "'Jost'", fontSize: "11px", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--light)" }}>Loading...</p>
        ) : filtered.length === 0 ? (
          <div className="card" style={{ textAlign: "center", padding: "64px" }}>
            <p style={{ fontFamily: "'Cormorant Garamond'", fontSize: "24px", color: "var(--light)" }}>No invoices found</p>
          </div>
        ) : (
          <>
            {/* Tabel header */}
            <div style={{ display: "grid", gridTemplateColumns: "1.5fr 2fr 1fr 1fr 1fr 1fr", gap: "24px", padding: "12px 32px" }}>
              {["Number", "Client", "Date", "Due", "Amount", "Status"].map((h) => (
                <span key={h} style={{ fontFamily: "'Jost'", fontSize: "10px", fontWeight: 500, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--light)" }}>{h}</span>
              ))}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              {filtered.map((inv) => (
                <div key={inv.id} className="card" style={{ padding: "18px 32px" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "1.5fr 2fr 1fr 1fr 1fr 1fr", gap: "24px", alignItems: "center" }}>
                    <p style={{ fontFamily: "'Jost'", fontSize: "13px", fontWeight: 400, color: "var(--charcoal)", margin: 0 }}>{inv.invoiceNumber}</p>
                    <div>
                      <p style={{ fontFamily: "'Jost'", fontSize: "13px", fontWeight: 400, color: "var(--charcoal)", margin: "0 0 2px" }}>{inv.client.name}</p>
                      <p style={{ fontFamily: "'Jost'", fontSize: "11px", color: "var(--light)", margin: 0 }}>{inv.client.email}</p>
                    </div>
                    <p style={{ fontFamily: "'Jost'", fontSize: "12px", color: "var(--mid)", margin: 0 }}>{inv.invoiceDate}</p>
                    <p style={{ fontFamily: "'Jost'", fontSize: "12px", color: "var(--mid)", margin: 0 }}>{inv.dueDate}</p>
                    <p style={{ fontFamily: "'Jost'", fontSize: "13px", fontWeight: 400, color: "var(--charcoal)", margin: 0 }}>{fmt(inv.totalAmount)}</p>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <div style={{ width: 6, height: 6, borderRadius: "50%", background: statusDot[inv.status], flexShrink: 0 }} />
                      <select value={inv.status} onChange={(e) => updateStatus(inv.id, e.target.value)}
                        style={{ fontFamily: "'Jost'", fontSize: "11px", letterSpacing: "0.08em", color: "var(--mid)", background: "none", border: "none", outline: "none", cursor: "pointer", appearance: "none", padding: 0 }}>
                        <option value="concept">Concept</option>
                        <option value="verzonden">Verzonden</option>
                        <option value="betaald">Betaald</option>
                      </select>
                      <button onClick={() => deleteInvoice(inv.id)}
                        style={{ marginLeft: "8px", fontFamily: "'Jost'", fontSize: "11px", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--light)", background: "none", border: "none", cursor: "pointer" }}>
                        ×
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Totaal balk */}
            <div style={{ marginTop: "2px", background: "var(--charcoal)", padding: "18px 32px", display: "flex", justifyContent: "flex-end", alignItems: "center", gap: "32px" }}>
              <span style={{ fontFamily: "'Jost'", fontSize: "10px", fontWeight: 500, letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(255,255,255,0.5)" }}>
                {filtered.length} invoices
              </span>
              <span style={{ fontFamily: "'Jost'", fontSize: "14px", fontWeight: 400, color: "white", letterSpacing: "0.04em" }}>
                {fmt(total)}
              </span>
            </div>
          </>
        )}
      </div>
    </main>
  );
}