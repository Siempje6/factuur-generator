import {
  Document, Page, Text, View, Image, StyleSheet, Font,
} from "@react-pdf/renderer";
import { Invoice } from "@/types/invoice";

Font.register({
  family: "Cormorant",
  fonts: [
    { src: "/fonts/CormorantGaramond-Regular.ttf", fontWeight: 400 },
  ],
});

Font.register({
  family: "Jost",
  fonts: [
    { src: "/fonts/Jost-Light.ttf", fontWeight: 300 },
    { src: "/fonts/Jost-Regular.ttf", fontWeight: 400 },
  ],
});

const c = {
  cream: "#f5f4f0",
  warmWhite: "#faf9f7",
  charcoal: "#1a1a1a",
  mid: "#555550",
  light: "#9a9a94",
  border: "#e2e0db",
};

const s = StyleSheet.create({
  page: {
    backgroundColor: c.warmWhite,
    padding: 56,
    fontFamily: "Jost",
    color: c.charcoal,
  },
  // Header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 48,
  },
  logo: { width: 56, height: 56, objectFit: "contain" },
  companyName: {
    fontFamily: "Cormorant",
    fontSize: 20,
    letterSpacing: 1.5,
    color: c.charcoal,
  },
  companyRight: { alignItems: "flex-end" },
  companyDetail: { fontSize: 9, color: c.mid, marginBottom: 2 },
  // Title
  titleBlock: { marginBottom: 40 },
  title: {
    fontFamily: "Cormorant",
    fontSize: 40,
    fontWeight: 300,
    color: c.charcoal,
    marginBottom: 4,
  },
  invoiceNum: {
    fontSize: 8,
    letterSpacing: 2,
    textTransform: "uppercase",
    color: c.light,
  },
  // Two col
  twoCol: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 40,
  },
  colLabel: {
    fontSize: 7,
    letterSpacing: 2,
    textTransform: "uppercase",
    color: c.light,
    marginBottom: 8,
  },
  colName: { fontSize: 11, color: c.charcoal, marginBottom: 2 },
  colDetail: { fontSize: 9, color: c.mid, marginBottom: 2 },
  // Divider
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: c.border,
    marginBottom: 16,
  },
  // Table
  tableHead: {
    flexDirection: "row",
    marginBottom: 10,
  },
  tableHeadCell: {
    fontSize: 7,
    letterSpacing: 2,
    textTransform: "uppercase",
    color: c.light,
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: c.border,
  },
  cellDesc: { width: "42%", fontSize: 10, color: c.charcoal },
  cellQty: { width: "14%", fontSize: 10, color: c.mid, textAlign: "right" },
  cellPrice: { width: "18%", fontSize: 10, color: c.mid, textAlign: "right" },
  cellVat: { width: "12%", fontSize: 10, color: c.mid, textAlign: "right" },
  cellTotal: { width: "14%", fontSize: 10, color: c.charcoal, textAlign: "right" },
  // Totals
  totalsBlock: {
    marginTop: 24,
    alignItems: "flex-end",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: 6,
    width: 220,
  },
  totalLabel: { fontSize: 9, color: c.mid, width: 120, textAlign: "right" },
  totalValue: { fontSize: 9, color: c.charcoal, width: 80, textAlign: "right" },
  grandRow: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: c.charcoal,
    paddingTop: 8,
    marginTop: 4,
    width: 220,
    justifyContent: "flex-end",
  },
  grandLabel: { fontSize: 10, color: c.charcoal, width: 120, textAlign: "right", letterSpacing: 0.5 },
  grandValue: { fontSize: 10, color: c.charcoal, width: 80, textAlign: "right" },
  // Footer
  footer: {
    marginTop: 48,
    borderTopWidth: 1,
    borderTopColor: c.border,
    paddingTop: 20,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  footerLabel: {
    fontSize: 7,
    letterSpacing: 2,
    textTransform: "uppercase",
    color: c.light,
    marginBottom: 6,
  },
  footerDetail: { fontSize: 9, color: c.mid, marginBottom: 2 },
  footerNote: { fontSize: 8, color: c.light, fontStyle: "italic", marginTop: 4 },
});

function fmt(n: number) {
  return `\u20AC ${n.toFixed(2).replace(".", ",")}`;
}

