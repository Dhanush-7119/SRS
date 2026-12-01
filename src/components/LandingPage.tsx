import React, { useState } from 'react';
import { MODULE_FAMILY, ROLE_MATRIX } from '../data/initialData';
import {
  Invoice,
  Lead,
  ModuleFamilySpec,
  Opportunity,
  Quote,
  RevenueEntry,
  RoleTier,
  SalesOrder,
  WorkspaceTab,
} from '../types/dex';
import { HeroPipelineCard, LeadSubTabId, StageTabId } from './HeroPipelineCard';

interface LandingPageProps {
  lead: Lead;
  opportunity: Opportunity;
  quote: Quote;
  order: SalesOrder;
  invoice: Invoice;
  revenueEntries: RevenueEntry[];
  onPreviewPdf: (quote: Quote) => void;
  onOpenWorkspaceTab: (tab: WorkspaceTab) => void;
  onOpenDemo: (planName?: string) => void;
  onSelectModule: (mod: ModuleFamilySpec) => void;
  onTestRoleInWorkspace: (role: RoleTier) => void;
}

interface ScoreRuleItem {
  id: string;
  label: string;
  points: number;
  defaultActive: boolean;
}

const SCORE_RULES: ScoreRuleItem[] = [
  { id: 'demo-done', label: 'Stage: Demo Done (Qualified = 70)', points: 55, defaultActive: true },
  { id: 'positive-reply', label: 'Positive Response Recorded', points: 20, defaultActive: true },
  { id: 'demo-followup', label: 'Demo Completed or Follow-up', points: 10, defaultActive: true },
  { id: 'quiet-penalty', label: 'Quiet > 30 Days Penalty', points: -15, defaultActive: false },
];

type SignalDecision = 'pending' | 'accepted' | 'snoozed' | 'dismissed';

const HITL_SIGNALS: {
  id: string;
  icon: string;
  badgeBg: string;
  badgeText: string;
  title: string;
  description: string;
  sampleAction: string;
}[] = [
  {
    id: 'outreach',
    icon: 'outgoing_mail',
    badgeBg: 'bg-blue-soft',
    badgeText: 'text-light-primary',
    title: 'Outreach Signals',
    description:
      'First approach, follow-up with no reply, re-engage quiet lead, revisit on-hold lead.',
    sampleAction: 'Follow up with Apex stakeholders on Pilot timeline',
  },
  {
    id: 'demonstration',
    icon: 'co_present',
    badgeBg: 'bg-gold-soft',
    badgeText: 'text-light-secondary',
    title: 'Demonstration Signals',
    description:
      'Propose demo, send reminder, log feedback, share materials, consider qualifying.',
    sampleAction: 'Log 4-stakeholder demo summary & consider Qualifying',
  },
  {
    id: 'commercial',
    icon: 'handshake',
    badgeBg: 'bg-success-container',
    badgeText: 'text-success',
    title: 'Commercial Deal Signals',
    description:
      'Quote expiring soon, create order from accepted quote, create invoice, chase payment.',
    sampleAction: 'Issue remaining milestone invoice for SO-2026-0004',
  },
];

