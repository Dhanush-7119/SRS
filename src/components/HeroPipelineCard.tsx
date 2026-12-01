import React, { useState } from 'react';
import { Invoice, Lead, Opportunity, Quote, RevenueEntry, SalesOrder, WorkspaceTab } from '../types/dex';
import { calcQuoteTotal } from './Modals';

interface HeroPipelineCardProps {
  lead: Lead;
  opportunity: Opportunity;
  quote: Quote;
  order: SalesOrder;
  invoice: Invoice;
  revenueEntries: RevenueEntry[];
  onPreviewPdf: (quote: Quote) => void;
  onOpenWorkspaceTab: (tab: WorkspaceTab) => void;
}

type HeroStageId =
  | 'stage-lead'
  | 'stage-opp'
  | 'stage-quote'
  | 'stage-order'
  | 'stage-invoice'
  | 'stage-revenue';

const STAGES: { id: HeroStageId; label: string; tab: WorkspaceTab }[] = [
  { id: 'stage-lead', label: '1. Lead', tab: 'leads' },
  { id: 'stage-opp', label: '2. Opportunity', tab: 'opportunities' },
  { id: 'stage-quote', label: '3. Quote & PDF', tab: 'quotes' },
  { id: 'stage-order', label: '4. Order', tab: 'orders' },
  { id: 'stage-invoice', label: '5. Invoicing', tab: 'invoices' },
  { id: 'stage-revenue', label: '6. Earned Rev', tab: 'revenue' },
];

