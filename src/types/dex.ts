export type AppView = 'home' | 'workspace';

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
  | 'Partner Viewer'
  | 'BD User'
  | 'Manager'
  | 'Admin'
  | 'Super Admin'
  | 'Partner Admin';

export type LeadTemperature = 'Hot' | 'Warm' | 'Cold';

export type LeadStageStatus = 'Prospect' | 'Demo Done' | 'Qualified' | 'On Hold' | 'Lost';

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
  title: string;
  summary: string;
  contactName: string;
  contactTitle: string;
  contactEmail: string;
  owner: string;
  stageStatus: LeadStageStatus;
  score: number;
  temperature: LeadTemperature;
  estimatedValue: number;
  nextAction: string;
  nextActionDue: string;
  managerOutcomeNote: string;
  ruleTag: string;
  bant: BantState;
  verifiedDomain: boolean;
  lastSignal: string;
  convertedToOppId?: string;
}

export type OpportunityStage =
  | 'Discovery'
  | 'Proposal'
  | 'Negotiation'
  | 'Won';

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
  status: 'Draft' | 'Sent' | 'Accepted' | 'Superseded';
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
  status: 'Committed' | 'Provisioned';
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
  status: 'Draft' | 'Issued' | 'Part Paid' | 'Paid' | 'Overdue' | 'Voided';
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
  date: string;
  timeSlot: string;
  type: 'Discovery Demo' | 'Pilot Review' | 'Proposal Sync' | 'Onboarding';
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

export interface ModuleFamilySpec {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  workspaceTab: WorkspaceTab;
  highlights: string[];
  guardrails: string[];
}
