import {
  AuditLogEntry,
  CalendarEvent,
  Invoice,
  Lead,
  ModuleFamilySpec,
  Opportunity,
  Quote,
  RevenueEntry,
  RoleTier,
  SalesOrder,
} from '../types/dex';

export const STAGE_PROBABILITY: Record<Opportunity['stage'], number> = {
  Discovery: 20,
  Proposal: 40,
  Negotiation: 70,
  Won: 100,
};

export const INITIAL_LEADS: Lead[] = [
  {
    id: 'LD-2026-0041',
    company: 'Apex Financial Group',
    domain: 'apexfinancial.com',
    title: 'Apex Financial Group — Pilot / POC',
    summary:
      'Starts at Prospect with a mandatory Next Action. Only a Manager or above can set Qualified or Lost, capturing the agreed commercial next step.',
    contactName: 'Priya Nair',
    contactTitle: 'VP Operations',
    contactEmail: 'priya.nair@apexfinancial.com',
    owner: 'Elena Rostova (Manager)',
    stageStatus: 'Qualified',
    score: 85,
    temperature: 'Hot',
    estimatedValue: 120000,
    nextAction: 'Send Pilot Scope',
    nextActionDue: 'Due Dec 02',
    managerOutcomeNote:
      'Demo completed with 4 stakeholders. Agreed commercial next step: issue Q1 core pilot proposal.',
    ruleTag: 'FR-LD-002 • FR-LD-008',
    bant: { budget: true, authority: true, need: true, timing: true },
    verifiedDomain: true,
    lastSignal: 'Demo Done (+55) • Positive Response (+20) • Follow-up (+10)',
    convertedToOppId: 'OPP-2026-0014',
  },
  {
    id: 'LD-2026-0042',
    company: 'Acrocorp Technologies',
    domain: 'acrocorp.io',
    title: 'Acrocorp — Multi-Entity Deployment',
    summary:
      'Duplicate-checked parent organisation requiring branded PDF revisions and role-scoped partner visibility.',
    contactName: 'Claire Sterling',
    contactTitle: 'VP Technology',
    contactEmail: 'c.sterling@acrocorp.io',
    owner: 'Marcus Vance (BD User)',
    stageStatus: 'Qualified',
    score: 75,
    temperature: 'Hot',
    estimatedValue: 185000,
    nextAction: 'Security Architecture Walkthrough',
    nextActionDue: 'Due Dec 05',
    managerOutcomeNote:
      'Approved by Manager gate; multi-org contact structure mapped to APAC and US subsidiaries.',
    ruleTag: 'FR-OR-003 • FR-LD-005',
    bant: { budget: true, authority: true, need: true, timing: false },
    verifiedDomain: true,
    lastSignal: 'Stage: Qualified (+70) • Follow-up Scheduled (+5)',
    convertedToOppId: 'OPP-2026-0015',
  },
  {
    id: 'LD-2026-0043',
    company: 'Ampersand Global Logistics',
    domain: 'ampersand.global',
    title: 'Ampersand — Dealer Portal Rollout',
    summary:
      'Evaluating 100-line quote snapshotting and strict Manager approval before Sales Order commitment.',
    contactName: 'Henrik Lindqvist',
    contactTitle: 'Director of Commercial Ops',
    contactEmail: 'h.lindqvist@ampersand.global',
    owner: 'Marcus Vance (BD User)',
    stageStatus: 'Demo Done',
    score: 55,
    temperature: 'Warm',
    estimatedValue: 96000,
    nextAction: 'Propose Commercial Pilot',
    nextActionDue: 'Due Dec 08',
    managerOutcomeNote:
      'Pending Manager qualification sign-off after technical stakeholder demo.',
    ruleTag: 'FR-LD-004 • FR-AN-002',
    bant: { budget: true, authority: false, need: true, timing: true },
    verifiedDomain: true,
    lastSignal: 'Stage: Demo Done (+55)',
  },
  {
    id: 'LD-2026-0044',
    company: 'Meridian Freight Partners',
    domain: 'meridianfreight.co',
    title: 'Meridian — Partner Ledger Consolidation',
    summary:
      'Inbound partner enquiry with 34 days since last logged touchpoint; flagged by Outreach Signals.',
    contactName: 'David Kowalski',
    contactTitle: 'Head of Finance Operations',
    contactEmail: 'dkowalski@meridianfreight.co',
    owner: 'Soren Patel (BD User)',
    stageStatus: 'Prospect',
    score: 25,
    temperature: 'Cold',
    estimatedValue: 64000,
    nextAction: 'Re-engage quiet lead',
    nextActionDue: 'Due Dec 10',
    managerOutcomeNote: 'Requires outreach cadence reset before scheduling product demo.',
    ruleTag: 'FR-AN-004 • Penalty -15',
    bant: { budget: false, authority: true, need: true, timing: false },
    verifiedDomain: true,
    lastSignal: 'Quiet > 30 Days Penalty (-15 pts)',
  },
];