export default function InvoicePDF({ invoice }: { invoice: Invoice }) {
  const subtotal = invoice.items.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0);
  const discount = subtotal * (invoice.discountPercent / 100);
  const afterDiscount = subtotal - discount;
  const vat = invoice.items.reduce((sum, i) => sum + i.quantity * i.unitPrice * (i.vatRate / 100), 0);
  const total = afterDiscount + vat;

  return (
    <Document>
      <Page size="A4" style={s.page}>

        {/* Header */}
        <View style={s.header}>
          <View>
            {invoice.companyLogo ? (
              <Image src={invoice.companyLogo} style={s.logo} />
            ) : (
              <Text style={s.companyName}>{invoice.companyName}</Text>
            )}
          </View>
          <View style={s.companyRight}>
            {invoice.companyLogo && (
              <Text style={[s.companyDetail, { color: c.charcoal, fontSize: 11, marginBottom: 6 }]}>
                {invoice.companyName}
              </Text>
            )}
            <Text style={s.companyDetail}>{invoice.companyAddress}</Text>
            <Text style={s.companyDetail}>{invoice.companyEmail}</Text>
            <Text style={s.companyDetail}>{invoice.companyPhone}</Text>
          </View>
        </View>

        {/* Title */}
        <View style={s.titleBlock}>
          <Text style={s.title}>Invoice</Text>
          <Text style={s.invoiceNum}>{invoice.invoiceNumber}</Text>
        </View>

        {/* Bill to + Details */}
        <View style={s.twoCol}>
          <View>
            <Text style={s.colLabel}>Bill to</Text>
            <Text style={s.colName}>{invoice.clientName || "—"}</Text>
            <Text style={s.colDetail}>{invoice.clientAddress}</Text>
            <Text style={s.colDetail}>{invoice.clientEmail}</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={s.colLabel}>Details</Text>
            <Text style={s.colDetail}>Date — {invoice.invoiceDate || "—"}</Text>
            <Text style={s.colDetail}>Due — {invoice.dueDate || "—"}</Text>
          </View>
        </View>

        {/* Divider */}
        <View style={s.divider} />

        {/* Table header */}
        <View style={s.tableHead}>
          <Text style={[s.tableHeadCell, { width: "42%" }]}>Item</Text>
          <Text style={[s.tableHeadCell, { width: "14%", textAlign: "right" }]}>Qty</Text>
          <Text style={[s.tableHeadCell, { width: "18%", textAlign: "right" }]}>Price</Text>
          <Text style={[s.tableHeadCell, { width: "12%", textAlign: "right" }]}>VAT</Text>
          <Text style={[s.tableHeadCell, { width: "14%", textAlign: "right" }]}>Total</Text>
        </View>

        {/* Items */}
        {invoice.items.map((item, i) => (
          <View key={i} style={s.tableRow}>
            <Text style={s.cellDesc}>{item.description || "—"}</Text>
            <Text style={s.cellQty}>{item.quantity}</Text>
            <Text style={s.cellPrice}>{fmt(item.unitPrice)}</Text>
            <Text style={s.cellVat}>{item.vatRate}%</Text>
            <Text style={s.cellTotal}>{fmt(item.quantity * item.unitPrice)}</Text>
          </View>
        ))}

        {/* Totals */}
        <View style={s.totalsBlock}>
          <View style={s.totalRow}>
            <Text style={s.totalLabel}>Subtotal</Text>
            <Text style={s.totalValue}>{fmt(subtotal)}</Text>
          </View>
          {invoice.discountPercent > 0 && (
            <View style={s.totalRow}>
              <Text style={s.totalLabel}>Discount ({invoice.discountPercent}%)</Text>
              <Text style={s.totalValue}>− {fmt(discount)}</Text>
            </View>
          )}
          <View style={s.totalRow}>
            <Text style={s.totalLabel}>VAT</Text>
            <Text style={s.totalValue}>{fmt(vat)}</Text>
          </View>
          <View style={s.grandRow}>
            <Text style={s.grandLabel}>Total</Text>
            <Text style={s.grandValue}>{fmt(total)}</Text>
          </View>
        </View>

        {/* Footer */}
        <View style={s.footer}>
          <View>
            <Text style={s.footerLabel}>Payment</Text>
            <Text style={s.footerDetail}>{invoice.bankName}</Text>
            <Text style={s.footerDetail}>{invoice.bankAccount}</Text>
          </View>
          {invoice.notes ? (
            <View style={{ maxWidth: 200 }}>
              <Text style={s.footerLabel}>Notes</Text>
              <Text style={s.footerNote}>{invoice.notes}</Text>
            </View>
          ) : null}
        </View>

      </Page>
    </Document>
  );
}