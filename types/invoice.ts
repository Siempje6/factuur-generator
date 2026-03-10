
export type InvoiceItem = {
    description: string;
    quantity: number;
    unitPrice: number;
    vatRate: number;
};

export type Invoice = {
  companyName: string;
  companyAddress: string;
  companyEmail: string;
  companyPhone: string;
  companyLogo?: string; 

  clientName: string;
  clientAddress: string;
  clientEmail: string;

  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;

  bankAccount: string;
  bankName: string;

  items: InvoiceItem[];

  discountPercent: number; 

  notes: string;
};