export const INITIAL_OPPORTUNITIES: Opportunity[] = [
  {
    id: 'OPP-2026-0014',
    leadId: 'LD-2026-0041',
    company: 'Apex Financial Group',
    title: 'Apex Financial Core Pilot',
    owner: 'Elena Rostova',
    grossValue: 120000,
    stage: 'Proposal',
    probability: 40,
    expectedClose: '2026-12-22',
    quoteId: 'Q-2026-0007',
  },
  {
    id: 'OPP-2026-0015',
    leadId: 'LD-2026-0042',
    company: 'Acrocorp Technologies',
    title: 'Acrocorp Enterprise Governance Suite',
    owner: 'Marcus Vance',
    grossValue: 185000,
    stage: 'Negotiation',
    probability: 70,
    expectedClose: '2027-01-14',
    quoteId: 'Q-2026-0008',
  },
  {
    id: 'OPP-2026-0011',
    leadId: 'LD-2026-0038',
    company: 'Pacific Rail Holdings',
    title: 'Pacific Rail Cash-Basis Ledger',
    owner: 'Elena Rostova',
    grossValue: 140000,
    stage: 'Won',
    probability: 100,
    expectedClose: '2026-11-19',
    quoteId: 'Q-2026-0004',
  },
];

export const INITIAL_QUOTES: Quote[] = [
  {
    id: 'Q-2026-0007',
    revision: 'REV-1',
    opportunityId: 'OPP-2026-0014',
    company: 'Apex Financial Group',
    owner: 'Elena Rostova',
    status: 'Sent',
    createdAt: '2026-11-28',
    sha256: '8f4c92a1e7b044f9c12d83a79e22f0a4d11b3c89',
    orderId: 'SO-2026-0004',
    items: [
      {
        id: 'li-apex-1',
        sku: 'DEX-CORE-12M',
        name: 'Enterprise Core License (12 months)',
        qty: 1,
        unitLabel: 'yr',
        unitPrice: 96000,
        discountPct: 0,
      },
      {
        id: 'li-apex-2',
        sku: 'DEX-MIG-ONB',
        name: 'Onboarding & Data Migration',
        qty: 1,
        unitLabel: 'pkg',
        unitPrice: 24000,
        discountPct: 0,
      },
    ],
  },
  {
    id: 'Q-2026-0008',
    revision: 'REV-2',
    opportunityId: 'OPP-2026-0015',
    company: 'Acrocorp Technologies',
    owner: 'Marcus Vance',
    status: 'Sent',
    createdAt: '2026-11-29',
    sha256: '3d91b80a44c2e17802f9b117c8d6402ea091bc14',
    items: [
      {
        id: 'li-acro-1',
        sku: 'DEX-CORE-12M',
        name: 'Enterprise Core License (12 months)',
        qty: 1,
        unitLabel: 'yr',
        unitPrice: 96000,
        discountPct: 0,
      },
      {
        id: 'li-acro-2',
        sku: 'DEX-PTR-COLLAB',
        name: 'Partner Collaboration & 13-Month Reporting Pack',
        qty: 1,
        unitLabel: 'yr',
        unitPrice: 65000,
        discountPct: 0,
      },
      {
        id: 'li-acro-3',
        sku: 'DEX-MIG-ONB',
        name: 'Onboarding & Data Migration',
        qty: 1,
        unitLabel: 'pkg',
        unitPrice: 24000,
        discountPct: 0,
      },
    ],
  },
];

