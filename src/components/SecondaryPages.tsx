import React, { useState } from 'react';
import { LEADERSHIP_TEAM } from '../data/initialData';
import { AppView, WorkspaceTab } from '../types/dex';

interface SecondaryPagesProps {
  view: Exclude<AppView, 'home' | 'workspace'>;
  onOpenWorkspaceTab: (tab: WorkspaceTab) => void;
  onOpenDemo: () => void;
}

export const SecondaryPages: React.FC<SecondaryPagesProps> = ({
  view,
  onOpenWorkspaceTab,
  onOpenDemo,
}) => {
  const [annualBilling, setAnnualBilling] = useState(true);
  const [docSection, setDocSection] = useState<'api' | 'webhooks' | 'csv' | 'compliance'>('api');

  if (view === 'platform') {
    return (
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-14 space-y-12">
        <div className="max-w-3xl">
          <span className="text-xs uppercase tracking-widest text-primary font-bold">
            Product Requirements &amp; Architecture
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-on-surface tracking-tight mt-2">
            DeX Sales 1.0 — Autonomous Lead-to-Cash Core
          </h1>
          <p className="text-base text-secondary mt-4 leading-relaxed">
            Built by Colakin Inc. to eliminate manual spreadsheet handoffs between business
            development, commercial quoting, order provisioning, and revenue accounting.
          </p>
          <div className="flex flex-wrap gap-3 mt-6">
            <button
              type="button"
              onClick={() => onOpenWorkspaceTab('leads')}
              className="px-5 py-2.5 rounded-lg bg-primary-container hover:bg-royal-blue-dark text-white text-sm font-semibold cursor-pointer"
            >
              Launch Live Workspace
            </button>
            <button
              type="button"
              onClick={onOpenDemo}
              className="px-5 py-2.5 rounded-lg border border-slate-border bg-white hover:bg-surface-container-low text-sm font-semibold text-on-surface cursor-pointer"
            >
              Book Architecture Review
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: '01. Deterministic State Transitions',
              body: 'Leads require verified domain and BANT criteria before opportunity creation. Quotes lock unit pricing inside SHA-256 hashed snapshots so downstream orders match 100%.',
            },
            {
              title: '02. Seven-Tier RBAC Segregation',
              body: 'Every mutation checks the actor role from Viewer through Super Admin. Discounts above 15% and settled invoice adjustments are strictly gated at the control plane.',
            },
            {
              title: '03. Settlement-Date Cash Ledger',
              body: 'Earned revenue recognizes cash strictly on payment settlement date rather than pipeline guesswork, exposing accurate DSO and collection rates.',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="p-6 bg-surface-container-lowest rounded-xl border border-slate-border shadow-sm"
            >
              <h2 className="font-display text-lg font-bold text-on-surface">{item.title}</h2>
              <p className="text-sm text-secondary mt-2 leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>

        <div className="bg-navy-canvas text-white rounded-2xl p-8 border border-white/10">
          <h2 className="font-display text-2xl font-bold">Core Lifecycle Invariants</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 text-sm">
            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <p className="font-mono text-xs text-electric-blue font-semibold">
                INVARIANT-01 · ANTI-DUPLICATION
              </p>
              <p className="mt-2 text-outline-variant">
                Primary company domains are normalized and indexed before lead insertion, blocking
                cross-rep territory collisions.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <p className="font-mono text-xs text-amber-accent font-semibold">
                INVARIANT-02 · ZERO OVERPAYMENT
              </p>
              <p className="mt-2 text-outline-variant">
                Invoice collection handlers reject any tranche exceeding remaining open balance,
                protecting general ledger integrity.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (view === 'pipeline') {
    const stages: { step: string; name: string; tab: WorkspaceTab; gate: string; output: string }[] = [
      {
        step: 'Stage 01',
        name: 'Lead Hub & BANT Qualification',
        tab: 'leads',
        gate: 'Domain deduplication + 4-part BANT validation',
        output: 'HOT / WARM / COLD prioritized prospect',
      },
      {
        step: 'Stage 02',
        name: 'Weighted Opportunity Matrix',
        tab: 'opportunities',
        gate: 'Stage probability weights (20% -> 40% -> 70% -> 100%)',
        output: 'Expected Value (EV) weighted pipeline',
      },
      {
        step: 'Stage 03',
        name: 'Commercial CPQ & Branded PDF',
        tab: 'quotes',
        gate: 'RBAC discount threshold (<=15% BD, >15% Manager)',
        output: 'SHA-256 locked commercial proposal PDF',
      },
      {
        step: 'Stage 04',
        name: 'Sales Order Orchestration',
        tab: 'orders',
        gate: 'Accepted quote + Customer PO reconciliation',
        output: 'Provisioning webhooks dispatched to ERP',
      },
      {
        step: 'Stage 05',
        name: 'Year-Scoped Invoicing & Billing',
        tab: 'invoices',
        gate: 'Sequential INV-YYYY-NNNN numbering + overpayment guard',
        output: 'Milestone tranche tracking & dispute isolation',
      },
      {
        step: 'Stage 06',
        name: 'Earned Revenue Realization',
        tab: 'revenue',
        gate: 'Verified payment settlement date stamp',
        output: 'Audited realized cash & DSO velocity',
      },
    ];

    return (
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-14 space-y-10">
        <div className="max-w-3xl">
          <span className="text-xs uppercase tracking-widest text-primary font-bold">
            End-to-End Execution
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-on-surface tracking-tight mt-2">
            Lead-to-Cash Pipeline Blueprint
          </h1>
          <p className="text-base text-secondary mt-3 leading-relaxed">
            Click any stage below to open that operational engine inside the live DeX Sales
            workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stages.map((s) => (
            <button
              key={s.step}
              type="button"
              onClick={() => onOpenWorkspaceTab(s.tab)}
              className="text-left p-6 bg-surface-container-lowest rounded-xl border border-slate-border hover:border-primary shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group"
            >
              <div>
                <span className="font-mono text-xs font-bold text-primary">{s.step}</span>
                <h2 className="font-display text-lg font-bold text-on-surface mt-1 group-hover:text-primary">
                  {s.name}
                </h2>
                <div className="mt-4 space-y-2 text-xs">
                  <p className="text-secondary">
                    <strong className="text-on-surface">Control Gate:</strong> {s.gate}
                  </p>
                  <p className="text-secondary">
                    <strong className="text-on-surface">Artifact:</strong> {s.output}
                  </p>
                </div>
              </div>
              <div className="mt-6 pt-3 border-t border-slate-border flex items-center justify-between text-xs font-semibold text-primary">
                <span>Open Stage Module</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (view === 'modules') {
    const modules: { tab: WorkspaceTab; title: string; role: string; highlights: string[] }[] = [
      {
        tab: 'leads',
        title: 'DeX Lead Hub',
        role: 'BD Teams & SDRs',
        highlights: [
          'Live domain collision prevention',
          'BANT criteria gatekeeping',
          'Hot / Warm / Cold telemetry scoring',
        ],
      },
      {
        tab: 'opportunities',
        title: 'DeX Opps Engine',
        role: 'Account Executives',
        highlights: [
          'Weighted EV forecasting',
          'Automated quote-dispatch triggers',
          'Expected close tracking',
        ],
      },
      {
        tab: 'quotes',
        title: 'Commercial Quoting (CPQ)',
        role: 'Sales & Deal Desk',
        highlights: [
          'Multi-line SKU price book',
          'Role-gated discount thresholds',
          'Branded PDF snapshot with SHA-256',
        ],
      },
      {
        tab: 'orders',
        title: 'Orders & Fulfilment',
        role: 'RevOps & Delivery',
        highlights: [
          '1-click quote-to-order conversion',
          'Customer PO reconciliation',
          'ERP provisioning webhooks',
        ],
      },
      {
        tab: 'invoices',
        title: 'Billing & Invoices',
        role: 'Finance Controllers',
        highlights: [
          'Year-scoped sequential numbering',
          'Zero-overpayment enforcement',
          'Milestone tranche schedules',
        ],
      },
      {
        tab: 'revenue',
        title: 'Earned Revenue Engine',
        role: 'CFO & Executive Leadership',
        highlights: [
          'Settlement-date cash ledger',
          'Collection rate analytics',
          'DSO tracking & velocity trend',
        ],
      },
      {
        tab: 'calendar',
        title: 'Calendar & Timeline',
        role: 'Distributed Sales Pods',
        highlights: [
          'Time-slot collision blocking',
          'Pitch & RFP sync scheduling',
          'Account activity log',
        ],
      },
      {
        tab: 'governance',
        title: 'Governance & Roles',
        role: 'Security & Org Admins',
        highlights: [
          '7-tier RBAC permission matrix',
          'Immutable SHA-256 audit log',
          'Full CSV audit export',
        ],
      },
    ];

    return (
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-14 space-y-10">
        <div className="max-w-3xl">
          <span className="text-xs uppercase tracking-widest text-primary font-bold">
            Eight Integrated Micro-Engines
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-on-surface tracking-tight mt-2">
            DeX Sales Module Suite
          </h1>
          <p className="text-base text-secondary mt-3">
            Select any module to inspect or operate it directly in the interactive workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {modules.map((m) => (
            <div
              key={m.tab}
              className="p-6 bg-surface-container-lowest rounded-xl border border-slate-border shadow-sm flex flex-col justify-between"
            >
              <div>
                <p className="text-[11px] font-semibold text-primary uppercase">{m.role}</p>
                <h2 className="font-display text-lg font-bold text-on-surface mt-1">{m.title}</h2>
                <ul className="mt-4 space-y-2 text-xs text-secondary">
                  {m.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      <span className="material-symbols-outlined text-[15px] text-emerald-700 shrink-0">
                        check
                      </span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => onOpenWorkspaceTab(m.tab)}
                className="mt-6 w-full py-2 px-3 rounded-lg bg-surface-container-low hover:bg-primary hover:text-white text-primary text-xs font-semibold transition-colors cursor-pointer"
              >
                Open {m.title}
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (view === 'pricing') {
    const plans = [
      {
        name: 'Growth Ops',
        audience: 'For early-stage B2B teams',
        monthly: 89,
        annual: 72,
        limits: ['Up to 25 seats', '5,000 leads / org', 'Standard CPQ & PDF', '3 RBAC role tiers'],
        featured: false,
      },
      {
        name: 'Enterprise Core',
        audience: 'For scaling commercial operations',
        monthly: 149,
        annual: 119,
        limits: [
          'Up to 250 seats',
          'Unlimited leads & quotes',
          '7-tier RBAC + discount gates',
          'ERP webhooks & Earned Rev',
        ],
        featured: true,
      },
      {
        name: 'Global Sovereign',
        audience: 'For multi-entity conglomerates',
        monthly: 249,
        annual: 199,
        limits: [
          'Unlimited global seats',
          '50,000-row bulk export',
          'Dedicated VPC & SOC 2 logs',
          'Dedicated SLG architect',
        ],
        featured: false,
      },
    ];

    return (
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-14 space-y-10">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs uppercase tracking-widest text-primary font-bold">
            Enterprise Licensing
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-on-surface tracking-tight mt-2">
            Transparent Lead-to-Cash Pricing
          </h1>
          <p className="text-sm text-secondary mt-3">
            Per active commercial seat. Every tier includes immutable audit trails and zero lock-in.
          </p>

          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-surface-container mt-6">
            <button
              type="button"
              onClick={() => setAnnualBilling(true)}
              className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                annualBilling ? 'bg-white text-on-surface shadow-sm' : 'text-secondary'
              }`}
            >
              Annual Billing (Save 20%)
            </button>
            <button
              type="button"
              onClick={() => setAnnualBilling(false)}
              className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                !annualBilling ? 'bg-white text-on-surface shadow-sm' : 'text-secondary'
              }`}
            >
              Monthly Billing
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`p-7 rounded-2xl border flex flex-col justify-between ${
                plan.featured
                  ? 'bg-navy-canvas text-white border-primary shadow-xl'
                  : 'bg-surface-container-lowest text-on-surface border-slate-border shadow-sm'
              }`}
            >
              <div>
                <p
                  className={`text-xs font-semibold ${
                    plan.featured ? 'text-electric-blue' : 'text-primary'
                  }`}
                >
                  {plan.audience}
                </p>
                <h2 className="font-display text-2xl font-bold mt-1">{plan.name}</h2>
                <div className="mt-5 flex items-baseline gap-1 tabular-nums">
                  <span className="font-display text-4xl font-extrabold">
                    ${annualBilling ? plan.annual : plan.monthly}
                  </span>
                  <span
                    className={`text-xs ${
                      plan.featured ? 'text-outline-variant' : 'text-secondary'
                    }`}
                  >
                    / seat / month
                  </span>
                </div>
                <ul className="mt-6 space-y-2.5 text-xs">
                  {plan.limits.map((lim) => (
                    <li key={lim} className="flex items-center gap-2">
                      <span
                        className={`material-symbols-outlined text-[16px] ${
                          plan.featured ? 'text-amber-accent' : 'text-primary'
                        }`}
                      >
                        check_circle
                      </span>
                      <span>{lim}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={plan.featured ? () => onOpenWorkspaceTab('leads') : onOpenDemo}
                className={`mt-8 w-full py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  plan.featured
                    ? 'bg-primary-container hover:bg-royal-blue-dark text-white'
                    : 'bg-surface-container-low hover:bg-surface-container text-on-surface'
                }`}
              >
                {plan.featured ? 'Start Interactive Trial' : 'Schedule Sizing Call'}
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (view === 'docs') {
    return (
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-14 space-y-8">
        <div>
          <span className="text-xs uppercase tracking-widest text-primary font-bold">
            Technical Specifications
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-on-surface tracking-tight mt-2">
            DeX Sales Developer &amp; Compliance Docs
          </h1>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-slate-border pb-4">
          {[
            { id: 'api', label: 'REST API Reference' },
            { id: 'webhooks', label: 'Order Webhooks' },
            { id: 'csv', label: 'CSV Import Schema' },
            { id: 'compliance', label: 'SOC 2 & WCAG 2.1 AA' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setDocSection(tab.id as typeof docSection)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                docSection === tab.id
                  ? 'bg-primary text-white'
                  : 'bg-surface-container-low text-secondary hover:text-on-surface'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="bg-surface-container-lowest p-6 sm:p-8 rounded-2xl border border-slate-border space-y-4">
          {docSection === 'api' && (
            <>
              <h2 className="font-display text-xl font-bold">Lead-to-Cash State Endpoints</h2>
              <p className="text-sm text-secondary">
                All endpoints validate JWT organization claims and append an immutable SHA-256
                checksum entry to the audit ledger.
              </p>
              <pre className="p-4 rounded-xl bg-navy-canvas text-electric-blue font-mono text-xs overflow-x-auto">
{`POST /api/v1/leads/qualify
{
  "leadId": "LD-2026-101",
  "bant": { "budget": true, "authority": true, "need": true, "timing": true }
}

POST /api/v1/quotes/QT-2026-309/convert-order
{
  "poNumber": "PO-ACRO-99812-B",
  "enforcePriceLock": true
}`}
              </pre>
            </>
          )}
          {docSection === 'webhooks' && (
            <>
              <h2 className="font-display text-xl font-bold">Provisioning Webhook Payload</h2>
              <p className="text-sm text-secondary">
                Dispatched immediately upon Sales Order orchestration to trigger downstream ERP or
                tenant cluster licensing.
              </p>
              <pre className="p-4 rounded-xl bg-navy-canvas text-emerald-300 font-mono text-xs overflow-x-auto">
{`{
  "event": "order.orchestrated",
  "orderId": "SO-2026-0044",
  "quoteChecksum": "sha256:8f4c92a1e7b044f9",
  "poNumber": "PO-ACRO-99812-B",
  "totalUsd": 240000
}`}
              </pre>
            </>
          )}
          {docSection === 'csv' && (
            <>
              <h2 className="font-display text-xl font-bold">2,000-Row Instant CSV Validation</h2>
              <p className="text-sm text-secondary">
                Required columns for bulk lead ingestion with automatic domain deduplication:
              </p>
              <div className="font-mono text-xs bg-surface-container p-4 rounded-lg text-on-surface">
                company_name, primary_domain, contact_email, contact_title, estimated_arr_usd,
                owner_email
              </div>
            </>
          )}
          {docSection === 'compliance' && (
            <>
              <h2 className="font-display text-xl font-bold">
                Security, Accessibility &amp; Segregation of Duties
              </h2>
              <ul className="space-y-2 text-sm text-secondary">
                <li>SOC 2 Type II segregation across BD, Sales Manager, and Finance Controller roles.</li>
                <li>TLS 1.3 in-transit and AES-256 at-rest encryption across tenant silos.</li>
                <li>WCAG 2.1 AA contrast ratios and full keyboard focus-visible navigation.</li>
              </ul>
            </>
          )}
        </div>
      </div>
    );
  }

  // Company view
  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-14 space-y-12">
      <div className="max-w-3xl">
        <span className="text-xs uppercase tracking-widest text-primary font-bold">
          Colakin Inc. · Trust &amp; Leadership
        </span>
        <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-on-surface tracking-tight mt-2">
          Deterministic Revenue Engineering
        </h1>
        <p className="text-base text-secondary mt-4 leading-relaxed">
          Colakin builds mission-critical enterprise software where commercial intent, pricing
          governance, and cash recognition operate inside one auditable state machine.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {LEADERSHIP_TEAM.map((leader) => (
          <div
            key={leader.name}
            className="bg-surface-container-lowest p-6 rounded-2xl border border-slate-border shadow-sm flex flex-col items-center text-center"
          >
            <div className="w-20 h-20 rounded-full overflow-hidden mb-4 border-2 border-primary-fixed bg-primary-fixed flex items-center justify-center">
              <img
                src={leader.avatarUrl}
                alt={leader.alt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <h2 className="text-base font-bold text-on-surface font-display">{leader.name}</h2>
            <p className="text-xs font-semibold text-primary mt-1">{leader.role}</p>
            <p className="text-xs text-secondary mt-3 leading-relaxed">{leader.bio}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
