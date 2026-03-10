"use client";

import { useEffect, useState } from "react";

type Client = { id: number; name: string; address: string; email: string };

export default function KlantenPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", address: "", email: "" });
  const [editId, setEditId] = useState<number | null>(null);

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

  useEffect(() => {
    fetch("/api/clients").then((r) => r.json()).then((d) => { setClients(d); setLoading(false); });
  }, []);

  const handleSave = async () => {
    if (!form.name || !form.email) return alert("Naam en e-mail zijn verplicht");
    if (editId) {
      await fetch(`/api/clients/${editId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      setClients((prev) => prev.map((c) => c.id === editId ? { ...c, ...form } : c));
    } else {
      const res = await fetch("/api/clients", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const newClient = await res.json();
      setClients((prev) => [newClient, ...prev]);
    }
    setForm({ name: "", address: "", email: "" });
    setShowForm(false);
    setEditId(null);
  };

  const handleEdit = (c: Client) => {
    setForm({ name: c.name, address: c.address, email: c.email });
    setEditId(c.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Klant verwijderen?")) return;
    await fetch(`/api/clients/${id}`, { method: "DELETE" });
    setClients((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <main style={{ minHeight: "100vh", background: "var(--cream)", padding: "40px 0" }}>
      <div style={{ maxWidth: "900px", margin: "0 auto", padding: "0 48px" }}>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "40px" }}>
          <div>
            <p style={{ fontFamily: "'Cormorant Garamond'", fontSize: "32px", fontWeight: 300, letterSpacing: "0.04em", margin: "0 0 4px", color: "var(--charcoal)" }}>
              Clients
            </p>
            <p style={{ fontFamily: "'Jost'", fontSize: "11px", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--light)", margin: 0 }}>
              {clients.length} total
            </p>
          </div>
          <button onClick={() => { setShowForm(!showForm); setEditId(null); setForm({ name: "", address: "", email: "" }); }}
            className="btn-secondary" style={{ width: "auto", padding: "12px 24px" }}>
            {showForm ? "Cancel" : "+ New Client"}
          </button>
        </div>

        {/* Formulier */}
        {showForm && (
          <div className="card" style={{ marginBottom: "2px", borderLeft: "2px solid var(--charcoal)" }}>
            <p className="section-label">{editId ? "Edit Client" : "New Client"}</p>
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              {[{ label: "Full Name", key: "name" }, { label: "Address", key: "address" }, { label: "Email", key: "email" }].map(({ label, key }) => (
                <div key={key}>
                  <label style={lbl}>{label}</label>
                  <input style={inp} value={(form as any)[key]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: "12px", marginTop: "24px" }}>
              <button onClick={handleSave} className="btn-primary" style={{ maxWidth: "160px" }}>
                {editId ? "Save" : "Add Client"}
              </button>
              <button onClick={() => { setShowForm(false); setEditId(null); }} className="btn-secondary" style={{ maxWidth: "120px" }}>
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Lijst */}
        {loading ? (
          <p style={{ fontFamily: "'Jost'", fontSize: "11px", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--light)" }}>Loading...</p>
        ) : clients.length === 0 ? (
          <div className="card" style={{ textAlign: "center", padding: "64px" }}>
            <p style={{ fontFamily: "'Cormorant Garamond'", fontSize: "24px", color: "var(--light)", marginBottom: "12px" }}>No clients yet</p>
            <button onClick={() => setShowForm(true)} style={{ fontFamily: "'Jost'", fontSize: "11px", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--charcoal)", background: "none", border: "none", cursor: "pointer", textDecoration: "underline" }}>
              Add your first client
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            {/* Header */}
            <div style={{ display: "grid", gridTemplateColumns: "2fr 2fr 1fr", gap: "24px", padding: "12px 32px" }}>
              {["Name", "Email", ""].map((h) => (
                <span key={h} style={{ fontFamily: "'Jost'", fontSize: "10px", fontWeight: 500, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--light)" }}>{h}</span>
              ))}
            </div>
            {clients.map((client) => (
              <div key={client.id} className="card" style={{ padding: "20px 32px" }}>
                <div style={{ display: "grid", gridTemplateColumns: "2fr 2fr 1fr", gap: "24px", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                    <div style={{ width: 36, height: 36, borderRadius: "50%", background: "var(--border)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Cormorant Garamond'", fontSize: "16px", color: "var(--mid)", flexShrink: 0 }}>
                      {client.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p style={{ fontFamily: "'Jost'", fontSize: "13px", fontWeight: 400, color: "var(--charcoal)", margin: "0 0 2px" }}>{client.name}</p>
                      {client.address && <p style={{ fontFamily: "'Jost'", fontSize: "11px", color: "var(--light)", margin: 0 }}>{client.address}</p>}
                    </div>
                  </div>
                  <p style={{ fontFamily: "'Jost'", fontSize: "12px", color: "var(--mid)", margin: 0 }}>{client.email}</p>
                  <div style={{ display: "flex", gap: "16px", justifyContent: "flex-end" }}>
                    <button onClick={() => handleEdit(client)} style={{ fontFamily: "'Jost'", fontSize: "11px", letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--mid)", background: "none", border: "none", cursor: "pointer" }}>Edit</button>
                    <button onClick={() => handleDelete(client.id)} style={{ fontFamily: "'Jost'", fontSize: "11px", letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--light)", background: "none", border: "none", cursor: "pointer" }}>Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}