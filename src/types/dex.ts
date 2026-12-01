export type AppView =
  | 'home'
  | 'platform'
  | 'pipeline'
  | 'modules'
  | 'pricing'
  | 'docs'
  | 'company'
  | 'workspace';

export type WorkspaceTab =
  | 'leads'
  | 'opportunities'
  | 'quotes'
  | 'orders'
  | 'invoices'
  | 'revenue'
  | 'calendar'
  | 'governance';

export type RoleTier =
  | 'Viewer'
  | 'BD User'
  | 'Account Exec'
  | 'Sales Manager'
  | 'Finance Controller'
  | 'Org Admin'
  | 'Super Admin';

export type LeadTemperature = 'HOT' | 'WARM' | 'COLD';

export interface BantState {
  budget: boolean;
  authority: boolean;
  need: boolean;
  timing: boolean;
}

export interface Lead {
  id: string;
  company: string;
  domain: string;
  summary: string;
  contactName: string;
  contactTitle: string;
  contactEmail: string;
  owner: string;
  score: number;
  temperature: LeadTemperature;
  estimatedValue: number;
  bant: BantState;
  budgetLabel: string;
  authorityLabel: string;
  needLabel: string;
  timingLabel: string;
  verifiedDomain: boolean;
  lastSignal: string;
  convertedToOppId?: string;
}

export type OpportunityStage =
  | 'Discovery'
  | 'Proposal Presented'
  | 'Negotiation & Legal'
  | 'Closed Won';

export interface Opportunity {
  id: string;
  leadId: string;
  company: string;
  title: string;
  owner: string;
  grossValue: number;
  stage: OpportunityStage;
  probability: number;
  expectedClose: string;
  quoteId?: string;
}

export interface QuoteLineItem {
  id: string;
  sku: string;
  name: string;
  qty: number;
  unitLabel: string;
  unitPrice: number;
  discountPct: number;
}

export interface Quote {
  id: string;
  revision: string;
  opportunityId: string;
  company: string;
  owner: string;
  status: 'Draft' | 'Sent' | 'Accepted';
  createdAt: string;
  sha256: string;
  items: QuoteLineItem[];
  orderId?: string;
}

export interface SalesOrder {
  id: string;
  quoteId: string;
  quoteRevision: string;
  company: string;
  poNumber: string;
  totalAmount: number;
  status: 'Orchestrated' | 'Provisioned';
  webhooksDispatched: number;
  createdAt: string;
  invoiceId?: string;
}

export interface Invoice {
  id: string;
  orderId: string;
  company: string;
  totalAmount: number;
  collectedAmount: number;
  status: 'Open' | 'Partially Paid' | 'Settled' | 'Voided';
  dueDate: string;
  paymentTerms: string;
}

export interface RevenueEntry {
  id: string;
  invoiceId: string;
  company: string;
  amount: number;
  settledDate: string;
  method: string;
  dsoDays: number;
}

export interface CalendarEvent {
  id: string;
  title: string;
  company: string;
  owner: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // HH:00
  type: 'Pitch Call' | 'RFP Sync' | 'Executive Review' | 'Onboarding';
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: RoleTier;
  action: string;
  entity: string;
  checksum: string;
}