export const INITIAL_ORDERS: SalesOrder[] = [
  {
    id: 'SO-2026-0004',
    quoteId: 'Q-2026-0007',
    quoteRevision: 'Accepted',
    company: 'Apex Financial Group',
    poNumber: 'PO-APEX-2026-108',
    totalAmount: 120000,
    status: 'Committed',
    webhooksDispatched: 2,
    createdAt: '2026-11-29',
    invoiceId: 'INV-2026-0012',
  },
  {
    id: 'SO-2026-0002',
    quoteId: 'Q-2026-0004',
    quoteRevision: 'Accepted',
    company: 'Pacific Rail Holdings',
    poNumber: 'PO-PAC-99412',
    totalAmount: 140000,
    status: 'Provisioned',
    webhooksDispatched: 4,
    createdAt: '2026-11-19',
    invoiceId: 'INV-2026-0009',
  },
];

export const INITIAL_INVOICES: Invoice[] = [
  {
    id: 'INV-2026-0012',
    orderId: 'SO-2026-0004',
    company: 'Apex Financial Group',
    totalAmount: 120000,
    collectedAmount: 60000,
    status: 'Part Paid',
    dueDate: '2027-01-15',
    paymentTerms: '50% Pilot Kickoff / 50% Go-Live',
  },
  {
    id: 'INV-2026-0009',
    orderId: 'SO-2026-0002',
    company: 'Pacific Rail Holdings',
    totalAmount: 140000,
    collectedAmount: 140000,
    status: 'Paid',
    dueDate: '2026-12-19',
    paymentTerms: 'NET30 Wire',
  },
];

export const INITIAL_REVENUE: RevenueEntry[] = [
  {
    id: 'REV-2026-012',
    invoiceId: 'INV-2026-0012',
    company: 'Apex Financial Group',
    amount: 60000,
    settledDate: '2026-11-30',
    method: 'Wire Transfer (Tranche 1)',
    dsoDays: 1,
  },
  {
    id: 'REV-2026-009',
    invoiceId: 'INV-2026-0009',
    company: 'Pacific Rail Holdings',
    amount: 140000,
    settledDate: '2026-11-22',
    method: 'EFT / Fedwire',
    dsoDays: 3,
  },
];

export const INITIAL_CALENDAR: CalendarEvent[] = [
  {
    id: 'EVT-101',
    title: 'Apex Financial — Send Pilot Scope Review',
    company: 'Apex Financial Group',
    owner: 'Elena Rostova',
    date: '2026-12-02',
    timeSlot: '10:00',
    type: 'Pilot Review',
  },
  {
    id: 'EVT-102',
    title: 'Acrocorp Multi-Org Security Walkthrough',
    company: 'Acrocorp Technologies',
    owner: 'Marcus Vance',
    date: '2026-12-05',
    timeSlot: '14:00',
    type: 'Proposal Sync',
  },
  {
    id: 'EVT-103',
    title: 'Ampersand Commercial Pilot Demo',
    company: 'Ampersand Global Logistics',
    owner: 'Marcus Vance',
    date: '2026-12-08',
    timeSlot: '11:00',
    type: 'Discovery Demo',
  },
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'AUD-501',
    timestamp: '2026-11-30 09:14:22 UTC',
    actor: 'Elena Rostova',
    role: 'Manager',
    action: 'Recorded Cash-Basis Payment ($60,000.00)',
    entity: 'INV-2026-0012',
    checksum: 'sha256:a91e4f...72c0',
  },
  {
    id: 'AUD-502',
    timestamp: '2026-11-29 16:08:11 UTC',
    actor: 'Elena Rostova',
    role: 'Manager',
    action: 'Created Sales Order from Accepted Quote Q-2026-0007',
    entity: 'SO-2026-0004',
    checksum: 'sha256:6b20d1...19aa',
  },
  {
    id: 'AUD-503',
    timestamp: '2026-11-28 14:42:05 UTC',
    actor: 'Elena Rostova',
    role: 'Manager',
    action: 'Locked Sent Proposal Snapshot & Generated Branded PDF',
    entity: 'Q-2026-0007',
    checksum: 'sha256:8f4c92...3c89',
  },
];

