import React, { useState } from 'react';
import { LEADERSHIP_TEAM } from '../data/initialData';
import {
  AppView,
  Invoice,
  Lead,
  Opportunity,
  Quote,
  RevenueEntry,
  SalesOrder,
  WorkspaceTab,
} from '../types/dex';
import { HeroPipelineCard } from './HeroPipelineCard';

interface LandingPageProps {
  lead: Lead;
  opportunity: Opportunity;
  quote: Quote;
  order: SalesOrder;
  invoice: Invoice;
  revenueEntries: RevenueEntry[];
  onPreviewPdf: (quote: Quote) => void;
  onOpenWorkspaceTab: (tab: WorkspaceTab) => void;
  onOpenDemo: () => void;
  onNavigate: (view: AppView) => void;
}

const MODULE_CARDS: {
  tab: WorkspaceTab;
  icon: string;
  title: string;
  desc: string;
  cta: string;
}[] = [
  {
    tab: 'leads',
    icon: 'filter_alt',
    title: 'DeX Lead Hub',
    desc: '8-stage automated workflow, collision & anti-duplicate prevention, and primary contact binding.',
    cta: 'Explore Hub',
  },
  {
    tab: 'opportunities',
    icon: 'monitoring',
    title: 'DeX Opps Engine',
    desc: 'Weighted revenue forecasting with auto-trigger from Discovery to Proposal upon quote dispatch.',
    cta: 'Explore Opps',
  },
  {
    tab: 'quotes',
    icon: 'receipt_long',
    title: 'Commercial Quoting',
    desc: '100-line CPQ capability, multi-tier discount approval gates, and client-ready dynamic PDF export.',
    cta: 'Explore Quotes',
  },
  {
    tab: 'orders',
    icon: 'inventory_2',
    title: 'Orders & Fulfilment',
    desc: 'Zero-loss sync from accepted quotes, customer PO binding, and ERP fulfillment webhooks.',
    cta: 'Explore Orders',
  },
  {
    tab: 'invoices',
    icon: 'payments',
    title: 'Billing & Invoices',
    desc: 'Sequential year numbering, dispute isolation, credit note controls, and zero overpayment guards.',
    cta: 'Explore Billing',
  },
  {
    tab: 'revenue',
    icon: 'account_balance',
    title: 'Earned Revenue',
    desc: 'Payment date settlement ledger, collection rate analytics, and accurate revenue accounting.',
    cta: 'Explore Revenue',
  },
  {
    tab: 'calendar',
    icon: 'calendar_month',
    title: 'Calendar & Timeline',
    desc: 'Activity timeline tracking, conflict checking, meeting reminders, and stage deadline triggers.',
    cta: 'Explore Calendar',
  },
  {
    tab: 'governance',
    icon: 'admin_panel_settings',
    title: 'Governance & Roles',
    desc: '7 granular security tiers (Viewer to Super Admin), organization siloing, and immutable audit logs.',
    cta: 'Explore Security',
  },
];

const BLUEPRINT_STEPS: {
  num: string;
  step: string;
  title: string;
  desc: string;
  footer: string;
  highlight?: 'emerald' | 'primary' | 'amber';
}[] = [
  {
    num: '01',
    step: 'Step 01',
    title: 'Capture & Qualify',
    desc: 'Automated lead deduplication, contact linkage, and BANT qualification gating.',
    footer: 'BANT Pass 4/4',
    highlight: 'emerald',
  },
  {
    num: '02',
    step: 'Step 02',
    title: 'Opportunity Scoring',
    desc: 'Weighted forecast math based on stage progression (20% to 100%).',
    footer: 'Weighted EV',
    highlight: 'primary',
  },
  {
    num: '03',
    step: 'Step 03',
    title: 'Precision Quoting',
    desc: 'Active price books, discount rules, and dynamic branded PDF generation.',
    footer: 'PDF Snapshot',
    highlight: 'primary',
  },
  {
    num: '04',
    step: 'Step 04',
    title: 'Order Orchestration',
    desc: 'One-click accepted quote to sales order with PO tracking integration.',
    footer: 'Auto-Binding',
    highlight: 'emerald',
  },
  {
    num: '05',
    step: 'Step 05',
    title: 'Invoicing Engine',
    desc: 'Sequential numbering, dispute control, and zero-overpayment lock.',
    footer: 'Strict Ledger',
    highlight: 'primary',
  },
  {
    num: '06',
    step: 'Step 06',
    title: 'Earned Revenue',
    desc: 'Exact settlement date realization, DSO tracking, and executive analytics.',
    footer: 'Realized Cash',
    highlight: 'amber',
  },
];

