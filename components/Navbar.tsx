"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "New Invoice" },
  { href: "/facturen", label: "Invoices" },
  { href: "/klanten", label: "Clients" },
  { href: "/bedrijf", label: "Company" },
];

export default function Navbar() {
  const pathname = usePathname();
  return (
    <nav style={{
      borderBottom: "1px solid var(--border)",
      background: "var(--warm-white)",
      padding: "0 48px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      height: "64px",
    }}>
      <span style={{
        fontFamily: "'Cormorant Garamond', serif",
        fontSize: "20px",
        fontWeight: 400,
        letterSpacing: "0.08em",
        color: "var(--charcoal)",
      }}>
        FACTUUR
      </span>
      <div style={{ display: "flex", gap: "40px" }}>
        {links.map((link) => (
          <Link key={link.href} href={link.href} style={{
            fontFamily: "'Jost', sans-serif",
            fontSize: "11px",
            fontWeight: 500,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: pathname === link.href ? "var(--charcoal)" : "var(--light)",
            textDecoration: "none",
            borderBottom: pathname === link.href ? "1px solid var(--charcoal)" : "none",
            paddingBottom: "2px",
            transition: "color 0.2s",
          }}>
            {link.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}