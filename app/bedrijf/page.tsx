"use client";

import { useEffect, useState } from "react";

type Product = { id: number; name: string; price: number; vatRate: number };

export default function BedrijfPage() {
    const [form, setForm] = useState({ name: "", address: "", email: "", phone: "", logo: "", bank: "", bankName: "" });
    const [saved, setSaved] = useState(false);
    const [companyId, setCompanyId] = useState<number | null>(null);
    const [products, setProducts] = useState<Product[]>([]);
    const [newProduct, setNewProduct] = useState({ name: "", price: "", vatRate: "21" });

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
        fetch("/api/company")
            .then((r) => {
                if (!r.ok || r.status === 204) return null;
                return r.text().then((text) => (text ? JSON.parse(text) : null));
            })
            .then((data) => {
                if (data) {
                    setCompanyId(data.id);
                    setForm({
                        name: data.name ?? "",
                        address: data.address ?? "",
                        email: data.email ?? "",
                        phone: data.phone ?? "",
                        logo: data.logo ?? "",
                        bank: data.bank ?? "",
                        bankName: data.bankName ?? "",
                    });
                    setProducts(data.products ?? []);
                }
            })
            .catch(() => { });
    }, []);

    const handleLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => setForm({ ...form, logo: reader.result as string });
        reader.readAsDataURL(file);
    };

    const handleSave = async () => {
        try {
            const res = await fetch("/api/company", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });

            const text = await res.text();
            const data = text ? JSON.parse(text) : {};

            if (!res.ok) {
                alert(`Fout: ${data.error ?? "Onbekende fout"}`);
                return;
            }

            setCompanyId(data.id);
            setProducts(data.products ?? []);
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        } catch (e: any) {
            alert(`Netwerkfout: ${e?.message}`);
        }
    };

    const addProduct = async () => {
        if (!newProduct.name || !newProduct.price) {
            alert("Vul naam en prijs in");
            return;
        }

        // Sla eerst bedrijf op als nog geen ID
        let id = companyId;
        if (!id) {
            const res = await fetch("/api/company", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });
            const data = await res.json();
            if (!data.id) {
                alert("Sla eerst bedrijfsinfo op");
                return;
            }
            setCompanyId(data.id);
            id = data.id;
        }

        try {
            const res = await fetch("/api/products", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: newProduct.name,
                    price: Number(newProduct.price),
                    vatRate: Number(newProduct.vatRate),
                    companyId: id,
                }),
            });

            const text = await res.text();
            const product = text ? JSON.parse(text) : {};

            if (!res.ok) {
                alert(`Fout: ${product.error ?? "Onbekend"}`);
                return;
            }

            setProducts((prev) => [...prev, product]);
            setNewProduct({ name: "", price: "", vatRate: "21" });
        } catch (e: any) {
            alert(`Netwerkfout: ${e?.message}`);
        }
    };

    const deleteProduct = async (id: number) => {
        await fetch(`/api/products/${id}`, { method: "DELETE" });
        setProducts((prev) => prev.filter((p) => p.id !== id));
    };

    return (
        <main style={{ minHeight: "100vh", background: "var(--cream)", padding: "40px 0" }}>
            <div style={{ maxWidth: "720px", margin: "0 auto", padding: "0 48px" }}>

                <p style={{ fontFamily: "'Cormorant Garamond'", fontSize: "32px", fontWeight: 300, letterSpacing: "0.04em", marginBottom: "8px", color: "var(--charcoal)" }}>
                    Company
                </p>
                <p style={{ fontFamily: "'Jost'", fontSize: "11px", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--light)", marginBottom: "40px" }}>
                    Settings & Products
                </p>

                {/* Bedrijfsinfo */}
                <div className="card" style={{ marginBottom: "2px" }}>
                    <p className="section-label">Company Info</p>
                    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
                        {form.logo ? (
                            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                                <img src={form.logo} style={{ height: 56, width: 56, objectFit: "contain" }} alt="logo" />
                                <button onClick={() => setForm({ ...form, logo: "" })}
                                    style={{ fontFamily: "'Jost'", fontSize: "11px", letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--light)", background: "none", border: "none", cursor: "pointer" }}>
                                    Remove
                                </button>
                            </div>
                        ) : (
                            <div>
                                <label style={lbl}>Logo</label>
                                <input type="file" accept="image/*" onChange={handleLogo}
                                    style={{ fontFamily: "'Jost'", fontSize: "12px", color: "var(--mid)" }} />
                            </div>
                        )}
                        {[
                            { label: "Company Name", key: "name" },
                            { label: "Address", key: "address" },
                            { label: "Email", key: "email" },
                            { label: "Phone", key: "phone" },
                            { label: "Bank Name", key: "bankName" },
                            { label: "IBAN", key: "bank" },
                        ].map(({ label, key }) => (
                            <div key={key}>
                                <label style={lbl}>{label}</label>
                                <input style={inp} value={(form as any)[key]}
                                    onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
                            </div>
                        ))}
                    </div>
                    <button onClick={handleSave} className="btn-primary" style={{ marginTop: "32px" }}>
                        {saved ? "Saved ✓" : "Save Company Info"}
                    </button>
                </div>

                {/* Producten */}
                <div className="card" style={{ marginTop: "2px" }}>
                    <p className="section-label">Products</p>

                    {/* Bestaande producten */}
                    {products.length > 0 && (
                        <div style={{ marginBottom: "32px" }}>
                            <div style={{ display: "grid", gridTemplateColumns: "3fr 1fr 1fr 32px", gap: "16px", marginBottom: "8px" }}>
                                {["Name", "Price", "VAT%", ""].map((h) => (
                                    <span key={h} style={{ ...lbl, marginBottom: 0 }}>{h}</span>
                                ))}
                            </div>
                            <div style={{ borderTop: "1px solid var(--border)", marginBottom: "8px" }} />
                            {products.map((p) => (
                                <div key={p.id} style={{ display: "grid", gridTemplateColumns: "3fr 1fr 1fr 32px", gap: "16px", padding: "10px 0", borderBottom: "1px solid var(--border)", alignItems: "center" }}>
                                    <span style={{ fontFamily: "'Jost'", fontSize: "13px", color: "var(--charcoal)" }}>{p.name}</span>
                                    <span style={{ fontFamily: "'Jost'", fontSize: "13px", color: "var(--mid)" }}>€{p.price.toFixed(2)}</span>
                                    <span style={{ fontFamily: "'Jost'", fontSize: "13px", color: "var(--mid)" }}>{p.vatRate}%</span>
                                    <button onClick={() => deleteProduct(p.id)}
                                        style={{ background: "none", border: "none", color: "var(--light)", cursor: "pointer", fontSize: "18px" }}>
                                        ×
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Nieuw product */}
                    <p style={{ ...lbl, marginBottom: "16px" }}>Add Product</p>
                    <div style={{ display: "grid", gridTemplateColumns: "3fr 1fr 1fr", gap: "16px", marginBottom: "16px" }}>
                        <div>
                            <label style={lbl}>Name</label>
                            <input style={inp} placeholder="Product name" value={newProduct.name}
                                onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} />
                        </div>
                        <div>
                            <label style={lbl}>Price (€)</label>
                            <input type="number" style={inp} placeholder="0.00" value={newProduct.price}
                                onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} />
                        </div>
                        <div>
                            <label style={lbl}>VAT%</label>
                            <input type="number" style={inp} value={newProduct.vatRate}
                                onChange={(e) => setNewProduct({ ...newProduct, vatRate: e.target.value })} />
                        </div>
                    </div>
                    <button onClick={addProduct} className="btn-secondary">
                        + Add Product
                    </button>
                </div>

            </div>
        </main>
    );
}