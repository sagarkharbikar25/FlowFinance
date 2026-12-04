export interface PersonaItem {
  id: string;
  name: string;
  role: string;
  segment: string;
  isBeachhead: boolean;
  companySize: string;
  monthlyBudgetInr: number;
  painPoint: string;
  triggerWindow: string;
  wedge: string;
}

export const PERSONAS: PersonaItem[] = [
  {
    id: "persona-ca-firm",
    name: "Rohan Mehta, FCA",
    role: "Managing Partner, Tax & Advisory",
    segment: "Mid-size CA & Compliance Firms",
    isBeachhead: true,
    companySize: "8–25 staff · 60+ SMB clients",
    monthlyBudgetInr: 4999,
    painPoint:
      "Chasing 60+ clients for bank statements and GST invoices before the 11th/20th deadline.",
    triggerWindow: "5 days before GSTR-1 (11th) & GSTR-3B (20th)",
    wedge: "Multi-client reconciliation ledger + automated client nudge links.",
  },
  {
    id: "persona-d2c-founder",
    name: "Ananya Nair",
    role: "Co-founder & Ops Lead",
    segment: "GST-Registered D2C & SMBs",
    isBeachhead: false,
    companySize: "10–40 employees · ₹1–5 Cr ARR",
    monthlyBudgetInr: 2499,
    painPoint:
      "Cashflow visibility is split across 3 bank portals, Razorpay, and spreadsheets.",
    triggerWindow: "Quarterly advance tax (15 Jun / Sep / Dec / Mar)",
    wedge: "Real-time runway & GST liability forecast.",
  },
  {
    id: "persona-vfo",
    name: "Vikram Kulkarni",
    role: "Fractional CFO",
    segment: "Independent Finance Consultants",
    isBeachhead: false,
    companySize: "Solo · 6–12 retainer startups",
    monthlyBudgetInr: 2499,
    painPoint:
      "Building monthly MIS decks manually for every retainer client.",
    triggerWindow: "Month-end close (1st–7th)",
    wedge: "Exportable client ledger & variance snapshot.",
  },
];