const SCORING_SIGNALS = [
  {
    id: 'reply',
    label: 'Positive Decision-Maker Response',
    pts: 20,
    ptsText: '+20 pts',
    color: 'emerald',
  },
  {
    id: 'quote',
    label: 'Quote Opened > 3 Times in 24 Hours',
    pts: 15,
    ptsText: '+15 pts',
    color: 'blue',
  },
  {
    id: 'meeting',
    label: 'Recent Meeting Attended / Recorded',
    pts: 10,
    ptsText: '+10 pts',
    color: 'amber',
  },
  {
    id: 'silent',
    label: 'Silent / Unresponsive for > 30 Days',
    pts: -15,
    ptsText: '-15 pts',
    color: 'red',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  lead,
  opportunity,
  quote,
  order,
  invoice,
  revenueEntries,
  onPreviewPdf,
  onOpenWorkspaceTab,
  onOpenDemo,
  onNavigate,
}) => {
  const [activeSignals, setActiveSignals] = useState<string[]>(['reply', 'quote', 'meeting']);
  const [failedAvatars, setFailedAvatars] = useState<Record<string, boolean>>({});

  const toggleSignal = (id: string) => {
    setActiveSignals((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const simulatedScore = Math.max(
    10,
    Math.min(
      100,
      50 +
        SCORING_SIGNALS.reduce(
          (sum, sig) => (activeSignals.includes(sig.id) ? sum + sig.pts : sum),
          0,
        ),
    ),
  );
  const simulatedTier =
    simulatedScore >= 80 ? 'HOT Priority Routing' : simulatedScore >= 55 ? 'WARM Follow-up' : 'COLD Nurture';

  return (
    <div className="flex flex-col w-full">
      {/* HERO SECTION */}
      <section className="relative w-full overflow-hidden bg-gradient-to-b from-surface via-surface-container-low/40 to-surface pt-14 pb-24">
        <div className="absolute inset-0 bg-[radial-gradient(#2563eb_1px,transparent_1px)] [background-size:32px_32px] opacity-[0.035] pointer-events-none" />
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[720px] h-[360px] bg-primary/10 rounded-full blur-[140px] pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 md:px-8 flex flex-col items-center text-center">
          {/* Eyebrow */}
          <p className="text-xs font-semibold text-secondary mb-5 tracking-wide">
            Colakin Presents <span className="mx-2 text-outline-variant">·</span>{' '}
            <span className="text-primary font-bold">DeX Sales Enterprise Platform 1.0</span>
          </p>

          {/* Main Headline */}
          <h1
            className="font-display text-4xl sm:text-5xl lg:text-[62px] lg:leading-[70px] font-extrabold text-on-surface tracking-tight max-w-5xl"
            style={{ textWrap: 'balance' }}
          >
            DeX — The{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-deep-cobalt to-amber-accent">
              Intelligent Lead-to-Cash Core
            </span>{' '}
            for Modern Enterprise.
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-lg text-secondary max-w-3xl mt-5 leading-relaxed">
            Define business intent, move prospects through verified multi-stage pipelines, automate
            branded quotes, orders, and track earned revenue with role-governed precision.
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-4 mt-8">
            <button
              type="button"
              onClick={() => onOpenWorkspaceTab('leads')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-on-primary bg-primary-container hover:bg-royal-blue-dark px-7 py-3.5 rounded-lg shadow-[0_8px_24px_rgba(37,99,235,0.28)] hover:shadow-[0_12px_28px_rgba(37,99,235,0.35)] transition-all transform hover:-translate-y-0.5 cursor-pointer"
            >
              <span>Get Started for Free</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
            <a
              href="#pipeline-blueprint"
              className="inline-flex items-center gap-2 text-sm font-semibold text-on-surface bg-surface-container-lowest hover:bg-surface-container border border-slate-border px-6 py-3.5 rounded-lg shadow-sm hover:shadow transition-all"
            >
              <span className="material-symbols-outlined text-primary text-[20px]">
                play_circle
              </span>
              <span>Explore Live Interactive Demo</span>
            </a>
          </div>

          {/* Capability Strip */}
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 mt-9 text-xs font-medium text-secondary">
            <span>8-Stage Qualification</span>
            <span aria-hidden="true" className="text-outline-variant">
              ·
            </span>
            <span>RBAC &amp; Audit Trail</span>
            <span aria-hidden="true" className="text-outline-variant">
              ·
            </span>
            <span>Branded PDF Engine</span>
            <span aria-hidden="true" className="text-outline-variant">
              ·
            </span>
            <span>Real-Time Earned Revenue</span>
            <span aria-hidden="true" className="text-outline-variant">
              ·
            </span>
            <span>Hot/Warm/Cold Scoring</span>
          </div>

          {/* Interactive Lead-to-Cash Hero Workspace Preview */}
          <HeroPipelineCard
            lead={lead}
            opportunity={opportunity}
            quote={quote}
            order={order}
            invoice={invoice}
            revenueEntries={revenueEntries}
            onPreviewPdf={onPreviewPdf}
            onOpenWorkspaceTab={onOpenWorkspaceTab}
          />
        </div>
      </section>

      {/* METRIC IMPACT BAR */}
      <section className="w-full bg-surface-container-lowest border-y border-slate-border py-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 tabular-nums">
            <div className="space-y-1 text-center sm:text-left">
              <div className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-on-surface tracking-tight">
                100%
              </div>
              <p className="text-sm font-semibold text-primary">Audit &amp; State Traceability</p>
              <p className="text-xs text-secondary">
                Every transition logged with user timestamp and snapshot checksum.
              </p>
            </div>
            <div className="space-y-1 text-center sm:text-left">
              <div className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-on-surface tracking-tight">
                &lt; 48h
              </div>
              <p className="text-sm font-semibold text-primary">Quote-to-Order Turnaround</p>
              <p className="text-xs text-secondary">
                Eliminates contract drift and manual pricing approval bottlenecks.
              </p>
            </div>
            <div className="space-y-1 text-center sm:text-left">
              <div className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-on-surface tracking-tight">
                10x
              </div>
              <p className="text-sm font-semibold text-primary">Pipeline Velocity</p>
              <p className="text-xs text-secondary">
                Instant lead scoring and automated opportunity stage movement.
              </p>
            </div>
            <div className="space-y-1 text-center sm:text-left">
              <div className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-on-surface tracking-tight">
                20+
              </div>
              <p className="text-sm font-semibold text-primary">Enterprise Custom Fields</p>
              <p className="text-xs text-secondary">
                Configurable schemas tailored to multi-tiered sales org structures.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CUSTOMER & TRUST LOGOS RIBBON */}
      <section className="w-full py-12 bg-surface">
        <div className="max-w-7xl mx-auto px-4 md:px-8 text-center">
          <p className="text-xs uppercase tracking-widest text-secondary font-bold mb-8">
            Trusted by High-Velocity B2B Enterprises &amp; Global Leaders
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-14 opacity-80 hover:opacity-100 transition-opacity duration-300">
            <span className="font-display text-xl tracking-tighter text-on-surface font-extrabold">
              AMPERSAND<span className="text-primary font-normal">.GLOBAL</span>
            </span>
            <span className="font-display text-xl tracking-tight text-on-surface font-bold">
              E L E M E N T
            </span>
            <span className="font-display text-xl tracking-wider text-on-surface font-black italic">
              DESKPAD
            </span>
            <span className="font-display text-xl tracking-tight font-bold text-deep-cobalt">
              INDUSTRIAL EXPRESS
            </span>
            <span className="font-display text-xl tracking-tight text-on-surface font-medium">
              TechWorks<span className="text-primary font-bold">AI</span>
            </span>
            <span className="font-display text-xl tracking-tighter text-on-surface font-semibold">
              APEX PARTNERS
            </span>
          </div>
        </div>
      </section>

      {/* EXPLORE THE DEX SALES MODULE FAMILY (8-Card Grid) */}
      <section className="w-full py-20 bg-surface-container-low/60 relative">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs uppercase tracking-widest text-primary font-bold">
              Modular Cohesion
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-on-surface tracking-tight mt-2">
              Explore the{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-amber-accent">
                DeX Sales Module Family
              </span>
            </h2>
            <p className="text-base text-secondary mt-3">
              Eight tightly-governed micro-engines powering a seamless commercial lifecycle with
              absolute regulatory and price precision.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {MODULE_CARDS.map((mod) => (
              <button
                key={mod.tab}
                type="button"
                onClick={() => onOpenWorkspaceTab(mod.tab)}
                className="text-left bg-surface-container-lowest p-6 rounded-xl border border-slate-border hover:border-primary/60 shadow-sm hover:shadow-md transition-all group flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className="w-10 h-10 rounded-lg bg-primary-fixed flex items-center justify-center mb-4 group-hover:bg-primary transition-colors">
                    <span className="material-symbols-outlined text-primary group-hover:text-on-primary transition-colors">
                      {mod.icon}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-on-surface font-display">{mod.title}</h3>
                  <p className="text-xs text-secondary mt-2 leading-relaxed">{mod.desc}</p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-border flex items-center justify-between text-xs text-primary font-semibold">
                  <span>{mod.cta}</span>
                  <span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform">
                    arrow_forward
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* HOW DEX SALES WORKS: CONNECTED NODE PROCESS LINE */}
      <section className="w-full py-24 bg-surface relative overflow-hidden" id="pipeline-blueprint">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs uppercase tracking-widest text-primary font-bold">
              Execution Blueprint
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-on-surface tracking-tight mt-2">
              From Business Intent to Earned Revenue.{' '}
              <span className="text-primary">Engineered by DeX.</span>
            </h2>
            <p className="text-base text-secondary mt-3">
              A continuous, audit-backed process line where data moves automatically without manual
              spreadsheet reconciliation.
            </p>
          </div>

          <div className="relative">
            <div className="hidden lg:block absolute top-10 left-10 right-10 h-0.5 bg-slate-border z-0" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 relative z-10">
              {BLUEPRINT_STEPS.map((s) => (
                <div
                  key={s.num}
                  className="bg-surface-container-lowest p-5 rounded-xl border border-slate-border shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div
                      className={`w-9 h-9 rounded-full font-bold flex items-center justify-center text-xs mb-3 shadow-md tabular-nums ${
                        s.num === '06'
                          ? 'bg-amber-accent text-on-surface font-extrabold'
                          : s.num === '02' || s.num === '04'
                            ? 'bg-primary-container text-on-primary'
                            : 'bg-primary text-on-primary'
                      }`}
                    >
                      {s.num}
                    </div>
                    <span className="text-[10px] text-primary uppercase font-bold">{s.step}</span>
                    <h4 className="text-sm font-bold text-on-surface mt-1 font-display">
                      {s.title}
                    </h4>
                    <p className="text-xs text-secondary mt-2 leading-relaxed">{s.desc}</p>
                  </div>
                  <div
                    className={`mt-4 pt-3 border-t border-slate-border text-[11px] font-mono font-semibold ${
                      s.highlight === 'emerald'
                        ? 'text-emerald-700'
                        : s.highlight === 'amber'
                          ? 'text-amber-700'
                          : 'text-primary'
                    }`}
                  >
                    {s.footer}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* DEEP BLUE IMMERSIVE SECTION */}
      <section className="w-full py-24 bg-navy-canvas text-on-primary relative overflow-hidden">
        <div className="absolute -top-40 right-10 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-[400px] h-[400px] bg-deep-cobalt/30 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 md:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs uppercase tracking-widest text-electric-blue font-bold">
              Autonomous Control Plane
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-white tracking-tight mt-3">
              One Autonomous Workflow from{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-electric-blue via-primary-fixed to-amber-accent">
                Intent to Cash Operations
              </span>
            </h2>
            <p className="text-base text-outline-variant mt-4">
              Eliminate siloed teams. Automated rules assess engagement telemetry while granular
              role permissions protect enterprise data security.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Interactive Lead Scoring Engine */}
            <div className="lg:col-span-6 bg-white/[0.04] backdrop-blur-xl border border-white/10 p-6 sm:p-8 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs uppercase tracking-wider text-amber-accent font-bold">
                    Intelligence Rulebook
                  </span>
                  <span className="font-mono text-xs text-electric-blue tabular-nums">
                    Score: {simulatedScore} / 100
                  </span>
                </div>
                <h3 className="text-xl font-bold text-white font-display">
                  Dynamic Hot / Warm / Cold Lead Scoring
                </h3>
                <p className="text-xs text-outline-variant mt-2 mb-6">
                  Toggle engagement signals below to simulate how DeX recalculates priority in real
                  time.
                </p>

                <div className="space-y-3">
                  {SCORING_SIGNALS.map((sig) => {
                    const enabled = activeSignals.includes(sig.id);
                    return (
                      <button
                        key={sig.id}
                        type="button"
                        onClick={() => toggleSignal(sig.id)}
                        className={`w-full flex items-center justify-between p-3.5 rounded-lg border transition-colors cursor-pointer text-left ${
                          enabled
                            ? 'bg-white/10 border-white/20'
                            : 'bg-white/[0.02] border-white/5 opacity-60'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`text-xs font-mono font-bold ${
                              enabled ? 'text-electric-blue' : 'text-outline-variant'
                            }`}
                          >
                            {enabled ? '[ON]' : '[OFF]'}
                          </span>
                          <span className="text-sm font-medium text-white">{sig.label}</span>
                        </div>
                        <span
                          className={`font-mono text-xs font-bold px-2 py-1 rounded tabular-nums ${
                            sig.color === 'emerald'
                              ? 'text-emerald-300 bg-emerald-950/60'
                              : sig.color === 'blue'
                                ? 'text-electric-blue bg-blue-950/60'
                                : sig.color === 'amber'
                                  ? 'text-amber-300 bg-amber-950/60'
                                  : 'text-red-300 bg-red-950/60'
                          }`}
                        >
                          {sig.ptsText}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-outline-variant">
                <span>
                  Computed State:{' '}
                  <span
                    className={`font-semibold ${
                      simulatedScore >= 80
                        ? 'text-emerald-400'
                        : simulatedScore >= 55
                          ? 'text-amber-300'
                          : 'text-red-300'
                    }`}
                  >
                    {simulatedTier}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => onOpenWorkspaceTab('leads')}
                  className="font-mono text-[11px] text-electric-blue hover:text-white cursor-pointer"
                >
                  Test in Lead Hub →
                </button>
              </div>
            </div>

            {/* Permission Matrix Preview */}
            <div className="lg:col-span-6 bg-white/[0.04] backdrop-blur-xl border border-white/10 p-6 sm:p-8 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs uppercase tracking-wider text-electric-blue font-bold">
                    Enterprise Governance
                  </span>
                  <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-primary/20 text-electric-blue">
                    7 Roles Protected
                  </span>
                </div>
                <h3 className="text-xl font-bold text-white font-display">
                  Role-Based Access Control (RBAC)
                </h3>
                <p className="text-xs text-outline-variant mt-2 mb-6">
                  Strict operational segregation prevents unauthorized discounting or data tampering.
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-outline-variant pb-2">
                        <th className="pb-2">Permission Scope</th>
                        <th className="pb-2 text-center">BD User</th>
                        <th className="pb-2 text-center">Sales Mgr</th>
                        <th className="pb-2 text-center">Super Admin</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-white">
                      <tr>
                        <td className="py-2.5 font-medium">Create Leads &amp; Contacts</td>
                        <td className="text-center text-emerald-400 font-bold">Yes</td>
                        <td className="text-center text-emerald-400 font-bold">Yes</td>
                        <td className="text-center text-emerald-400 font-bold">Yes</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 font-medium">Apply &gt; 15% Price Discount</td>
                        <td className="text-center text-red-400 font-bold">Blocked</td>
                        <td className="text-center text-emerald-400 font-bold">Yes</td>
                        <td className="text-center text-emerald-400 font-bold">Yes</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 font-medium">Convert Quote to Sales Order</td>
                        <td className="text-center text-amber-300 font-bold">Req Approval</td>
                        <td className="text-center text-emerald-400 font-bold">Yes</td>
                        <td className="text-center text-emerald-400 font-bold">Yes</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 font-medium">Void / Adjust Settled Invoice</td>
                        <td className="text-center text-red-400 font-bold">Blocked</td>
                        <td className="text-center text-red-400 font-bold">Blocked</td>
                        <td className="text-center text-emerald-400 font-bold">Yes</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 font-medium">Export Full CSV Audit Trail</td>
                        <td className="text-center text-red-400 font-bold">Blocked</td>
                        <td className="text-center text-amber-300 font-bold">Team Only</td>
                        <td className="text-center text-emerald-400 font-bold">Org-Wide</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-outline-variant">
                <span>Compliant with SOC 2 Type II segregation of duties</span>
                <button
                  type="button"
                  onClick={() => onOpenWorkspaceTab('governance')}
                  className="text-electric-blue hover:text-white font-semibold cursor-pointer"
                >
                  Open Live RBAC Console →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BUILT FOR GOVERNED, FULL-LIFECYCLE DELIVERY */}
      <section className="w-full py-24 bg-surface">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs uppercase tracking-widest text-primary font-bold">
              Core Capabilities
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-on-surface tracking-tight mt-2">
              Built for Governed,{' '}
              <span className="text-primary">Full-Lifecycle Delivery</span>
            </h2>
            <p className="text-base text-secondary mt-3">
              Every layer of DeX Sales is crafted to protect commercial integrity, optimize team
              execution, and scale smoothly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: 'security',
                amber: false,
                title: 'Role-Based Access Control',
                desc: 'Seven granular security tiers from Viewer to Super Admin, isolating organizational boundaries and preventing unauthorized discount approvals.',
              },
              {
                icon: 'content_copy',
                amber: true,
                title: 'Live Duplicate Protection',
                desc: 'Automatic company domain and contact collision detection during import and entry, ensuring clean records and preventing rep territory friction.',
              },
              {
                icon: 'event_busy',
                amber: false,
                title: 'Calendar Clash Prevention',
                desc: 'Direct schedule conflict checking for pitch calls, RFP syncs, and team handoffs with zero double-booking across distributed timezones.',
              },
              {
                icon: 'history_edu',
                amber: false,
                title: 'Strict Document Integrity',
                desc: 'Immutable snapshot architecture ensures that once a quote is signed, line prices, tax rates, and terms never drift unexpectedly.',
              },
              {
                icon: 'verified_user',
                amber: true,
                title: 'WCAG 2.1 AA & Encryption',
                desc: 'Fully accessible enterprise UI built to strict contrast guidelines, paired with TLS 1.3 in-transit and AES-256 rest encryption standards.',
              },
              {
                icon: 'table_view',
                amber: false,
                title: 'Rapid CSV / Excel Migration',
                desc: 'Streamlined import engine with a 2,000-row instant validation preview and high-throughput bulk export up to 50,000 transaction records.',
              },
            ].map((cap) => (
              <div
                key={cap.title}
                className="p-6 bg-surface-container-lowest rounded-xl border border-slate-border shadow-sm hover:shadow-md transition-shadow"
              >
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center mb-5 ${
                    cap.amber ? 'bg-amber-soft' : 'bg-primary-fixed'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[24px] ${
                      cap.amber ? 'text-tertiary' : 'text-primary'
                    }`}
                  >
                    {cap.icon}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-on-surface font-display">{cap.title}</h3>
                <p className="text-xs text-secondary mt-2 leading-relaxed">{cap.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LEADERSHIP & TECHNICAL GOVERNANCE */}
      <section className="w-full py-20 bg-surface-container-low/50">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs uppercase tracking-widest text-primary font-bold">
              Colakin Leadership
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-on-surface tracking-tight mt-2">
              Meet the <span className="text-primary">People Behind DeX</span>
            </h2>
            <p className="text-base text-secondary mt-3">
              A dedicated team of systems architects, product engineers, and commercial strategists
              behind the platform.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {LEADERSHIP_TEAM.map((leader) => (
              <div
                key={leader.name}
                className="bg-surface-container-lowest p-6 rounded-2xl border border-slate-border shadow-sm flex flex-col items-center text-center"
              >
                <div className="w-20 h-20 rounded-full overflow-hidden mb-4 border-2 border-primary-fixed shadow-sm bg-primary-fixed flex items-center justify-center">
                  {failedAvatars[leader.name] ? (
                    <span className="font-display text-lg font-extrabold text-primary">
                      {leader.initials}
                    </span>
                  ) : (
                    <img
                      src={leader.avatarUrl}
                      alt={leader.alt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedAvatars((prev) => ({ ...prev, [leader.name]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <h3 className="text-base font-bold text-on-surface font-display">{leader.name}</h3>
                <p className="text-xs font-semibold text-primary mt-1">{leader.role}</p>
                <p className="text-xs text-secondary mt-3 leading-relaxed">{leader.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CALL TO ACTION BANNER */}
      <section className="w-full py-20 bg-primary-container text-on-primary relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-deep-cobalt via-primary-container to-royal-blue-dark" />
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-electric-blue/15 rounded-full blur-[100px] pointer-events-none" />
        <div className="relative max-w-5xl mx-auto px-4 md:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-on-primary border border-white/20 mb-6">
            <span className="material-symbols-outlined text-[16px] text-amber-accent">bolt</span>
            <span className="text-xs uppercase tracking-wider font-semibold">
              Transform Commercial Velocity
            </span>
          </div>
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
            Modernize Your Enterprise Lead-to-Cash{' '}
            <br className="hidden sm:inline" />
            Operations with DeX Sales.
          </h2>
          <p className="text-base sm:text-lg text-on-primary-container max-w-2xl mx-auto mt-4">
            Replace disconnected spreadsheets and rigid CRM baggage with a single, role-governed
            execution engine.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 mt-8">
            <button
              type="button"
              onClick={onOpenDemo}
              className="inline-flex items-center gap-2 text-sm text-primary bg-white hover:bg-slate-bg px-8 py-3.5 rounded-lg shadow-lg transition-transform hover:-translate-y-0.5 font-bold cursor-pointer"
            >
              <span>Schedule an Executive Demo</span>
              <span className="material-symbols-outlined text-[18px]">calendar_today</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigate('docs');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 text-sm text-white bg-white/10 hover:bg-white/20 border border-white/25 px-7 py-3.5 rounded-lg transition-colors font-semibold cursor-pointer"
            >
              <span>Read Technical Specifications</span>
              <span className="material-symbols-outlined text-[18px]">description</span>
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-6 mt-10 text-xs text-on-primary-container">
            <span className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-amber-accent">
                check_circle
              </span>
              No Long-Term Lock-in
            </span>
            <span className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-amber-accent">
                check_circle
              </span>
              Dedicated Implementation Architect
            </span>
            <span className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-amber-accent">
                check_circle
              </span>
              SOC 2 Type II Certified
            </span>
          </div>
        </div>
      </section>
    </div>
  );
};