export const HeroPipelineCard: React.FC<HeroPipelineCardProps> = ({
  lead,
  opportunity,
  quote,
  order,
  invoice,
  revenueEntries,
  onPreviewPdf,
  onOpenWorkspaceTab,
}) => {
  const [activeStage, setActiveStage] = useState<HeroStageId>('stage-lead');
  const quoteTotal = calcQuoteTotal(quote);
  const weightedEv = Math.round((opportunity.grossValue * opportunity.probability) / 100);
  const invoiceBalance = Math.max(0, invoice.totalAmount - invoice.collectedAmount);
  const totalRealized = revenueEntries.reduce((acc, r) => acc + r.amount, 0);
  const currentStageMeta = STAGES.find((s) => s.id === activeStage) ?? STAGES[0];

  return (
    <div className="w-full max-w-6xl mt-12 bg-surface-container-lowest rounded-2xl shadow-[0_20px_60px_-15px_rgba(15,23,42,0.12)] border border-slate-border overflow-hidden text-left">
      {/* Window Controls & Interactive 6-Stage Tabs */}
      <div className="bg-surface-container-low px-4 sm:px-6 py-3 border-b border-slate-border flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[12px] text-secondary font-medium">
            dex-engine://lead-to-cash/workspace/1.0
          </span>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto py-0.5" role="tablist">
          {STAGES.map((stage) => {
            const active = activeStage === stage.id;
            return (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveStage(stage.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'text-secondary hover:text-on-surface hover:bg-white/60'
                }`}
              >
                {stage.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Stage Panels Container */}
      <div className="p-5 sm:p-8 bg-surface-container-lowest">
        {/* Stage 1: Lead */}
        {activeStage === 'stage-lead' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 bg-surface-container-low p-5 rounded-xl border border-slate-border/60">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] uppercase tracking-wider text-primary font-bold">
                  Stage 1 · Active Qualification
                </span>
                <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-100 text-emerald-800 tabular-nums">
                  Score {lead.score} / {lead.temperature}
                </span>
              </div>
              <h3 className="text-xl font-bold text-on-surface mt-2 font-display">
                {lead.company}
              </h3>
              <p className="text-xs text-secondary mt-1 leading-relaxed">{lead.summary}</p>
              <div className="mt-4 pt-4 border-t border-slate-border space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-secondary">Owner:</span>
                  <span className="font-medium text-on-surface">{lead.owner}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-secondary">Last Signal:</span>
                  <span className="font-medium text-emerald-700">{lead.lastSignal}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-secondary">Verification:</span>
                  <span className="font-medium text-primary">
                    {lead.verifiedDomain ? 'Domain & VAT Verified' : 'Pending Verification'}
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-base text-on-surface font-semibold font-display">
                  BANT Criteria Validation
                </h4>
                <span className="font-mono text-xs text-primary font-semibold tabular-nums">
                  Gate Status: QUALIFIED (
                  {Object.values(lead.bant).filter(Boolean).length}/4 Pass)
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 bg-surface-container rounded-lg border border-primary/20">
                  <p className="text-[10px] text-secondary uppercase font-semibold">Budget</p>
                  <p className="text-sm font-bold text-on-surface mt-0.5 tabular-nums">
                    {lead.budgetLabel}
                  </p>
                  <p className="text-[11px] text-emerald-700 font-medium mt-1">Pre-approved</p>
                </div>
                <div className="p-3.5 bg-surface-container rounded-lg border border-primary/20">
                  <p className="text-[10px] text-secondary uppercase font-semibold">Authority</p>
                  <p className="text-sm font-bold text-on-surface mt-0.5">
                    {lead.authorityLabel}
                  </p>
                  <p className="text-[11px] text-emerald-700 font-medium mt-1">Sign-off Power</p>
                </div>
                <div className="p-3.5 bg-surface-container rounded-lg border border-primary/20">
                  <p className="text-[10px] text-secondary uppercase font-semibold">Need</p>
                  <p className="text-sm font-bold text-on-surface mt-0.5">{lead.needLabel}</p>
                  <p className="text-[11px] text-emerald-700 font-medium mt-1">Strict Mandate</p>
                </div>
                <div className="p-3.5 bg-surface-container rounded-lg border border-primary/20">
                  <p className="text-[10px] text-secondary uppercase font-semibold">Timing</p>
                  <p className="text-sm font-bold text-on-surface mt-0.5">{lead.timingLabel}</p>
                  <p className="text-[11px] text-emerald-700 font-medium mt-1">Active RFP</p>
                </div>
              </div>
              <div className="p-4 bg-surface-container-low rounded-lg flex flex-wrap items-center justify-between gap-3 text-xs border border-slate-border/60">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[18px]">
                    verified
                  </span>
                  <span className="text-on-surface font-medium">
                    Automatic Transition Ready: Lead to Opportunity Conversion
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveStage('stage-opp')}
                  className="px-3.5 py-1.5 bg-primary text-on-primary font-semibold rounded text-xs hover:bg-royal-blue-dark transition-colors inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  Advance to Stage 2
                  <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Stage 2: Opportunity */}
        {activeStage === 'stage-opp' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-4">
              <span className="text-[11px] uppercase tracking-wider text-primary font-bold">
                Stage 2 · Weighted Matrix
              </span>
              <h3 className="text-xl font-bold text-on-surface font-display">
                Opportunity #{opportunity.id}
              </h3>
              <div className="bg-surface-container-low p-4 rounded-xl space-y-3 border border-slate-border/60">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-secondary">Gross Deal Value:</span>
                  <span className="text-sm font-bold text-on-surface tabular-nums font-mono">
                    ${opportunity.grossValue.toLocaleString()}.00
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-secondary">Current Stage:</span>
                  <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-primary-fixed text-primary tabular-nums">
                    {opportunity.stage} ({opportunity.probability}%)
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-secondary">Weighted Pipeline Math:</span>
                  <span className="font-mono text-xs font-bold text-emerald-700 tabular-nums">
                    ${weightedEv.toLocaleString()}.00 EV
                  </span>
                </div>
              </div>
              <p className="text-xs text-secondary leading-relaxed">
                Automated milestone trigger: System moves stage to 70% automatically upon branded
                quote dispatch to designated enterprise signer.
              </p>
            </div>

            <div className="lg:col-span-7 bg-surface-container-low p-5 rounded-xl space-y-3 border border-slate-border/60">
              <p className="text-xs font-bold uppercase text-on-surface tracking-wider">
                Pipeline Stage Probabilities
              </p>
              <div className="space-y-3 tabular-nums">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-secondary">Discovery (20%)</span>
                    <span className="text-emerald-700 font-semibold">Complete</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-border overflow-hidden">
                    <div className="h-full bg-primary w-full" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-secondary">Proposal Presented (40%)</span>
                    <span className="text-emerald-700 font-semibold">Signed off</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-border overflow-hidden">
                    <div className="h-full bg-primary w-full" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-bold text-on-surface">Negotiation &amp; Legal (70%)</span>
                    <span className="text-primary font-semibold">Active Now</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-border overflow-hidden">
                    <div className="h-full bg-primary-container w-[70%]" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-secondary">Closed Won (100%)</span>
                    <span className="text-secondary font-mono">Pending PO</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-border overflow-hidden">
                    <div className="h-full bg-slate-border w-0" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Stage 3: Quote & PDF */}
        {activeStage === 'stage-quote' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-wider text-primary font-bold">
                  Stage 3 · Dynamic Commercial CPQ
                </span>
                <span className="font-mono text-xs text-secondary">{quote.revision}</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs tabular-nums">
                  <thead>
                    <tr className="border-b border-slate-border text-secondary font-semibold">
                      <th className="pb-2">SKU Item</th>
                      <th className="pb-2">Qty</th>
                      <th className="pb-2">Unit Price</th>
                      <th className="pb-2">Disc%</th>
                      <th className="pb-2 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-border/50 text-on-surface">
                    {quote.items.map((item) => {
                      const sub = item.qty * item.unitPrice * (1 - item.discountPct / 100);
                      return (
                        <tr key={item.id}>
                          <td className="py-2.5 font-medium">{item.name}</td>
                          <td>
                            {item.qty} {item.unitLabel}
                          </td>
                          <td className="font-mono">${item.unitPrice.toLocaleString()}</td>
                          <td className="font-mono">{item.discountPct}%</td>
                          <td className="text-right font-mono font-semibold">
                            ${sub.toLocaleString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="bg-surface-container p-3.5 rounded-lg flex justify-between items-center text-xs">
                <span className="text-secondary font-medium">Total Negotiated Contract:</span>
                <span className="text-base font-extrabold text-primary font-display tabular-nums">
                  ${quoteTotal.toLocaleString()}.00 USD
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 bg-navy-canvas text-on-primary p-5 rounded-xl shadow-lg relative overflow-hidden">
              <div className="flex items-center justify-between text-xs mb-3 text-outline-variant">
                <span className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-amber-accent text-[16px]">
                    picture_as_pdf
                  </span>
                  Branded PDF Engine
                </span>
                <span className="font-mono text-[10px] text-electric-blue">SHA-256 Verified</span>
              </div>
              <div className="p-4 bg-white/5 rounded-lg border border-white/10 space-y-2 text-xs">
                <p className="font-bold text-white">Commercial Proposal · {quote.company}</p>
                <p className="text-[11px] text-inverse-on-surface/80 leading-relaxed">
                  Deterministic immutable snapshot. Zero price-drift architectural enforcement.
                </p>
                <div className="pt-2 flex items-center justify-between text-[11px]">
                  <span className="text-emerald-400 font-semibold">Status: {quote.status}</span>
                  <button
                    type="button"
                    onClick={() => onPreviewPdf(quote)}
                    className="px-3 py-1.5 bg-primary text-white rounded text-xs font-semibold hover:bg-royal-blue-dark transition-colors cursor-pointer"
                  >
                    Preview PDF
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Stage 4: Order */}
        {activeStage === 'stage-order' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-surface-container rounded-xl border border-slate-border/60">
              <p className="text-[10px] text-secondary uppercase font-bold">1-Click Conversion</p>
              <h4 className="text-sm font-bold text-on-surface mt-1 font-mono">{order.id}</h4>
              <p className="text-xs text-secondary mt-1.5 leading-relaxed">
                Converted straight from accepted {order.quoteRevision} without manual re-entry.
              </p>
              <div className="mt-3 text-xs font-mono text-primary font-semibold">
                Status: {order.status.toUpperCase()}
              </div>
            </div>
            <div className="p-4 bg-surface-container rounded-xl border border-slate-border/60">
              <p className="text-[10px] text-secondary uppercase font-bold">
                Customer Purchase Order
              </p>
              <h4 className="text-sm font-bold text-on-surface mt-1 font-mono">{order.poNumber}</h4>
              <p className="text-xs text-secondary mt-1.5 leading-relaxed">
                Matched against quote line items. Zero discrepancy detected.
              </p>
              <div className="mt-3 text-xs font-mono text-emerald-700 font-semibold">
                PO Match: 100%
              </div>
            </div>
            <div className="p-4 bg-surface-container rounded-xl border border-slate-border/60">
              <p className="text-[10px] text-secondary uppercase font-bold">Provisioning Link</p>
              <h4 className="text-sm font-bold text-on-surface mt-1 font-display">
                Cluster Activation
              </h4>
              <p className="text-xs text-secondary mt-1.5 leading-relaxed">
                Webhook deployed to engineering cluster for automated account licensing.
              </p>
              <div className="mt-3 text-xs font-mono text-primary font-semibold tabular-nums">
                Webhooks: {order.webhooksDispatched} Dispatched
              </div>
            </div>
          </div>
        )}

        {/* Stage 5: Invoicing */}
        {activeStage === 'stage-invoice' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6 space-y-3">
              <span className="text-[11px] uppercase tracking-wider text-primary font-bold">
                Stage 5 · Invoicing &amp; Billing
              </span>
              <h3 className="text-xl font-bold text-on-surface font-mono">{invoice.id}</h3>
              <p className="text-xs text-secondary leading-relaxed">
                Sequential year-scoped numbering system. Strict zero-overpayment algorithmic
                enforcement prevents double collection errors.
              </p>
              <div className="flex flex-wrap items-center gap-3 text-xs font-mono tabular-nums">
                <span className="p-2 bg-surface-container rounded text-on-surface">
                  Invoice: ${invoice.totalAmount.toLocaleString()}.00
                </span>
                <span className="p-2 bg-emerald-50 text-emerald-800 rounded font-semibold">
                  Collected: ${invoice.collectedAmount.toLocaleString()}.00
                </span>
                <span className="p-2 bg-amber-50 text-amber-800 rounded font-semibold">
                  Balance: ${invoiceBalance.toLocaleString()}.00
                </span>
              </div>
            </div>
            <div className="lg:col-span-6 bg-surface-container-low p-4 rounded-xl space-y-2.5 text-xs border border-slate-border/60">
              <div className="flex justify-between items-center pb-2 border-b border-slate-border">
                <span className="font-medium text-on-surface">
                  Milestone Tranche 1 (50% On Kickoff)
                </span>
                <span className="text-emerald-700 font-bold font-mono">Paid via Wire</span>
              </div>
              <div className="flex justify-between items-center pt-1">
                <span className="font-medium text-on-surface">
                  Milestone Tranche 2 (50% In 90 Days)
                </span>
                <span className="text-primary font-bold font-mono">
                  {invoiceBalance === 0 ? 'Settled' : 'Pending Maturity (NET30)'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Stage 6: Earned Revenue */}
        {activeStage === 'stage-revenue' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3">
              <span className="text-[11px] uppercase tracking-wider text-emerald-700 font-bold">
                Stage 6 · Earned Revenue Realization
              </span>
              <h3 className="text-xl font-bold text-on-surface font-display">
                Real-Time Cash Recognition
              </h3>
              <p className="text-xs text-secondary leading-relaxed">
                Earned revenue updates deterministically on exact payment settlement dates. No ghost
                projections or inaccurate ARR metrics.
              </p>
              <div className="grid grid-cols-3 gap-3 pt-2 tabular-nums">
                <div className="p-3 bg-surface-container rounded-lg">
                  <p className="text-[10px] text-secondary uppercase font-semibold">
                    Total Realized
                  </p>
                  <p className="text-base font-bold text-emerald-700 font-display mt-0.5">
                    ${totalRealized.toLocaleString()}
                  </p>
                </div>
                <div className="p-3 bg-surface-container rounded-lg">
                  <p className="text-[10px] text-secondary uppercase font-semibold">
                    Collection Rate
                  </p>
                  <p className="text-base font-bold text-on-surface font-display mt-0.5">
                    100% On-Time
                  </p>
                </div>
                <div className="p-3 bg-surface-container rounded-lg">
                  <p className="text-[10px] text-secondary uppercase font-semibold">DSO Average</p>
                  <p className="text-base font-bold text-primary font-display mt-0.5">14.2 Days</p>
                </div>
              </div>
            </div>
            <div className="lg:col-span-5 bg-surface-container-low p-4 rounded-xl border border-slate-border/60">
              <p className="text-[11px] text-secondary uppercase font-semibold mb-2">
                12-Month Realization Velocity
              </p>
              <svg className="w-full h-20 text-primary" viewBox="0 0 300 80" aria-hidden="true">
                <defs>
                  <linearGradient id="hero-blue-grad" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#2563EB" />
                    <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,65 Q30,60 60,50 T120,38 T180,42 T240,20 T300,10"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2.5"
                />
                <path
                  d="M0,65 Q30,60 60,50 T120,38 T180,42 T240,20 T300,10 L300,80 L0,80 Z"
                  fill="url(#hero-blue-grad)"
                  opacity="0.15"
                />
              </svg>
              <div className="flex justify-between text-[10px] font-mono text-secondary mt-1">
                <span>Q1 Base</span>
                <span>Q2 Ramp</span>
                <span>Q3 Scaling</span>
                <span className="text-primary font-bold">Q4 Projected Peak</span>
              </div>
            </div>
          </div>
        )}

        {/* Footer Strip inside Hero Preview */}
        <div className="mt-6 pt-4 border-t border-slate-border/70 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-secondary">
            Viewing interactive preview of <strong className="text-on-surface">{currentStageMeta.label}</strong>
          </span>
          <button
            type="button"
            onClick={() => onOpenWorkspaceTab(currentStageMeta.tab)}
            className="inline-flex items-center gap-1.5 font-semibold text-primary hover:text-royal-blue-dark transition-colors cursor-pointer"
          >
            <span>Open {currentStageMeta.label.replace(/^\d+\.\s*/, '')} in Live Workspace</span>
            <span className="material-symbols-outlined text-[16px]">open_in_new</span>
          </button>
        </div>
      </div>
    </div>
  );
};