export const SKU_CATALOG = [
  { sku: 'DEX-CORE-12M', name: 'Enterprise Core License (12 months)', unitLabel: 'yr', unitPrice: 96000 },
  { sku: 'DEX-MIG-ONB', name: 'Onboarding & Data Migration', unitLabel: 'pkg', unitPrice: 24000 },
  { sku: 'DEX-PTR-COLLAB', name: 'Partner Collaboration & 13-Month Reporting Pack', unitLabel: 'yr', unitPrice: 65000 },
  { sku: 'DEX-BRAND-ENT', name: 'Custom Deployment Branding & SLA Pack', unitLabel: 'yr', unitPrice: 36000 },
];

export const MODULE_FAMILY: ModuleFamilySpec[] = [
  {
    id: 'leads-orgs',
    code: 'FR-LD • FR-OR',
    title: 'DeX Leads & Orgs',
    subtitle: 'Anchored Intake & Manager Qualification Gate',
    description:
      'Duplicate-checked organisations, multi-org contacts, and Manager-gated qualification.',
    workspaceTab: 'leads',
    highlights: [
      'Automatic domain & registration duplicate detection at creation (FR-OR-001)',
      'Every lead anchored to an organisation, primary contact, and mandatory Next Action',
      'Read-only lock applied automatically once a lead converts to an Opportunity',
    ],
    guardrails: [
      'Only Manager role or above may transition a lead to Qualified or Lost',
      'Outcome notes captured on qualification are carried forward into downstream quotes',
    ],
  },
  {
    id: 'deals-quotes',
    code: 'FR-OP • FR-QT',
    title: 'DeX Deals & Quotes',
    subtitle: 'Weighted Pipeline & Immutable Proposal Snapshots',
    description:
      'Weighted pipeline tracking, locked quote versions, and branded PDF proposals.',
    workspaceTab: 'quotes',
    highlights: [
      'Opens from Qualified lead at Discovery (20%) and advances to Proposal (40%) on send',
      'Supports up to 100 copied product catalogue lines with locked pricing',
      'Clean revision workflow marks prior quote Superseded with full line-item diffing',
    ],
    guardrails: [
      'Sent quotes are cryptographically locked against quiet price edits',
      'Branded Colakin PDF export embeds company terms, tax ID, and checksum',
    ],
  },
  {
    id: 'orders-cash',
    code: 'FR-OD • FR-IN',
    title: 'DeX Orders & Cash',
    subtitle: 'One-to-One Commitment & Gap-Free Invoicing',
    description:
      'Gap-free invoice numbering, payment reversals, and cash-basis earned revenue.',
    workspaceTab: 'invoices',
    highlights: [
      'Sales Order SO-yyyy-nnnn created once from an Accepted quote, marking Opp Won (100%)',
      'INV-yyyy-nnnn sequence allocated only on official Manager issue — zero skipped numbers',
      'Supports partial settlements, payment reversals, and exact collection rate computation',
    ],
    guardrails: [
      'Unpaid issued invoices never inflate Earned Revenue (strict cash-basis FR-IN-009)',
      'Zero-overpayment lock blocks settlements above remaining balance due',
    ],
  },
  {
    id: 'analytics',
    code: 'FR-AN • FR-DB',
    title: 'DeX Analytics',
    subtitle: 'Transparent 0–100 Rule Scoring & 13-Month Ledger',
    description:
      'Explainable 0–100 lead scoring, human-in-the-loop suggestions, and 13-month reports.',
    workspaceTab: 'revenue',
    highlights: [
      'Deterministic 0–100 scoring formula (Hot >= 60, Warm 30–59, Cold < 30)',
      'Outreach, Demonstration, and Commercial Deal suggestions with Accept/Snooze/Dismiss',
      '13-month Activity Reports and CSV/Excel exports scoped by RBAC visibility',
    ],
    guardrails: [
      'Suggestions never send emails or modify deal stages automatically',
      'Every score shift traces back to an explicit CRM event rule',
    ],
  },
];

