import React, { useRef } from 'react';
import {
  Invoice,
  Lead,
  Opportunity,
  Quote,
  RevenueEntry,
  SalesOrder,
  WorkspaceTab,
} from '../types/dex';
import { calcQuoteTotal } from './Modals';

export type StageTabId =
  | 'leads'
  | 'opportunities'
  | 'quotes'
  | 'orders'
  | 'invoices'
  | 'revenue';

export type LeadSubTabId =
  | 'qualification'
  | 'contact'
  | 'next-action'
  | 'rule-score'
  | 'audit-trail';

interface HeroPipelineCardProps {
  activeStage: StageTabId;
  onChangeStage: (stage: StageTabId) => void;
  activeLeadSubTab: LeadSubTabId;
  onChangeLeadSubTab: (sub: LeadSubTabId) => void;
  lead: Lead;
  opportunity: Opportunity;
  quote: Quote;
  order: SalesOrder;
  invoice: Invoice;
  revenueEntries: RevenueEntry[];
  onPreviewPdf: (quote: Quote) => void;
  onOpenWorkspaceTab: (tab: WorkspaceTab) => void;
}

const STAGE_TABS: {
  id: StageTabId;
  label: string;
  icon: string;
  badgeStyle: string;
  workspaceTab: WorkspaceTab;
}[] = [
  {
    id: 'leads',
    label: 'Leads',
    icon: 'person_search',
    badgeStyle: 'bg-light-primary text-light-on-primary',
    workspaceTab: 'leads',
  },
  {
    id: 'opportunities',
    label: 'Opportunities',
    icon: 'trending_up',
    badgeStyle: 'bg-gold-soft text-light-secondary',
    workspaceTab: 'opportunities',
  },
  {
    id: 'quotes',
    label: 'Quotes',
    icon: 'request_quote',
    badgeStyle: 'bg-blue-soft text-light-primary',
    workspaceTab: 'quotes',
  },
  {
    id: 'orders',
    label: 'Orders',
    icon: 'assignment_turned_in',
    badgeStyle: 'bg-gold-soft text-light-secondary',
    workspaceTab: 'orders',
  },
  {
    id: 'invoices',
    label: 'Invoices',
    icon: 'receipt_long',
    badgeStyle: 'bg-blue-soft text-light-primary',
    workspaceTab: 'invoices',
  },
  {
    id: 'revenue',
    label: 'Earned Revenue',
    icon: 'payments',
    badgeStyle: 'bg-success-container text-success',
    workspaceTab: 'revenue',
  },
];

const LEAD_SUB_TABS: { id: LeadSubTabId; label: string }[] = [
  { id: 'qualification', label: 'Lead Qualification' },
  { id: 'contact', label: 'Primary Contact' },
  { id: 'next-action', label: 'Next Action' },
  { id: 'rule-score', label: 'Rule Score' },
  { id: 'audit-trail', label: 'Audit Trail' },
];

