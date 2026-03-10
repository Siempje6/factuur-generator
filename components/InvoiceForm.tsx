"use client";

import { Invoice, InvoiceItem } from "@/types/invoice";

const defaultItem: InvoiceItem = { description: "", quantity: 1, unitPrice: 0, vatRate: 21 };

type Product = { id: number; name: string; price: number; vatRate: number };
type Client = { id: number; name: string; email: string; address: string };

type Props = {
  invoice: Invoice;
  onChange: (invoice: Invoice) => void;
  clients: Client[];
  products: Product[];
};

export default function InvoiceForm({ invoice, onChange, clients, products }: Props) {
  const set = (key: keyof Invoice, value: any) => onChange({ ...invoice, [key]: value });

  const handleLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => set("companyLogo", reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleItemChange = (i: number, field: keyof InvoiceItem, value: string) => {
    const items = [...invoice.items];
    items[i] = { ...items[i], [field]: field === "description" ? value : Number(value) };
    set("items", items);
  };

  const addProductAsItem = (productId: string) => {
    const product = products.find((p) => p.id === Number(productId));
    if (!product) return;
    set("items", [...invoice.items, {
      description: product.name, quantity: 1,
      unitPrice: product.price, vatRate: product.vatRate,
    }]);
  };

  const selectClient = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const client = clients.find((c) => c.id === Number(e.target.value));
    if (!client) return;
    onChange({ ...invoice, clientName: client.name, clientEmail: client.email, clientAddress: client.address });
  };

  const inp: React.CSSProperties = {
    width: "100%", background: "transparent", border: "none",
    borderBottom: "1px solid var(--border)", padding: "8px 0",
    fontFamily: "'Jost', sans-serif", fontSize: "13px",
    fontWeight: 300, color: "var(--charcoal)", outline: "none",
  };

  const lbl: React.CSSProperties = {
    fontFamily: "'Jost', sans-serif", fontSize: "10px", fontWeight: 500,
    letterSpacing: "0.14em", textTransform: "uppercase",
    color: "var(--light)", display: "block", marginBottom: "6px",
  };

  const F = ({ label, k, type = "text" }: { label: string; k: keyof Invoice; type?: string }) => (
    <div>
      <label style={lbl}>{label}</label>
      <input type={type} style={inp} value={(invoice as any)[k] ?? ""}
        onChange={(e) => set(k, e.target.value)} />
    </div>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>

      {/* Company */}
      <div className="card">
        <p className="section-label">Your Company</p>
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {invoice.companyLogo ? (
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <img src={invoice.companyLogo} style={{ height: 48, width: 48, objectFit: "contain" }} alt="logo" />
              <button onClick={() => set("companyLogo", "")} style={{ fontFamily: "'Jost'", fontSize: "11px", letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--light)", background: "none", border: "none", cursor: "pointer" }}>
                Remove
              </button>
            </div>
          ) : (
            <div>
              <label style={lbl}>Logo</label>
              <input type="file" accept="image/*" onChange={handleLogo} style={{ fontFamily: "'Jost'", fontSize: "12px", color: "var(--mid)" }} />
            </div>
          )}
          <F label="Company Name" k="companyName" />
          <F label="Address" k="companyAddress" />
          <F label="Email" k="companyEmail" />
          <F label="Phone" k="companyPhone" />
        </div>
      </div>

      {/* Client */}
      <div className="card">
        <p className="section-label">Client</p>
        {clients.length > 0 && (
          <div style={{ marginBottom: "20px" }}>
            <label style={lbl}>Select existing client</label>
            <select onChange={selectClient} style={{ ...inp, appearance: "none" }}>
              <option value="">— Choose —</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        )}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <F label="Name" k="clientName" />
          <F label="Address" k="clientAddress" />
          <F label="Email" k="clientEmail" />
        </div>
      </div>

      {/* Invoice Details */}
      <div className="card">
        <p className="section-label">Invoice Details</p>
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <F label="Invoice Number" k="invoiceNumber" />
          <F label="Invoice Date" k="invoiceDate" type="date" />
          <F label="Due Date" k="dueDate" type="date" />
        </div>
      </div>

      {/* Payment */}
      <div className="card">
        <p className="section-label">Payment</p>
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <F label="Bank" k="bankName" />
          <F label="IBAN" k="bankAccount" />
        </div>
      </div>

      {/* Items */}
      <div className="card">
        <p className="section-label">Items</p>

        {/* Product snelkeuze */}
        {products.length > 0 && (
          <div style={{ marginBottom: "24px" }}>
            <label style={lbl}>Add from products</label>
            <select onChange={(e) => { addProductAsItem(e.target.value); e.target.value = ""; }}
              style={{ ...inp, appearance: "none" }}>
              <option value="">— Select product —</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name} — €{p.price.toFixed(2)}</option>
              ))}
            </select>
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "3fr 1fr 1fr 1fr 32px", gap: "16px", marginBottom: "12px" }}>
          {["Description", "Qty", "Price", "VAT%", ""].map((h) => (
            <span key={h} style={{ ...lbl, marginBottom: 0 }}>{h}</span>
          ))}
        </div>
        <div style={{ borderTop: "1px solid var(--border)", marginBottom: "16px" }} />

        {invoice.items.map((item, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "3fr 1fr 1fr 1fr 32px", gap: "16px", marginBottom: "16px", alignItems: "end" }}>
            <input style={inp} placeholder="Description" value={item.description}
              onChange={(e) => handleItemChange(i, "description", e.target.value)} />
            <input type="number" style={inp} value={item.quantity}
              onChange={(e) => handleItemChange(i, "quantity", e.target.value)} />
            <input type="number" style={inp} value={item.unitPrice}
              onChange={(e) => handleItemChange(i, "unitPrice", e.target.value)} />
            <input type="number" style={inp} value={item.vatRate}
              onChange={(e) => handleItemChange(i, "vatRate", e.target.value)} />
            <button onClick={() => set("items", invoice.items.filter((_, j) => j !== i))}
              style={{ background: "none", border: "none", color: "var(--light)", cursor: "pointer", fontSize: "18px", paddingBottom: "6px" }}>
              ×
            </button>
          </div>
        ))}
        <button onClick={() => set("items", [...invoice.items, { ...defaultItem }])}
          style={{ marginTop: "8px", background: "none", border: "none", fontFamily: "'Jost'", fontSize: "11px", fontWeight: 500, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--charcoal)", cursor: "pointer", padding: 0 }}>
          + Add line
        </button>
      </div>

      {/* Extras */}
      <div className="card">
        <p className="section-label">Extras</p>
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div>
            <label style={lbl}>Discount (%)</label>
            <input type="number" style={inp} value={invoice.discountPercent}
              onChange={(e) => set("discountPercent", Number(e.target.value))} />
          </div>
          <div>
            <label style={lbl}>Notes</label>
            <textarea style={{ ...inp, resize: "none", height: "72px" }}
              value={invoice.notes} onChange={(e) => set("notes", e.target.value)} />
          </div>
        </div>
      </div>
    </div>
  );
}