export const ROLES_ORDER: RoleTier[] = [
  'Viewer',
  'Partner Viewer',
  'BD User',
  'Manager',
  'Admin',
  'Super Admin',
  'Partner Admin',
];

export interface RoleCapabilitySpec {
  role: RoleTier;
  group: string;
  tag: string;
  summary: string;
  permissions: {
    leads: string;
    oppsAndQuotes: string;
    ordersAndInvoices: string;
    earnedRevenue: string;
    adminAndAudit: string;
  };
}

export const ROLE_MATRIX: RoleCapabilitySpec[] = [
  {
    role: 'Viewer',
    group: 'Viewer & Partner',
    tag: 'FR-SEC-002',
    summary: 'Read-only access scoped to owned or assigned team leads.',
    permissions: {
      leads: 'Read (Own / Team)',
      oppsAndQuotes: 'Read (Own / Team)',
      ordersAndInvoices: 'No Financial Edit',
      earnedRevenue: 'Summary Only',
      adminAndAudit: 'Restricted',
    },
  },
  {
    role: 'Partner Viewer',
    group: 'Viewer & Partner',
    tag: 'Partner Scope',
    summary: 'Read-only collaborator inspecting shared partner documents and Earned Revenue.',
    permissions: {
      leads: 'Read (Partner Team)',
      oppsAndQuotes: 'Read + Branded PDF',
      ordersAndInvoices: 'Read Shared Docs',
      earnedRevenue: 'Read Partner Cash Ledger',
      adminAndAudit: 'Restricted',
    },
  },
  {
    role: 'BD User',
    group: 'BD User',
    tag: 'Own / Team Scope',
    summary: 'Creates organisations, contacts, and leads; logs activities and drafts quotes.',
    permissions: {
      leads: 'Create / Edit (No Qualify)',
      oppsAndQuotes: 'Draft Quotes (<= 15% Disc.)',
      ordersAndInvoices: 'View Only',
      earnedRevenue: 'Own Deal Totals',
      adminAndAudit: 'Personal Activity Log',
    },
  },
  {
    role: 'Manager',
    group: 'Manager',
    tag: 'Commercial Gate',
    summary: 'Qualifies or loses leads, issues/voids invoices, records payments, exports CSVs.',
    permissions: {
      leads: 'Qualify / Mark Lost',
      oppsAndQuotes: 'Approve Discounts & Send',
      ordersAndInvoices: 'Create Order / Issue & Void Invoice',
      earnedRevenue: 'Record Cash Payments + CSV',
      adminAndAudit: 'Team Audit Inspection',
    },
  },
  {
    role: 'Admin',
    group: 'Admin, SA & PA',
    tag: 'Full Governance',
    summary: 'Maintains product catalogue, picklists, suggestion rules, and organisation hierarchy.',
    permissions: {
      leads: 'Full Org Access',
      oppsAndQuotes: 'Catalogue & Rule Config',
      ordersAndInvoices: 'Full Lifecycle Control',
      earnedRevenue: '13-Month Ledger + Exports',
      adminAndAudit: 'Picklists, Rules & Audit Log',
    },
  },
  {
    role: 'Super Admin',
    group: 'Admin, SA & PA',
    tag: 'Root Authority',
    summary: 'Cross-tenant governance, security policies, user provisioning, and immutable audit export.',
    permissions: {
      leads: 'Unrestricted Global Scope',
      oppsAndQuotes: 'Global Override',
      ordersAndInvoices: 'Void / Reversal Authority',
      earnedRevenue: 'Full Cash Audit Control',
      adminAndAudit: 'RBAC Policies & Branding',
    },
  },
  {
    role: 'Partner Admin',
    group: 'Admin, SA & PA',
    tag: 'Partner Admin',
    summary: 'Manages partner-organisation users, co-selling visibility, and partner branding settings.',
    permissions: {
      leads: 'Partner Org Full Scope',
      oppsAndQuotes: 'Partner Quote Oversight',
      ordersAndInvoices: 'Partner Order & Invoice View',
      earnedRevenue: 'Partner Revenue Attribution',
      adminAndAudit: 'Partner Team Management',
    },
  },
];