const SALES_STEPS: {
  step: string;
  title: string;
  description: string;
  code: string;
  stageId: StageTabId;
  featured?: boolean;
  successCode?: boolean;
}[] = [
  {
    step: 'Step 01',
    title: 'Lead Intake & Qualification',
    description:
      'Anchored to an organisation and primary contact. Only a Manager or above marks a lead Qualified.',
    code: 'Prospect → Qualified',
    stageId: 'leads',
    featured: true,
  },
  {
    step: 'Step 02',
    title: 'Opportunity Pipeline',
    description:
      'Opens from a Qualified lead at Discovery (20%) with weighted value calculated automatically.',
    code: 'OPP-yyyy-nnnn',
    stageId: 'opportunities',
  },
  {
    step: 'Step 03',
    title: 'Quote & Branded PDF',
    description:
      'Up to 100 copied product lines. Locks on send and versions cleanly via Revise.',
    code: 'Q-yyyy-nnnn',
    stageId: 'quotes',
  },
  {
    step: 'Step 04',
    title: 'Order Commitment',
    description:
      'Created once from an Accepted quote, automatically marking the opportunity Won at 100%.',
    code: 'SO-yyyy-nnnn',
    stageId: 'orders',
  },
  {
    step: 'Step 05',
    title: 'Gap-Free Invoicing',
    description:
      'Covers the whole order and receives its sequential number only when issued.',
    code: 'INV-yyyy-nnnn',
    stageId: 'invoices',
  },
  {
    step: 'Step 06',
    title: 'Earned Revenue',
    description:
      'Recognized strictly on the recorded payment date—unpaid invoices never inflate revenue.',
    code: 'Cash Basis • USD',
    stageId: 'revenue',
    successCode: true,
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
  onSelectModule,
  onTestRoleInWorkspace,
}) => {
  // Showcase tab controls
  const [activeStage, setActiveStage] = useState<StageTabId>('leads');
  const [activeLeadSubTab, setActiveLeadSubTab] = useState<LeadSubTabId>('qualification');

  // Interactive Lead Score Simulator (#intelligence)
  const [activeRuleIds, setActiveRuleIds] = useState<Record<string, boolean>>({
    'demo-done': true,
    'positive-reply': true,
    'demo-followup': true,
    'quiet-penalty': false,
  });

  // Interactive HITL Suggestion Decisions
  const [signalDecisions, setSignalDecisions] = useState<Record<string, SignalDecision>>({
    outreach: 'pending',
    demonstration: 'pending',
    commercial: 'pending',
  });

  // Interactive Governance 7-Role Inspector
  const [inspectedRole, setInspectedRole] = useState<RoleTier>('Manager');

  // Pricing + Contact Form state
  const [selectedPlan, setSelectedPlan] = useState<string>('DeX Sales Business');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactOrg, setContactOrg] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactNotes, setContactNotes] = useState('');
  const [contactError, setContactError] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const toggleRule = (id: string) => {
    setActiveRuleIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const computedScore = Math.max(
    0,
    Math.min(
      100,
      SCORE_RULES.reduce((sum, r) => (activeRuleIds[r.id] ? sum + r.points : sum), 0),
    ),
  );
  const computedTemp = computedScore >= 60 ? 'Hot' : computedScore >= 30 ? 'Warm' : 'Cold';
  const tempBadgeClass =
    computedTemp === 'Hot'
      ? 'bg-gold-soft text-light-secondary'
      : computedTemp === 'Warm'
        ? 'bg-blue-soft text-light-primary'
        : 'bg-light-surface-container text-light-on-surface-variant';

  const inspectedSpec =
    ROLE_MATRIX.find((r) => r.role === inspectedRole) ?? ROLE_MATRIX[3];

  const handleChoosePlan = (planName: string) => {
    setSelectedPlan(planName);
    setContactSubmitted(false);
    const el = document.getElementById('contact');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleInspectStep = (stageId: StageTabId) => {
    setActiveStage(stageId);
    const topEl = document.getElementById('showcase');
    topEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleSubmitContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !contactName.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail) ||
      !contactPhone.trim() ||
      !contactNotes.trim()
    ) {
      setContactError(
        'Please complete all required fields: Name, Email address, Phone number, and Challenge details.',
      );
      return;
    }
    setContactError('');
    setContactSubmitted(true);
  };

  return (
    <>
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden colakin-dot-grid colakin-hero-glow">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-12 sm:pt-14 pb-16 flex flex-col items-center gap-gutter-xl">
          <div className="max-w-4xl text-center flex flex-col items-center gap-gutter-md relative">
            <span className="font-label text-label-sm text-light-primary uppercase">
              COLAKIN PRESENTS
            </span>

            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
              DeX Sales — The <span className="colakin-gradient-text">Intelligent B2B Core</span>{' '}
              for Revenue Delivery
            </h1>

            <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
              Take every prospect from first contact to money received with one linked, auditable
              record across Leads, Opportunities, Quotes, Orders, Invoices, and Earned Revenue.
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-gutter-md">
              <button
                type="button"
                onClick={() => onOpenDemo(selectedPlan)}
                className="inline-flex items-center justify-center gap-gutter-sm px-6 py-3 rounded-md bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                <span className="font-label text-label-lg">Schedule a Strategy Call</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenWorkspaceTab('leads')}
                className="inline-flex items-center justify-center gap-gutter-sm px-6 py-3 rounded-md bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant shadow-sm hover:border-light-primary hover:text-light-primary transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px] text-light-primary">
                  interactive_space
                </span>
                <span className="font-label text-label-lg">Explore Live CRM Mockup</span>
              </button>
            </div>
          </div>

          <div id="showcase" className="w-full">
            <HeroPipelineCard
              activeStage={activeStage}
              onChangeStage={setActiveStage}
              activeLeadSubTab={activeLeadSubTab}
              onChangeLeadSubTab={setActiveLeadSubTab}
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
        </div>
      </section>

      {/* 2. METRICS STRIP */}
      <section className="bg-light-surface-container-lowest border-y border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 grid grid-cols-2 lg:grid-cols-4 gap-gutter-xl">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
              Traceability
            </span>
            <span className="font-display text-display-md-mobile md:text-display-md text-light-primary tabular-nums">
              100%
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Invoices linked to lead
            </span>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
              Sales Path
            </span>
            <span className="font-display text-display-md-mobile md:text-display-md text-light-on-surface tabular-nums">
              6 Stages
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Lead to Earned Revenue
            </span>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
              Access Control
            </span>
            <span className="font-display text-display-md-mobile md:text-display-md text-light-secondary tabular-nums">
              7 Roles
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Role + ownership + team
            </span>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
              Re-Keying
            </span>
            <span className="font-display text-display-md-mobile md:text-display-md text-light-on-surface tabular-nums">
              Zero
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Immutable line snapshots
            </span>
          </div>
        </div>
      </section>

      {/* 3. DEEP ROYAL-BLUE BAND #1: EXPLORE THE DEX SALES MODULES */}
      <section id="modules" className="colakin-blue-band py-section text-light-on-primary">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col gap-gutter-xl">
          <div className="text-center max-w-3xl mx-auto flex flex-col gap-gutter-sm">
            <span className="font-label text-label-sm text-light-inverse-on-surface uppercase">
              Built Around Your B2B Workflow
            </span>
            <h2 className="font-display text-display-md-mobile md:text-display-md text-light-on-primary text-balance">
              Explore the <span className="text-light-secondary-container">DeX Sales</span> module
              family.
            </h2>
            <p className="font-body text-body-lg text-light-inverse-on-surface text-pretty">
              Explore lead qualification, quote locking, order commitment, invoicing, and rule-based
              analytics in one connected platform.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
            {MODULE_FAMILY.map((mod) => (
              <button
                key={mod.id}
                type="button"
                onClick={() => onSelectModule(mod)}
                className="text-left bg-light-surface-container-lowest text-light-on-surface rounded-lg p-6 shadow-md flex flex-col justify-between gap-gutter-md h-full hover:-translate-y-0.5 hover:shadow-xl transition-all cursor-pointer group"
              >
                <div className="flex flex-col gap-gutter-sm">
                  <span className="font-mono text-mono-md text-light-primary">{mod.code}</span>
                  <h3 className="font-headline text-headline-sm text-light-on-surface group-hover:text-light-primary transition-colors">
                    {mod.title}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {mod.description}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="font-label text-label-sm text-light-primary opacity-0 group-hover:opacity-100 transition-opacity">
                    Inspect module
                  </span>
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-primary text-light-on-primary group-hover:bg-light-primary-container transition-colors">
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      arrow_forward
                    </span>
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 4. HOW DEX SALES WORKS */}
      <section id="sales-path" className="py-section bg-light-surface colakin-dot-grid colakin-hero-glow">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col gap-gutter-xl">
          <div className="text-center max-w-3xl mx-auto flex flex-col gap-gutter-sm">
            <span className="font-label text-label-sm text-light-primary uppercase">
              HOW DEX SALES WORKS
            </span>
            <h2 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface text-balance">
              From first contact to cash received.{' '}
              <span className="text-light-secondary">Powered by DeX.</span>
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
              Every record connects through one governed sequence with zero re-keying between
              stages. Click any step to inspect it live above.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
            {SALES_STEPS.map((item) =>
              item.featured ? (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => handleInspectStep(item.stageId)}
                  className="text-left bg-light-primary text-light-on-primary rounded-lg p-6 shadow-md flex flex-col justify-between gap-gutter-md h-full hover:bg-light-primary-container transition-colors cursor-pointer"
                >
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-light-inverse-primary uppercase">
                      {item.step}
                    </span>
                    <h3 className="font-headline text-headline-sm text-light-on-primary">
                      {item.title}
                    </h3>
                    <p className="font-body text-body-md text-light-inverse-on-surface">
                      {item.description}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-md text-light-inverse-primary">
                      {item.code}
                    </span>
                    <span className="material-symbols-outlined text-[18px] text-light-inverse-primary">
                      arrow_upward
                    </span>
                  </div>
                </button>
              ) : (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => handleInspectStep(item.stageId)}
                  className="text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 shadow-sm flex flex-col justify-between gap-gutter-md h-full hover:border-light-primary hover:shadow-md transition-all cursor-pointer group"
                >
                  <div className="flex flex-col gap-gutter-xs">
                    <span
                      className={`font-label text-label-sm uppercase ${
                        item.successCode ? 'text-success' : 'text-light-on-surface-variant'
                      }`}
                    >
                      {item.step}
                    </span>
                    <h3 className="font-headline text-headline-sm text-light-on-surface group-hover:text-light-primary transition-colors">
                      {item.title}
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {item.description}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-mono-md ${
                        item.successCode ? 'text-success' : 'text-light-primary'
                      }`}
                    >
                      {item.code}
                    </span>
                    <span className="material-symbols-outlined text-[16px] text-light-outline group-hover:text-light-primary transition-colors">
                      north_east
                    </span>
                  </div>
                </button>
              ),
            )}
          </div>
        </div>
      </section>

      {/* 5. DEEP ROYAL-BLUE BAND #2: RULE-BASED SALES INTELLIGENCE */}
      <section id="intelligence" className="colakin-blue-band py-section text-light-on-primary">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col gap-gutter-xl">
          <div className="text-center max-w-3xl mx-auto flex flex-col gap-gutter-sm">
            <span className="font-label text-label-sm text-light-inverse-on-surface uppercase">
              Explainable Rules • FR-AN
            </span>
            <h2 className="font-display text-display-md-mobile md:text-display-md text-light-on-primary text-balance">
              Rule-based Lead Scoring &amp;{' '}
              <span className="text-light-secondary-container">Next-Step</span> Guidance.
            </h2>
            <p className="font-body text-body-lg text-light-inverse-on-surface text-pretty">
              Every lead score from 0 to 100 and every suggested follow-up is derived from
              transparent CRM rules — never opaque predictions.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-xl items-stretch">
            {/* Interactive Lead Score Breakdown */}
            <div className="bg-light-surface-container-lowest text-light-on-surface rounded-xl p-6 sm:p-8 shadow-lg flex flex-col justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-headline text-headline-md text-light-on-surface">
                    Lead Score Breakdown
                  </h3>
                  <span
                    className={`px-3 py-1 rounded-full font-label text-label-lg tabular-nums ${tempBadgeClass}`}
                  >
                    {computedScore} / 100 {computedTemp}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Hot ≥ 60 • Warm 30–59 • Cold &lt; 30
                  </p>
                  <span className="font-label text-label-sm text-light-primary">
                    Click rules below to simulate score
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-sm">
                  {SCORE_RULES.map((rule) => {
                    const active = !!activeRuleIds[rule.id];
                    const isPenalty = rule.points < 0;
                    return (
                      <button
                        key={rule.id}
                        type="button"
                        onClick={() => toggleRule(rule.id)}
                        className={`w-full flex items-center justify-between p-3 rounded-md border transition-all cursor-pointer text-left ${
                          active
                            ? isPenalty
                              ? 'bg-light-error-container/50 border-light-error'
                              : 'bg-light-surface-container-low border-light-primary/40'
                            : 'bg-light-surface border-light-outline-variant/60 opacity-60 hover:opacity-90'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2.5 font-body text-body-md text-light-on-surface">
                          <span
                            className={`material-symbols-outlined text-[18px] ${
                              active
                                ? isPenalty
                                  ? 'text-light-error'
                                  : 'text-light-primary'
                                : 'text-light-outline'
                            }`}
                          >
                            {active ? 'check_box' : 'check_box_outline_blank'}
                          </span>
                          <span>{rule.label}</span>
                        </span>
                        <span
                          className={`font-mono text-mono-md tabular-nums shrink-0 ${
                            isPenalty ? 'text-light-error' : 'text-light-primary'
                          }`}
                        >
                          {rule.points > 0 ? `+${rule.points}` : rule.points} pts
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between text-body-sm">
                <span className="text-light-on-surface-variant">Formula clamped 0–100</span>
                <button
                  type="button"
                  onClick={() =>
                    setActiveRuleIds({
                      'demo-done': true,
                      'positive-reply': true,
                      'demo-followup': true,
                      'quiet-penalty': false,
                    })
                  }
                  className="font-label text-label-sm text-light-primary hover:underline cursor-pointer"
                >
                  Reset to Apex Example (85 pts)
                </button>
              </div>
            </div>

            {/* Interactive Human-in-the-Loop Suggestions */}
            <div className="bg-light-surface-container-lowest text-light-on-surface rounded-xl p-6 sm:p-8 shadow-lg flex flex-col gap-gutter-md">
              <h3 className="font-headline text-headline-md text-light-on-surface">
                Human-in-the-Loop Suggestions
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Suggestions never send emails or change stages automatically — users accept, dismiss,
                or snooze.
              </p>

              <div className="flex flex-col gap-gutter-md">
                {HITL_SIGNALS.map((signal) => {
                  const decision = signalDecisions[signal.id];
                  return (
                    <div
                      key={signal.id}
                      className="p-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant/60 flex flex-col gap-3"
                    >
                      <div className="flex items-start gap-gutter-md">
                        <span
                          className={`inline-flex items-center justify-center w-9 h-9 rounded-md shrink-0 ${signal.badgeBg} ${signal.badgeText}`}
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            {signal.icon}
                          </span>
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="font-title text-title-md text-light-on-surface">
                              {signal.title}
                            </h4>
                            {decision !== 'pending' && (
                              <span
                                className={`px-2.5 py-0.5 rounded-full font-label text-label-sm capitalize ${
                                  decision === 'accepted'
                                    ? 'bg-success-container text-success'
                                    : decision === 'snoozed'
                                      ? 'bg-gold-soft text-light-secondary'
                                      : 'bg-light-surface-container text-light-on-surface-variant'
                                }`}
                              >
                                {decision}
                              </span>
                            )}
                          </div>
                          <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                            {signal.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pl-12">
                        <span className="font-mono text-xs text-light-primary truncate">
                          Next: {signal.sampleAction}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setSignalDecisions((prev) => ({ ...prev, [signal.id]: 'accepted' }))
                            }
                            className={`px-2.5 py-1 rounded text-xs font-label font-semibold cursor-pointer transition-colors ${
                              decision === 'accepted'
                                ? 'bg-success text-white'
                                : 'bg-white border border-light-outline-variant text-light-on-surface hover:border-success hover:text-success'
                            }`}
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setSignalDecisions((prev) => ({ ...prev, [signal.id]: 'snoozed' }))
                            }
                            className={`px-2.5 py-1 rounded text-xs font-label font-semibold cursor-pointer transition-colors ${
                              decision === 'snoozed'
                                ? 'bg-gold-accent text-white'
                                : 'bg-white border border-light-outline-variant text-light-on-surface hover:border-gold-accent hover:text-light-secondary'
                            }`}
                          >
                            Snooze
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setSignalDecisions((prev) => ({ ...prev, [signal.id]: 'dismissed' }))
                            }
                            className={`px-2.5 py-1 rounded text-xs font-label font-semibold cursor-pointer transition-colors ${
                              decision === 'dismissed'
                                ? 'bg-light-outline text-white'
                                : 'bg-white border border-light-outline-variant text-light-on-surface-variant hover:border-light-error hover:text-light-error'
                            }`}
                          >
                            Dismiss
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. GOVERNANCE & ROLES */}
      <section id="governance" className="py-section bg-light-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col gap-gutter-xl">
          <div className="text-center max-w-3xl mx-auto flex flex-col gap-gutter-sm">
            <span className="font-label text-label-sm text-light-primary uppercase">
              Roles, Permissions &amp; Visibility
            </span>
            <h2 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface text-balance">
              Enterprise governance.{' '}
              <span className="text-light-secondary">Two-layer visibility.</span>
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
              Access requires both role permission and record relationship (owner, creator, or team
              member) — enforced server-side with full audit logging.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 shadow-sm flex flex-col justify-between gap-gutter-md h-full">
              <div className="flex flex-col gap-gutter-sm">
                <h3 className="font-headline text-headline-sm text-light-on-surface">
                  Viewer &amp; Partner
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Read-only access to own or team leads. Partner Viewers also inspect sales
                  documents and Earned Revenue.
                </p>
              </div>
              <span className="font-mono text-mono-md text-light-primary pt-3 border-t border-light-outline-variant">
                FR-SEC-002
              </span>
            </article>

            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 shadow-sm flex flex-col justify-between gap-gutter-md h-full">
              <div className="flex flex-col gap-gutter-sm">
                <h3 className="font-headline text-headline-sm text-light-on-surface">BD User</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Creates organisations, contacts, and leads; logs activities, drafts quotes, and
                  works inside assigned teams.
                </p>
              </div>
              <span className="font-mono text-mono-md text-light-primary pt-3 border-t border-light-outline-variant">
                Own / Team Scope
              </span>
            </article>

            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 shadow-sm flex flex-col justify-between gap-gutter-md h-full">
              <div className="flex flex-col gap-gutter-sm">
                <h3 className="font-headline text-headline-sm text-light-on-surface">Manager</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Qualifies or loses leads, issues/voids invoices, records payments, approves website
                  enquiries, and exports CSVs.
                </p>
              </div>
              <span className="font-mono text-mono-md text-light-primary pt-3 border-t border-light-outline-variant">
                Commercial Gate
              </span>
            </article>

            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 shadow-sm flex flex-col justify-between gap-gutter-md h-full">
              <div className="flex flex-col gap-gutter-sm">
                <h3 className="font-headline text-headline-sm text-light-on-surface">
                  Admin, SA &amp; PA
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Maintains product catalogue, picklists, suggestion rules, user hierarchy, audit
                  log, and company branding.
                </p>
              </div>
              <span className="font-mono text-mono-md text-light-primary pt-3 border-t border-light-outline-variant">
                Full Governance
              </span>
            </article>
          </div>

          {/* Interactive 7-Role Visibility Inspector */}
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 sm:p-8 shadow-sm flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="font-label text-label-sm text-light-primary uppercase">
                  Interactive RBAC Explorer • All 7 Roles
                </span>
                <h3 className="font-headline text-headline-sm text-light-on-surface mt-0.5">
                  Inspect Two-Layer Permission Scope
                </h3>
              </div>

              <button
                type="button"
                onClick={() => onTestRoleInWorkspace(inspectedSpec.role)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container transition-colors cursor-pointer"
              >
                <span>Test as {inspectedSpec.role} in Live CRM</span>
                <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {ROLE_MATRIX.map((spec) => {
                const active = spec.role === inspectedRole;
                return (
                  <button
                    key={spec.role}
                    type="button"
                    onClick={() => setInspectedRole(spec.role)}
                    className={`px-3.5 py-2 rounded-md font-label text-label-sm border transition-colors cursor-pointer ${
                      active
                        ? 'bg-light-primary text-light-on-primary border-light-primary shadow-sm'
                        : 'bg-light-surface-container-low text-light-on-surface-variant border-light-outline-variant hover:border-light-primary hover:text-light-primary'
                    }`}
                  >
                    {spec.role}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2">
              <div className="p-3.5 rounded-md bg-light-surface-container-low border border-light-outline-variant/60">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Leads
                </span>
                <p className="font-title text-title-md text-light-on-surface mt-1">
                  {inspectedSpec.permissions.leads}
                </p>
              </div>
              <div className="p-3.5 rounded-md bg-light-surface-container-low border border-light-outline-variant/60">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Opps &amp; Quotes
                </span>
                <p className="font-title text-title-md text-light-on-surface mt-1">
                  {inspectedSpec.permissions.oppsAndQuotes}
                </p>
              </div>
              <div className="p-3.5 rounded-md bg-light-surface-container-low border border-light-outline-variant/60">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Orders &amp; Invoices
                </span>
                <p className="font-title text-title-md text-light-on-surface mt-1">
                  {inspectedSpec.permissions.ordersAndInvoices}
                </p>
              </div>
              <div className="p-3.5 rounded-md bg-light-surface-container-low border border-light-outline-variant/60">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Earned Revenue
                </span>
                <p className="font-title text-title-md text-light-on-surface mt-1">
                  {inspectedSpec.permissions.earnedRevenue}
                </p>
              </div>
              <div className="p-3.5 rounded-md bg-blue-soft border border-light-outline-variant">
                <span className="font-label text-label-sm text-light-primary">
                  Admin &amp; Audit
                </span>
                <p className="font-title text-title-md text-light-primary mt-1">
                  {inspectedSpec.permissions.adminAndAudit}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. PRICING / DEPLOYMENT PLANS */}
      <section
        id="plans"
        className="py-section bg-light-surface-container-lowest border-t border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col gap-gutter-xl">
          <div className="text-center max-w-2xl mx-auto flex flex-col gap-gutter-sm">
            <h2 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface">
              Deployment Plans
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant">
              Start with core lead-to-cash governance or deploy with partner collaboration and
              configurable enterprise branding.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            <article className="bg-light-surface border border-light-outline-variant rounded-xl p-8 flex flex-col justify-between gap-gutter-lg">
              <div className="flex flex-col gap-gutter-md">
                <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                  INDIVIDUAL &amp; GROWTH
                </span>
                <h3 className="font-headline text-headline-md text-light-on-surface">
                  DeX Sales Core
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Complete 6-stage path from Leads to Earned Revenue with rule-based lead scoring
                  and branded PDFs.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleChoosePlan('DeX Sales Core')}
                className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-lg hover:border-light-primary transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                Choose Plan
              </button>
            </article>

            {/* Solid Royal Blue Recommended Card */}
            <article className="bg-light-primary text-light-on-primary rounded-xl p-8 shadow-lg flex flex-col justify-between gap-gutter-lg">
              <div className="flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-light-inverse-primary uppercase">
                    RECOMMENDED
                  </span>
                  <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                    Partner Ready
                  </span>
                </div>
                <h3 className="font-headline text-headline-md text-light-on-primary">
                  DeX Sales Business
                </h3>
                <p className="font-body text-body-md text-light-inverse-on-surface">
                  Multi-team collaboration, Partner Viewer &amp; Partner Admin roles, 13-month
                  Activity Reports, and CSV/Excel exports.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleChoosePlan('DeX Sales Business')}
                className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-light-surface-container-lowest text-light-primary font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                Choose Plan
              </button>
            </article>

            <article className="bg-light-surface border border-light-outline-variant rounded-xl p-8 flex flex-col justify-between gap-gutter-lg">
              <div className="flex flex-col gap-gutter-md">
                <span className="font-label text-label-sm text-light-secondary uppercase">
                  SCALE
                </span>
                <h3 className="font-headline text-headline-md text-light-on-surface">
                  DeX Sales Enterprise
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Configurable deployment branding, custom PDF templates, dedicated SLA, and full
                  audit integration.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleChoosePlan('DeX Sales Enterprise')}
                className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-lg hover:border-light-primary transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                Choose Plan
              </button>
            </article>
          </div>
        </div>
      </section>

      {/* 8. START A CONVERSATION */}
      <section
        id="contact"
        className="py-section bg-light-surface colakin-dot-grid colakin-hero-glow border-t border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col gap-gutter-xl">
          <div className="text-center max-w-3xl mx-auto flex flex-col gap-gutter-sm">
            <span className="font-label text-label-sm text-light-primary uppercase">
              START A CONVERSATION
            </span>
            <h2 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface text-balance">
              Turn your B2B workflow into a{' '}
              <span className="text-light-primary">DeX Sales</span> delivery plan
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant">
              Tell us what you are solving, or schedule a focused 30-minute conversation with the
              Colakin team.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
            {contactSubmitted ? (
              <div className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-8 shadow-sm flex flex-col items-center justify-center text-center gap-gutter-md">
                <div className="w-12 h-12 rounded-full bg-success-container text-success flex items-center justify-center">
                  <span className="material-symbols-outlined text-[28px]">check_circle</span>
                </div>
                <h3 className="font-headline text-headline-md text-light-on-surface">
                  Enquiry Submitted for Manager Triage
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
                  Thank you, <strong>{contactName}</strong>. Your enquiry for{' '}
                  <strong>{selectedPlan}</strong> has been logged for{' '}
                  <strong>{contactOrg || contactEmail}</strong>. Our Colakin team will respond at{' '}
                  <strong>{contactEmail}</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setContactSubmitted(false);
                    setContactNotes('');
                  }}
                  className="px-5 py-2.5 rounded-md border border-light-outline-variant font-label text-label-lg text-light-primary hover:border-light-primary cursor-pointer"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmitContact}
                className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 sm:p-8 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-gutter-md"
              >
                <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-headline text-headline-md text-light-on-surface">
                      Get started today
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                      Tell us about your B2B sales process.
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-blue-soft text-light-primary font-label text-label-sm">
                    Plan: {selectedPlan}
                  </span>
                </div>

                {contactError && (
                  <div className="sm:col-span-2 p-3 rounded-md bg-light-error-container text-light-on-error-container text-body-sm font-medium">
                    {contactError}
                  </div>
                )}

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="contact-name" className="font-label text-label-sm text-light-on-surface">
                    Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Priya Nair"
                    className="rounded-md border border-light-outline-variant bg-light-surface px-4 py-2.5 text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="contact-email" className="font-label text-label-sm text-light-on-surface">
                    Email address *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="priya@company.com"
                    className="rounded-md border border-light-outline-variant bg-light-surface px-4 py-2.5 text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="contact-org" className="font-label text-label-sm text-light-on-surface">
                    Company name
                  </label>
                  <input
                    id="contact-org"
                    type="text"
                    value={contactOrg}
                    onChange={(e) => setContactOrg(e.target.value)}
                    placeholder="Apex Financial Group"
                    className="rounded-md border border-light-outline-variant bg-light-surface px-4 py-2.5 text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="contact-phone" className="font-label text-label-sm text-light-on-surface">
                    Phone number *
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+1 415 555 0142"
                    className="rounded-md border border-light-outline-variant bg-light-surface px-4 py-2.5 text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>

                <div className="sm:col-span-2 flex flex-col gap-1.5">
                  <label htmlFor="contact-notes" className="font-label text-label-sm text-light-on-surface">
                    Tell us about your challenge *
                  </label>
                  <textarea
                    id="contact-notes"
                    rows={3}
                    value={contactNotes}
                    onChange={(e) => setContactNotes(e.target.value)}
                    placeholder="Share your lead-to-cash workflow, team structure, or partner needs..."
                    className="rounded-md border border-light-outline-variant bg-light-surface px-4 py-2.5 text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>

                <div className="sm:col-span-2 pt-2">
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-gutter-sm px-6 py-3 rounded-md bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change cursor-pointer"
                  >
                    <span className="font-label text-label-lg">Send message</span>
                  </button>
                </div>
              </form>
            )}

            <div className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 sm:p-8 shadow-sm flex flex-col justify-between gap-gutter-lg">
              <div className="flex flex-col gap-gutter-md">
                <span className="font-label text-label-sm text-light-secondary uppercase">
                  30-MINUTE DISCOVERY SESSION
                </span>
                <h3 className="font-headline text-headline-md text-light-on-surface">
                  Schedule a DeX Sales strategy call
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  Discuss your B2B sales governance requirements and see how DeX Sales connects
                  Leads, Opportunities, Quotes, Orders, Invoices, and Earned Revenue.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenDemo(selectedPlan)}
                className="w-full inline-flex items-center justify-center gap-gutter-sm px-6 py-3 rounded-md bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                <span className="font-label text-label-lg">Schedule a strategy call</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