export const HeroPipelineCard: React.FC<HeroPipelineCardProps> = ({
  activeStage,
  onChangeStage,
  activeLeadSubTab,
  onChangeLeadSubTab,
  lead,
  opportunity,
  quote,
  order,
  invoice,
  revenueEntries,
  onPreviewPdf,
  onOpenWorkspaceTab,
}) => {
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleTabKeyDown = (e: React.KeyboardEvent, index: number) => {
    let nextIndex: number | null = null;
    if (e.key === 'ArrowRight') nextIndex = (index + 1) % STAGE_TABS.length;
    if (e.key === 'ArrowLeft') nextIndex = (index - 1 + STAGE_TABS.length) % STAGE_TABS.length;
    if (e.key === 'Home') nextIndex = 0;
    if (e.key === 'End') nextIndex = STAGE_TABS.length - 1;
    if (nextIndex !== null) {
      e.preventDefault();
      onChangeStage(STAGE_TABS[nextIndex].id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  const weightedValue = Math.round((opportunity.grossValue * opportunity.probability) / 100);
  const quoteTotal = calcQuoteTotal(quote);
  const invoiceBalance = Math.max(0, invoice.totalAmount - invoice.collectedAmount);
  const earnedTotal = revenueEntries.reduce((sum, r) => sum + r.amount, 0);
  const apexEarned = invoice.collectedAmount;
  const collectionRate =
    invoice.totalAmount > 0 ? ((invoice.collectedAmount / invoice.totalAmount) * 100).toFixed(1) : '0.0';

  return (
    <div className="w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-xl shadow-lg overflow-hidden text-left">
      {/* Window Chrome + 6 Stage Tabs with Colored Icon Badges */}
      <div className="px-4 sm:px-6 pt-4 pb-3 bg-light-surface-container-low border-b border-light-outline-variant flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-2" aria-hidden="true">
            <span className="w-3 h-3 rounded-full bg-light-error" />
            <span className="w-3 h-3 rounded-full bg-gold-accent" />
            <span className="w-3 h-3 rounded-full bg-success" />
          </div>

          <div className="flex-1 flex justify-center">
            <div
              role="tablist"
              aria-label="DeX Sales end-to-end path"
              className="flex flex-wrap items-center justify-center gap-gutter-sm"
            >
              {STAGE_TABS.map((tab, idx) => {
                const isSelected = activeStage === tab.id;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`tab-${tab.id}`}
                    aria-selected={isSelected}
                    aria-controls={`panel-${tab.id}`}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => onChangeStage(tab.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className={`stage-tab inline-flex items-center gap-gutter-sm px-3.5 sm:px-4 py-2 rounded-md bg-light-surface-container-lowest border shadow-sm transition-colors duration-state-change ease-state-change cursor-pointer ${
                      isSelected
                        ? 'border-light-primary text-light-primary ring-1 ring-light-primary/20'
                        : 'border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface hover:border-light-outline'
                    }`}
                  >
                    <span
                      className={`inline-flex items-center justify-center w-6 h-6 rounded-sm ${tab.badgeStyle}`}
                    >
                      <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                        {tab.icon}
                      </span>
                    </span>
                    <span className="font-label text-label-lg whitespace-nowrap">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sub-bar: GOVERNED B2B SALES */}
        <div className="pt-3 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md text-body-sm text-light-on-surface-variant">
          <div className="flex items-center gap-gutter-sm font-label text-label-sm text-light-primary uppercase">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              verified
            </span>
            <span>GOVERNED B2B SALES</span>
          </div>

          <div className="flex flex-wrap items-center gap-4 sm:gap-gutter-lg">
            <span className="inline-flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-light-primary" aria-hidden="true">
                link
              </span>
              100% Traceable
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-light-secondary" aria-hidden="true">
                content_copy
              </span>
              Zero Re-Keying
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-light-primary" aria-hidden="true">
                shield_person
              </span>
              7 Roles
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-success" aria-hidden="true">
                payments
              </span>
              Cash-Basis Revenue
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-light-primary" aria-hidden="true">
                fact_check
              </span>
              Full Audit Log
            </span>
          </div>
        </div>
      </div>

      {/* Stage Panels */}
      <div className="p-5 sm:p-6 bg-light-surface-container-lowest">
        {/* Panel 1: Leads */}
        {activeStage === 'leads' && (
          <div
            role="tabpanel"
            id="panel-leads"
            aria-labelledby="tab-leads"
            tabIndex={0}
            className="flex flex-col gap-gutter-md"
          >
            {/* Interactive 5-Tab Inner Sub-Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-gutter-sm p-1.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant">
              {LEAD_SUB_TABS.map((sub) => {
                const active = activeLeadSubTab === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => onChangeLeadSubTab(sub.id)}
                    className={`px-3 py-2 rounded-md text-center font-label text-label-sm transition-colors cursor-pointer ${
                      active
                        ? 'bg-light-primary text-light-on-primary shadow-sm'
                        : 'text-light-on-surface-variant hover:text-light-on-surface hover:bg-white/70'
                    }`}
                  >
                    {sub.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
              {/* Left Summary Card */}
              <div className="lg:col-span-5 bg-light-surface-container-low border border-light-outline-variant rounded-lg p-6 flex flex-col justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-md">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-sm text-light-primary uppercase">
                      Lead Record • 01 / 06
                    </span>
                    <span className="px-3 py-1 rounded-full bg-gold-soft text-light-secondary font-label text-label-sm tabular-nums">
                      {lead.temperature} • {lead.score} pts
                    </span>
                  </div>
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    {lead.title}
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {lead.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-2">
                  <span className="font-mono text-mono-md text-light-outline">{lead.id}</span>
                  <button
                    type="button"
                    onClick={() => onOpenWorkspaceTab('leads')}
                    className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-primary hover:underline cursor-pointer"
                  >
                    <span>Open in Live CRM</span>
                    <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                  </button>
                </div>
              </div>

              {/* Right Dynamic Detail Panel based on Active Sub-Tab */}
              <div className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-gutter-md">
                {activeLeadSubTab === 'qualification' && (
                  <>
                    <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
                      <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                        Generated Lead Summary
                      </span>
                      <span className="font-mono text-mono-md text-light-primary">
                        {lead.ruleTag}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                      <div className="p-4 rounded-md bg-light-surface-container-low">
                        <span className="font-label text-label-sm text-light-on-surface-variant">
                          Primary Contact
                        </span>
                        <p className="font-title text-title-md text-light-on-surface mt-1">
                          {lead.contactName}, {lead.contactTitle}
                        </p>
                      </div>
                      <div className="p-4 rounded-md bg-light-surface-container-low">
                        <span className="font-label text-label-sm text-light-on-surface-variant">
                          Next Action
                        </span>
                        <p className="font-title text-title-md text-light-on-surface mt-1">
                          {lead.nextAction} • {lead.nextActionDue}
                        </p>
                      </div>
                    </div>
                    <div className="p-4 rounded-md bg-blue-soft border border-light-outline-variant">
                      <span className="font-label text-label-sm text-light-primary">
                        Manager Outcome Note
                      </span>
                      <p className="font-body text-body-md text-light-on-surface mt-1">
                        {lead.managerOutcomeNote}
                      </p>
                    </div>
                  </>
                )}

                {activeLeadSubTab === 'contact' && (
                  <>
                    <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
                      <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                        Anchored Organisation &amp; Contact
                      </span>
                      <span className="font-mono text-mono-md text-light-primary">
                        FR-OR-001 • Duplicate Checked
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                      <div className="p-4 rounded-md bg-light-surface-container-low">
                        <span className="font-label text-label-sm text-light-on-surface-variant">
                          Organisation
                        </span>
                        <p className="font-title text-title-md text-light-on-surface mt-1">
                          {lead.company}
                        </p>
                        <p className="font-mono text-mono-md text-light-primary mt-0.5">
                          {lead.domain}
                        </p>
                      </div>
                      <div className="p-4 rounded-md bg-light-surface-container-low">
                        <span className="font-label text-label-sm text-light-on-surface-variant">
                          Decision Maker
                        </span>
                        <p className="font-title text-title-md text-light-on-surface mt-1">
                          {lead.contactName}
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                          {lead.contactTitle} • {lead.contactEmail}
                        </p>
                      </div>
                    </div>
                    <div className="p-4 rounded-md bg-success-container flex items-center justify-between">
                      <span className="font-label text-label-sm text-success">
                        Multi-Org Contact Graph Verified
                      </span>
                      <span className="font-mono text-mono-md text-success">
                        Owner: {lead.owner}
                      </span>
                    </div>
                  </>
                )}

                {activeLeadSubTab === 'next-action' && (
                  <>
                    <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
                      <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                        Mandatory Next Action Policy
                      </span>
                      <span className="font-mono text-mono-md text-light-primary">
                        FR-LD-002 Enforced
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                      <div className="p-4 rounded-md bg-gold-soft">
                        <span className="font-label text-label-sm text-light-secondary">
                          Scheduled Action
                        </span>
                        <p className="font-title text-title-md text-light-on-surface mt-1">
                          {lead.nextAction}
                        </p>
                        <p className="font-mono text-mono-md text-light-secondary mt-0.5">
                          {lead.nextActionDue}
                        </p>
                      </div>
                      <div className="p-4 rounded-md bg-light-surface-container-low">
                        <span className="font-label text-label-sm text-light-on-surface-variant">
                          Qualification Gate
                        </span>
                        <p className="font-title text-title-md text-light-on-surface mt-1">
                          {lead.stageStatus} (Manager Sign-Off)
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                          {lead.convertedToOppId
                            ? `Converted to ${lead.convertedToOppId}`
                            : 'Ready for conversion'}
                        </p>
                      </div>
                    </div>
                    <div className="p-4 rounded-md bg-blue-soft border border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
                      <span className="font-body text-body-sm text-light-on-surface">
                        Leads cannot enter Prospect without an assigned owner and due date.
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenWorkspaceTab('calendar')}
                        className="font-label text-label-sm text-light-primary hover:underline cursor-pointer"
                      >
                        View in Schedule →
                      </button>
                    </div>
                  </>
                )}

                {activeLeadSubTab === 'rule-score' && (
                  <>
                    <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
                      <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                        Deterministic 0–100 Rule Breakdown
                      </span>
                      <span className="font-mono text-mono-md text-light-primary tabular-nums">
                        {lead.score} / 100 ({lead.temperature})
                      </span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-3 rounded-md bg-light-surface-container-low">
                        <span className="font-body text-body-sm text-light-on-surface">
                          Stage: Demo Done (Qualified = 70 base)
                        </span>
                        <span className="font-mono text-mono-md text-light-primary tabular-nums">
                          +55 pts
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-3 rounded-md bg-light-surface-container-low">
                        <span className="font-body text-body-sm text-light-on-surface">
                          Positive Response Recorded
                        </span>
                        <span className="font-mono text-mono-md text-light-primary tabular-nums">
                          +20 pts
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-3 rounded-md bg-light-surface-container-low">
                        <span className="font-body text-body-sm text-light-on-surface">
                          Demo Completed or Follow-up Logged
                        </span>
                        <span className="font-mono text-mono-md text-light-primary tabular-nums">
                          +10 pts
                        </span>
                      </div>
                    </div>
                  </>
                )}

                {activeLeadSubTab === 'audit-trail' && (
                  <>
                    <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
                      <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                        Immutable Lead Audit Trail
                      </span>
                      <span className="font-mono text-mono-md text-light-primary">
                        FR-SEC-004 Verified
                      </span>
                    </div>
                    <div className="space-y-2 font-mono text-mono-md">
                      <div className="p-3 rounded-md bg-light-surface-container-low flex items-center justify-between gap-2">
                        <span className="text-light-on-surface">
                          Manager Qualified Lead → {lead.convertedToOppId ?? 'Ready'}
                        </span>
                        <span className="text-light-primary">Elena Rostova</span>
                      </div>
                      <div className="p-3 rounded-md bg-light-surface-container-low flex items-center justify-between gap-2">
                        <span className="text-light-on-surface">
                          Demo Completed (4 Stakeholders)
                        </span>
                        <span className="text-success">+10 pts logged</span>
                      </div>
                      <div className="p-3 rounded-md bg-light-surface-container-low flex items-center justify-between gap-2">
                        <span className="text-light-on-surface">
                          Org Duplicate Check Passed ({lead.domain})
                        </span>
                        <span className="text-light-outline">System Rule</span>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Panel 2: Opportunities */}
        {activeStage === 'opportunities' && (
          <div
            role="tabpanel"
            id="panel-opportunities"
            aria-labelledby="tab-opportunities"
            tabIndex={0}
            className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg"
          >
            <div className="lg:col-span-5 bg-light-surface-container-low border border-light-outline-variant rounded-lg p-6 flex flex-col justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-mono-md text-light-primary">{opportunity.id}</span>
                  <span className="px-3 py-1 rounded-full bg-blue-soft text-light-primary font-label text-label-sm">
                    {opportunity.stage} • {opportunity.probability}%
                  </span>
                </div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {opportunity.title}
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Opens from a Qualified lead at Discovery (20%) and advances automatically to
                  Proposal when the first quote is sent.
                </p>
              </div>
              <div className="pt-3 border-t border-light-outline-variant flex justify-end">
                <button
                  type="button"
                  onClick={() => onOpenWorkspaceTab('opportunities')}
                  className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-primary hover:underline cursor-pointer"
                >
                  <span>Inspect Pipeline in CRM</span>
                  <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 grid grid-cols-1 sm:grid-cols-3 gap-gutter-md items-center">
              <div className="p-4 rounded-md bg-light-surface-container-low">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Estimated Value
                </span>
                <p className="font-headline text-headline-md text-light-on-surface tabular-nums mt-1">
                  ${opportunity.grossValue.toLocaleString()}.00
                </p>
              </div>
              <div className="p-4 rounded-md bg-light-surface-container-low">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Weighted Value
                </span>
                <p className="font-headline text-headline-md text-light-primary tabular-nums mt-1">
                  ${weightedValue.toLocaleString()}.00
                </p>
              </div>
              <div className="p-4 rounded-md bg-light-surface-container-low">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Lead Status
                </span>
                <p className="font-title text-title-md text-light-on-surface mt-1">
                  Read-Only Lock
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Panel 3: Quotes */}
        {activeStage === 'quotes' && (
          <div
            role="tabpanel"
            id="panel-quotes"
            aria-labelledby="tab-quotes"
            tabIndex={0}
            className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg"
          >
            <div className="lg:col-span-5 bg-light-surface-container-low border border-light-outline-variant rounded-lg p-6 flex flex-col justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-mono-md text-light-primary">{quote.id}</span>
                  <span className="px-3 py-1 rounded-full bg-gold-soft text-light-secondary font-label text-label-sm">
                    {quote.status} • Locked
                  </span>
                </div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Priced Proposal &amp; Branded PDF
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Copies product catalogue lines as immutable snapshots. Revising creates a new draft
                  and marks the earlier one Superseded.
                </p>
              </div>
              <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onPreviewPdf(quote)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[15px]">picture_as_pdf</span>
                  <span>Preview Branded PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenWorkspaceTab('quotes')}
                  className="font-label text-label-sm text-light-primary hover:underline cursor-pointer"
                >
                  Revise in CRM →
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col justify-between gap-gutter-sm">
              <div className="flex flex-col gap-gutter-sm">
                {quote.items.map((item) => {
                  const lineTotal = item.qty * item.unitPrice * (1 - item.discountPct / 100);
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between py-2.5 border-b border-light-outline-variant gap-4"
                    >
                      <span className="font-body text-body-md text-light-on-surface">
                        {item.name}
                      </span>
                      <span className="font-mono text-mono-md text-light-on-surface tabular-nums shrink-0">
                        ${lineTotal.toLocaleString()}.00
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-between pt-3">
                <span className="font-title text-title-md text-light-on-surface">
                  Quote Total (USD)
                </span>
                <span className="font-headline text-headline-md text-light-primary tabular-nums">
                  ${quoteTotal.toLocaleString()}.00
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Panel 4: Orders */}
        {activeStage === 'orders' && (
          <div
            role="tabpanel"
            id="panel-orders"
            aria-labelledby="tab-orders"
            tabIndex={0}
            className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg"
          >
            <div className="lg:col-span-5 bg-light-surface-container-low border border-light-outline-variant rounded-lg p-6 flex flex-col justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-mono-md text-light-primary">{order.id}</span>
                  <span className="px-3 py-1 rounded-full bg-success-container text-success font-label text-label-sm">
                    Opportunity Won • 100%
                  </span>
                </div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Customer Commitment Recorded
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Created once from an Accepted quote. Copies contact, notes, lines, and total,
                  marking the opportunity Won.
                </p>
              </div>
              <div className="pt-3 border-t border-light-outline-variant flex justify-end">
                <button
                  type="button"
                  onClick={() => onOpenWorkspaceTab('orders')}
                  className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-primary hover:underline cursor-pointer"
                >
                  <span>Open Orders Ledger</span>
                  <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 grid grid-cols-1 sm:grid-cols-2 gap-gutter-md items-center">
              <div className="p-4 rounded-md bg-light-surface-container-low">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Source Quote
                </span>
                <p className="font-mono text-mono-md text-light-primary mt-1">
                  {order.quoteId} ({order.quoteRevision})
                </p>
              </div>
              <div className="p-4 rounded-md bg-light-surface-container-low">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Order Total
                </span>
                <p className="font-headline text-headline-md text-light-on-surface tabular-nums mt-1">
                  ${order.totalAmount.toLocaleString()}.00
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Panel 5: Invoices */}
        {activeStage === 'invoices' && (
          <div
            role="tabpanel"
            id="panel-invoices"
            aria-labelledby="tab-invoices"
            tabIndex={0}
            className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg"
          >
            <div className="lg:col-span-5 bg-light-surface-container-low border border-light-outline-variant rounded-lg p-6 flex flex-col justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-mono-md text-light-primary">{invoice.id}</span>
                  <span className="px-3 py-1 rounded-full bg-gold-soft text-light-secondary font-label text-label-sm">
                    {invoice.status}
                  </span>
                </div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Gap-Free Numbering on Issue
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Numbered only when issued by a Manager or above, so invoice sequences never skip.
                  Tracks Part Paid, Overdue, and Paid.
                </p>
              </div>
              <div className="pt-3 border-t border-light-outline-variant flex justify-end">
                <button
                  type="button"
                  onClick={() => onOpenWorkspaceTab('invoices')}
                  className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-primary hover:underline cursor-pointer"
                >
                  <span>Record Payment in CRM</span>
                  <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 grid grid-cols-1 sm:grid-cols-3 gap-gutter-md items-center">
              <div className="p-4 rounded-md bg-light-surface-container-low">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Invoiced Total
                </span>
                <p className="font-headline text-headline-sm text-light-on-surface tabular-nums mt-1">
                  ${invoice.totalAmount.toLocaleString()}.00
                </p>
              </div>
              <div className="p-4 rounded-md bg-success-container">
                <span className="font-label text-label-sm text-success">Paid</span>
                <p className="font-headline text-headline-sm text-success tabular-nums mt-1">
                  ${invoice.collectedAmount.toLocaleString()}.00
                </p>
              </div>
              <div className="p-4 rounded-md bg-light-surface-container-low">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Balance Due
                </span>
                <p className="font-headline text-headline-sm text-light-on-surface tabular-nums mt-1">
                  ${invoiceBalance.toLocaleString()}.00
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Panel 6: Earned Revenue */}
        {activeStage === 'revenue' && (
          <div
            role="tabpanel"
            id="panel-revenue"
            aria-labelledby="tab-revenue"
            tabIndex={0}
            className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg"
          >
            <div className="lg:col-span-5 bg-light-surface-container-low border border-light-outline-variant rounded-lg p-6 flex flex-col justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-success uppercase">
                    Cash Basis • FR-IN-009
                  </span>
                  <span className="px-3 py-1 rounded-full bg-success-container text-success font-label text-label-sm">
                    Earned Revenue
                  </span>
                </div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Honest Revenue on Payment Date
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Unpaid issued invoices never count as revenue. Earned revenue is recognized strictly
                  on the date each payment is recorded.
                </p>
              </div>
              <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-2">
                <span className="font-mono text-mono-md text-light-outline">
                  Total Org Cash: ${earnedTotal.toLocaleString()}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenWorkspaceTab('revenue')}
                  className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-primary hover:underline cursor-pointer"
                >
                  <span>Open Cash Ledger</span>
                  <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 grid grid-cols-1 sm:grid-cols-2 gap-gutter-md items-center">
              <div className="p-4 rounded-md bg-success-container">
                <span className="font-label text-label-sm text-success">Earned Revenue</span>
                <p className="font-headline text-headline-md text-success tabular-nums mt-1">
                  ${apexEarned.toLocaleString()}.00
                </p>
              </div>
              <div className="p-4 rounded-md bg-light-surface-container-low">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Collection Rate
                </span>
                <p className="font-headline text-headline-md text-light-primary tabular-nums mt-1">
                  {collectionRate}%
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
