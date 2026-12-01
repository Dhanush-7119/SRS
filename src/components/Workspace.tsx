import React, { useMemo, useState } from 'react';
import { ROLES_ORDER, SKU_CATALOG, STAGE_PROBABILITY } from '../data/initialData';
import {
  AuditLogEntry,
  BantState,
  CalendarEvent,
  Invoice,
  Lead,
  LeadTemperature,
  Opportunity,
  OpportunityStage,
  Quote,
  RevenueEntry,
  RoleTier,
  SalesOrder,
  WorkspaceTab,
} from '../types/dex';
import { calcQuoteTotal } from './Modals';

interface WorkspaceProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  onBackToSite: () => void;
  currentRole: RoleTier;
  currentActor: string;
  onChangeRole: (role: RoleTier) => void;
  leads: Lead[];
  opportunities: Opportunity[];
  quotes: Quote[];
  orders: SalesOrder[];
  invoices: Invoice[];
  revenueEntries: RevenueEntry[];
  calendarEvents: CalendarEvent[];
  auditLogs: AuditLogEntry[];
  onAddLead: (lead: Omit<Lead, 'id'>) => { ok: boolean; error?: string };
  onToggleBant: (leadId: string, key: keyof BantState) => void;
  onConvertLead: (leadId: string) => string | null;
  onAdvanceOppStage: (oppId: string, stage: OpportunityStage) => void;
  onCreateQuoteForOpp: (oppId: string) => void;
  onUpdateQuoteDiscount: (quoteId: string, itemId: string, discountPct: number) => string | null;
  onAddQuoteSku: (quoteId: string, sku: string) => void;
  onPreviewPdf: (quote: Quote) => void;
  onConvertQuoteToOrder: (quoteId: string, poNumber: string) => string | null;
  onDispatchOrderWebhook: (orderId: string) => void;
  onCreateInvoiceFromOrder: (orderId: string) => string | null;
  onRecordPayment: (invoiceId: string, amount: number, method: string) => string | null;
  onVoidInvoice: (invoiceId: string) => string | null;
  onAddCalendarEvent: (evt: Omit<CalendarEvent, 'id'>) => string | null;
  onLogAudit: (action: string, entity: string) => void;
}

const SIDEBAR_ITEMS: { id: WorkspaceTab; label: string; icon: string }[] = [
  { id: 'leads', label: 'Leads & Orgs', icon: 'person_search' },
  { id: 'opportunities', label: 'Opportunities', icon: 'trending_up' },
  { id: 'quotes', label: 'Quotes & PDFs', icon: 'request_quote' },
  { id: 'orders', label: 'Sales Orders', icon: 'assignment_turned_in' },
  { id: 'invoices', label: 'Invoices', icon: 'receipt_long' },
  { id: 'revenue', label: 'Earned Revenue', icon: 'payments' },
  { id: 'calendar', label: 'Schedule', icon: 'calendar_month' },
  { id: 'governance', label: 'Governance & Audit', icon: 'admin_panel_settings' },
];

export const Workspace: React.FC<WorkspaceProps> = ({
  activeTab,
  onSelectTab,
  onBackToSite,
  currentRole,
  currentActor,
  onChangeRole,
  leads,
  opportunities,
  quotes,
  orders,
  invoices,
  revenueEntries,
  calendarEvents,
  auditLogs,
  onAddLead,
  onToggleBant,
  onConvertLead,
  onAdvanceOppStage,
  onCreateQuoteForOpp,
  onUpdateQuoteDiscount,
  onAddQuoteSku,
  onPreviewPdf,
  onConvertQuoteToOrder,
  onDispatchOrderWebhook,
  onCreateInvoiceFromOrder,
  onRecordPayment,
  onVoidInvoice,
  onAddCalendarEvent,
  onLogAudit,
}) => {
  const [leadSearch, setLeadSearch] = useState('');
  const [tempFilter, setTempFilter] = useState<'ALL' | LeadTemperature>('ALL');
  const [showAddLead, setShowAddLead] = useState(false);
  const [newCompany, setNewCompany] = useState('');
  const [newDomain, setNewDomain] = useState('');
  const [newContact, setNewContact] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newEstValue, setNewEstValue] = useState('120000');
  const [leadNotice, setLeadNotice] = useState<string | null>(null);

  const [selectedQuoteId, setSelectedQuoteId] = useState<string>(quotes[0]?.id ?? '');
  const [quoteNotice, setQuoteNotice] = useState<string | null>(null);
  const [poInput, setPoInput] = useState('PO-APEX-2026-209');
  const [selectedSkuToAdd, setSelectedSkuToAdd] = useState(SKU_CATALOG[0].sku);

  const [paymentAmounts, setPaymentAmounts] = useState<Record<string, string>>({});
  const [orderNotice, setOrderNotice] = useState<string | null>(null);
  const [invoiceNotice, setInvoiceNotice] = useState<string | null>(null);

  const [evtTitle, setEvtTitle] = useState('');
  const [evtCompany, setEvtCompany] = useState('Apex Financial Group');
  const [evtDate, setEvtDate] = useState('2026-12-02');
  const [evtTime, setEvtTime] = useState('10:00');
  const [evtType, setEvtType] = useState<CalendarEvent['type']>('Pilot Review');
  const [calendarError, setCalendarError] = useState<string | null>(null);

  const [govNotice, setGovNotice] = useState<string | null>(null);

  const isReadOnly = currentRole === 'Viewer' || currentRole === 'Partner Viewer';
  const activeQuote = quotes.find((q) => q.id === selectedQuoteId) ?? quotes[0];

  const filteredLeads = useMemo(() => {
    return leads.filter((l) => {
      const matchesTemp = tempFilter === 'ALL' || l.temperature === tempFilter;
      const q = leadSearch.trim().toLowerCase();
      const matchesQuery =
        !q ||
        l.company.toLowerCase().includes(q) ||
        l.domain.toLowerCase().includes(q) ||
        l.contactName.toLowerCase().includes(q);
      return matchesTemp && matchesQuery;
    });
  }, [leads, tempFilter, leadSearch]);

  const pipelineMetrics = useMemo(() => {
    const gross = opportunities.reduce((sum, o) => sum + o.grossValue, 0);
    const weighted = opportunities.reduce(
      (sum, o) => sum + Math.round((o.grossValue * o.probability) / 100),
      0,
    );
    return { gross, weighted };
  }, [opportunities]);

  const totalEarnedRevenue = useMemo(
    () => revenueEntries.reduce((sum, r) => sum + r.amount, 0),
    [revenueEntries],
  );
  const totalInvoiced = useMemo(
    () => invoices.filter((i) => i.status !== 'Voided').reduce((sum, i) => sum + i.totalAmount, 0),
    [invoices],
  );

  const submitNewLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompany.trim() || !newDomain.trim() || !newContact.trim()) {
      setLeadNotice('Company name, domain, and primary contact are required.');
      return;
    }
    const res = onAddLead({
      company: newCompany.trim(),
      domain: newDomain.trim().toLowerCase(),
      title: `${newCompany.trim()} — Pilot / POC`,
      summary: 'New governed prospect anchored with mandatory Next Action.',
      contactName: newContact.trim(),
      contactTitle: 'VP Operations',
      contactEmail: newEmail.trim() || `contact@${newDomain.trim().toLowerCase()}`,
      owner: `${currentActor} (${currentRole})`,
      stageStatus: 'Prospect',
      score: 65,
      temperature: 'Hot',
      estimatedValue: Number(newEstValue) || 120000,
      nextAction: 'Schedule Discovery Demo',
      nextActionDue: 'Due Dec 09',
      managerOutcomeNote: 'Awaiting initial discovery session.',
      ruleTag: 'FR-LD-002 • Mandatory Next Action',
      bant: { budget: true, authority: false, need: true, timing: false },
      verifiedDomain: true,
      lastSignal: 'Domain Verified (+15) • Stage: Prospect (+50)',
    });
    if (!res.ok) {
      setLeadNotice(res.error ?? 'Duplicate check failed.');
      return;
    }
    setLeadNotice(null);
    setNewCompany('');
    setNewDomain('');
    setNewContact('');
    setNewEmail('');
    setShowAddLead(false);
  };

  const exportCsv = () => {
    const header = ['Audit ID', 'Timestamp', 'Actor', 'Role', 'Action', 'Entity', 'Checksum'];
    const rows = auditLogs.map((a) => [
      a.id,
      a.timestamp,
      a.actor,
      a.role,
      `"${a.action.replace(/"/g, '""')}"`,
      a.entity,
      a.checksum,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'dex-sales-audit-log.csv';
    link.click();
    URL.revokeObjectURL(url);
    onLogAudit('Exported Immutable CSV Audit Log', 'AUDIT-EXPORT');
    setGovNotice('CSV audit log downloaded and logged to immutable trail.');
  };

  return (
    <div className="min-h-[calc(100vh-80px)] bg-light-surface">
      {/* Top CRM Context Bar */}
      <div className="bg-light-surface-container-lowest border-b border-light-outline-variant px-4 sm:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 text-body-sm font-label font-semibold text-light-primary hover:underline cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              Back to Website
            </button>
            <span className="text-light-outline-variant">|</span>
            <div className="flex items-center gap-2">
              <span className="font-headline text-title-md text-light-on-surface">
                DeX Sales Live CRM Mockup
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-soft text-light-primary font-mono text-xs">
                6-Stage Path
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor="rbac-role-select"
              className="font-label text-label-sm text-light-on-surface-variant uppercase"
            >
              Active Role ({ROLES_ORDER.length} Tiers):
            </label>
            <select
              id="rbac-role-select"
              value={currentRole}
              onChange={(e) => onChangeRole(e.target.value as RoleTier)}
              className="px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-low font-label text-label-sm text-light-primary focus:outline-none focus:border-light-primary cursor-pointer"
            >
              {ROLES_ORDER.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Split Workspace Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar */}
        <aside className="lg:col-span-3 bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-3 shadow-sm lg:sticky lg:top-24">
          <p className="px-3 pt-2 pb-2 font-label text-label-sm uppercase text-light-on-surface-variant">
            Sales Path Modules
          </p>
          <nav className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-1" aria-label="Workspace modules">
            {SIDEBAR_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-md font-label text-label-lg transition-colors text-left cursor-pointer ${
                    active
                      ? 'bg-light-primary text-light-on-primary shadow-sm'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-4 p-3.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant space-y-2 text-body-sm">
            <div className="flex justify-between">
              <span className="text-light-on-surface-variant">Weighted Pipe</span>
              <span className="font-mono font-semibold text-light-primary tabular-nums">
                ${pipelineMetrics.weighted.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-light-on-surface-variant">Earned Revenue</span>
              <span className="font-mono font-semibold text-success tabular-nums">
                ${totalEarnedRevenue.toLocaleString()}
              </span>
            </div>
          </div>
        </aside>

        {/* Active Module Viewport */}
        <div className="lg:col-span-9 space-y-6">
          {/* 1. LEADS */}
          {activeTab === 'leads' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-headline text-headline-lg text-light-on-surface">
                    Leads &amp; Organisations
                  </h1>
                  <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
                    Duplicate-checked intake with Manager qualification gate (FR-LD-008) &amp;
                    0–100 scoring.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isReadOnly}
                  onClick={() => setShowAddLead((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-light-primary hover:bg-light-primary-container disabled:opacity-50 text-light-on-primary font-label text-label-lg cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">add</span>
                  New Lead
                </button>
              </div>

              {leadNotice && (
                <div className="p-3.5 rounded-lg bg-light-error-container text-light-on-error-container text-body-sm font-medium">
                  {leadNotice}
                </div>
              )}

              {showAddLead && (
                <form
                  onSubmit={submitNewLead}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 space-y-4 shadow-sm"
                >
                  <h3 className="font-headline text-headline-sm text-light-on-surface">
                    Create Governed Lead (Try &ldquo;apexfinancial.com&rdquo; to test duplicate lock)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <input
                      type="text"
                      value={newCompany}
                      onChange={(e) => setNewCompany(e.target.value)}
                      placeholder="Organisation Name *"
                      className="px-3.5 py-2.5 rounded-md border border-light-outline-variant bg-light-surface text-body-md"
                    />
                    <input
                      type="text"
                      value={newDomain}
                      onChange={(e) => setNewDomain(e.target.value)}
                      placeholder="Domain (e.g. apexfinancial.com) *"
                      className="px-3.5 py-2.5 rounded-md border border-light-outline-variant bg-light-surface text-body-md"
                    />
                    <input
                      type="text"
                      value={newContact}
                      onChange={(e) => setNewContact(e.target.value)}
                      placeholder="Primary Contact *"
                      className="px-3.5 py-2.5 rounded-md border border-light-outline-variant bg-light-surface text-body-md"
                    />
                    <input
                      type="email"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      placeholder="Contact Email"
                      className="px-3.5 py-2.5 rounded-md border border-light-outline-variant bg-light-surface text-body-md"
                    />
                    <input
                      type="number"
                      value={newEstValue}
                      onChange={(e) => setNewEstValue(e.target.value)}
                      placeholder="Estimated Deal Value ($)"
                      className="px-3.5 py-2.5 rounded-md border border-light-outline-variant bg-light-surface text-body-md"
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="flex-1 px-4 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg cursor-pointer"
                      >
                        Create Lead
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddLead(false)}
                        className="px-3 py-2.5 rounded-md border border-light-outline-variant text-light-on-surface-variant font-label text-label-sm cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {/* Search & Temperature Filter */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-light-surface-container-lowest p-4 rounded-xl border border-light-outline-variant">
                <input
                  type="text"
                  value={leadSearch}
                  onChange={(e) => setLeadSearch(e.target.value)}
                  placeholder="Search organisation, domain, or primary contact..."
                  className="flex-1 min-w-[220px] px-3.5 py-2 rounded-md border border-light-outline-variant bg-light-surface text-body-md focus:outline-none focus:border-light-primary"
                />
                <div className="flex items-center gap-1.5">
                  {(['ALL', 'Hot', 'Warm', 'Cold'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTempFilter(t)}
                      className={`px-3 py-1.5 rounded-md font-label text-label-sm cursor-pointer ${
                        tempFilter === t
                          ? 'bg-light-primary text-light-on-primary'
                          : 'bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                {filteredLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-6 shadow-sm space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-mono-md text-light-primary">
                            {lead.id}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-label text-label-sm tabular-nums ${
                              lead.temperature === 'Hot'
                                ? 'bg-gold-soft text-light-secondary'
                                : lead.temperature === 'Warm'
                                  ? 'bg-blue-soft text-light-primary'
                                  : 'bg-light-surface-container text-light-on-surface-variant'
                            }`}
                          >
                            {lead.temperature} • {lead.score} pts
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container-low text-light-on-surface-variant font-label text-label-sm">
                            {lead.stageStatus}
                          </span>
                        </div>
                        <h3 className="font-headline text-headline-sm text-light-on-surface mt-1.5">
                          {lead.title}
                        </h3>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {lead.contactName} ({lead.contactTitle}) • {lead.domain} • Next:{' '}
                          <strong className="text-light-on-surface">
                            {lead.nextAction} ({lead.nextActionDue})
                          </strong>
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="font-headline text-headline-sm text-light-primary tabular-nums">
                          ${lead.estimatedValue.toLocaleString()}
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {lead.owner}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-light-outline-variant">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-label text-label-sm uppercase text-light-on-surface-variant mr-1">
                          Qualification Gates:
                        </span>
                        {(['budget', 'authority', 'need', 'timing'] as (keyof BantState)[]).map(
                          (key) => {
                            const passed = lead.bant[key];
                            return (
                              <button
                                key={key}
                                type="button"
                                disabled={isReadOnly || !!lead.convertedToOppId}
                                onClick={() => onToggleBant(lead.id, key)}
                                className={`px-2.5 py-1 rounded text-xs font-label font-semibold capitalize border cursor-pointer disabled:opacity-60 ${
                                  passed
                                    ? 'bg-success-container text-success border-success/30'
                                    : 'bg-light-surface text-light-on-surface-variant border-light-outline-variant'
                                }`}
                              >
                                {passed ? '✓ ' : ''}
                                {key}
                              </button>
                            );
                          },
                        )}
                      </div>

                      {lead.convertedToOppId ? (
                        <button
                          type="button"
                          onClick={() => onSelectTab('opportunities')}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-success-container text-success font-label text-label-sm cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[15px]">lock</span>
                          Read-Only • Opened {lead.convertedToOppId}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            const err = onConvertLead(lead.id);
                            setLeadNotice(err);
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-light-primary hover:bg-light-primary-container text-light-on-primary font-label text-label-sm cursor-pointer"
                        >
                          Qualify &amp; Open Opportunity
                          <span className="material-symbols-outlined text-[15px]">
                            arrow_forward
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 2. OPPORTUNITIES */}
          {activeTab === 'opportunities' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-headline text-headline-lg text-light-on-surface">
                    Opportunity Pipeline
                  </h1>
                  <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
                    Stage progression recalculates weighted forecast automatically.
                  </p>
                </div>
                <div className="flex gap-3">
                  <div className="px-4 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant">
                    <p className="font-label text-label-sm uppercase text-light-on-surface-variant">
                      Gross Value
                    </p>
                    <p className="font-headline text-title-md text-light-on-surface tabular-nums">
                      ${pipelineMetrics.gross.toLocaleString()}
                    </p>
                  </div>
                  <div className="px-4 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant">
                    <p className="font-label text-label-sm uppercase text-light-primary">
                      Weighted EV
                    </p>
                    <p className="font-headline text-title-md text-light-primary tabular-nums">
                      ${pipelineMetrics.weighted.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {opportunities.map((opp) => {
                  const weighted = Math.round((opp.grossValue * opp.probability) / 100);
                  return (
                    <div
                      key={opp.id}
                      className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-6 shadow-sm space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-mono-md text-light-primary">
                              {opp.id}
                            </span>
                            <span className="font-mono text-xs text-light-outline">
                              ← {opp.leadId}
                            </span>
                          </div>
                          <h3 className="font-headline text-headline-sm text-light-on-surface mt-1">
                            {opp.title}
                          </h3>
                          <p className="font-body text-body-sm text-light-on-surface-variant">
                            {opp.company} • Owner: {opp.owner} • Close: {opp.expectedClose}
                          </p>
                        </div>
                        <div className="text-right tabular-nums">
                          <p className="font-headline text-headline-sm text-light-on-surface">
                            ${opp.grossValue.toLocaleString()}.00
                          </p>
                          <p className="font-mono text-mono-md text-light-primary">
                            Weighted ({opp.probability}%): ${weighted.toLocaleString()}.00
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-light-outline-variant">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {(Object.keys(STAGE_PROBABILITY) as OpportunityStage[]).map((stage) => {
                            const active = opp.stage === stage;
                            return (
                              <button
                                key={stage}
                                type="button"
                                disabled={isReadOnly}
                                onClick={() => onAdvanceOppStage(opp.id, stage)}
                                className={`px-3 py-1.5 rounded-md font-label text-label-sm border cursor-pointer disabled:opacity-60 ${
                                  active
                                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                                    : 'bg-light-surface-container-low text-light-on-surface-variant border-light-outline-variant hover:border-light-primary'
                                }`}
                              >
                                {stage} ({STAGE_PROBABILITY[stage]}%)
                              </button>
                            );
                          })}
                        </div>

                        {opp.quoteId ? (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedQuoteId(opp.quoteId!);
                              onSelectTab('quotes');
                            }}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-blue-soft text-light-primary font-label text-label-sm cursor-pointer"
                          >
                            Inspect Quote {opp.quoteId} →
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={isReadOnly}
                            onClick={() => onCreateQuoteForOpp(opp.id)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-light-primary hover:bg-light-primary-container disabled:opacity-50 text-light-on-primary font-label text-label-sm cursor-pointer"
                          >
                            Generate Priced Quote
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. QUOTES */}
          {activeTab === 'quotes' && activeQuote && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-headline text-headline-lg text-light-on-surface">
                    Quotes &amp; Branded PDFs
                  </h1>
                  <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
                    Immutable catalogue line snapshots with role-enforced discount caps.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {quotes.map((q) => (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        setSelectedQuoteId(q.id);
                        setQuoteNotice(null);
                      }}
                      className={`px-3.5 py-2 rounded-md font-mono text-mono-md border cursor-pointer ${
                        activeQuote.id === q.id
                          ? 'bg-light-primary text-light-on-primary border-light-primary'
                          : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant'
                      }`}
                    >
                      {q.id}
                    </button>
                  ))}
                </div>
              </div>

              {quoteNotice && (
                <div className="p-3.5 rounded-lg bg-light-error-container text-light-on-error-container text-body-sm font-medium">
                  {quoteNotice}
                </div>
              )}

              <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-6 shadow-sm space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-light-outline-variant">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-mono-md text-light-primary">
                        {activeQuote.id} • {activeQuote.revision}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-gold-soft text-light-secondary font-label text-label-sm">
                        {activeQuote.status}
                      </span>
                    </div>
                    <h3 className="font-headline text-headline-md text-light-on-surface mt-1">
                      {activeQuote.company}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => onPreviewPdf(activeQuote)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary text-light-primary font-label text-label-sm cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[17px]">picture_as_pdf</span>
                    Preview Branded PDF
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-body-sm">
                    <thead>
                      <tr className="border-b border-light-outline-variant text-light-on-surface-variant font-label text-label-sm uppercase">
                        <th className="py-2.5">SKU</th>
                        <th className="py-2.5">Line Item Snapshot</th>
                        <th className="py-2.5 text-right">Unit Price</th>
                        <th className="py-2.5 text-right">Discount %</th>
                        <th className="py-2.5 text-right">Line Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant/60 tabular-nums">
                      {activeQuote.items.map((item) => {
                        const net = item.qty * item.unitPrice * (1 - item.discountPct / 100);
                        return (
                          <tr key={item.id}>
                            <td className="py-3 font-mono text-light-primary">{item.sku}</td>
                            <td className="py-3 font-medium text-light-on-surface">{item.name}</td>
                            <td className="py-3 text-right font-mono">
                              ${item.unitPrice.toLocaleString()}.00
                            </td>
                            <td className="py-3 text-right">
                              <input
                                type="number"
                                min={0}
                                max={40}
                                disabled={isReadOnly || !!activeQuote.orderId}
                                value={item.discountPct}
                                onChange={(e) => {
                                  const err = onUpdateQuoteDiscount(
                                    activeQuote.id,
                                    item.id,
                                    Number(e.target.value),
                                  );
                                  setQuoteNotice(err);
                                }}
                                className="w-16 text-right px-2 py-1 rounded border border-light-outline-variant bg-light-surface font-mono"
                              />
                            </td>
                            <td className="py-3 text-right font-mono font-semibold">
                              ${net.toLocaleString()}.00
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {!activeQuote.orderId && !isReadOnly && (
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <select
                      value={selectedSkuToAdd}
                      onChange={(e) => setSelectedSkuToAdd(e.target.value)}
                      className="px-3.5 py-2 rounded-md border border-light-outline-variant bg-light-surface text-body-sm"
                    >
                      {SKU_CATALOG.map((s) => (
                        <option key={s.sku} value={s.sku}>
                          {s.sku} — {s.name} (${s.unitPrice.toLocaleString()})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => onAddQuoteSku(activeQuote.id, selectedSkuToAdd)}
                      className="px-4 py-2 rounded-md bg-light-surface-container-low hover:bg-light-surface-container border border-light-outline-variant font-label text-label-sm text-light-on-surface cursor-pointer"
                    >
                      + Add Catalogue Line
                    </button>
                  </div>
                )}

                <div className="bg-light-surface-container-low border border-light-outline-variant p-5 rounded-lg flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-label text-label-sm uppercase text-light-on-surface-variant">
                      Quote Total (USD)
                    </p>
                    <p className="font-headline text-headline-md text-light-primary tabular-nums">
                      ${calcQuoteTotal(activeQuote).toLocaleString()}.00
                    </p>
                  </div>

                  {activeQuote.orderId ? (
                    <button
                      type="button"
                      onClick={() => onSelectTab('orders')}
                      className="px-4 py-2.5 rounded-md bg-success-container text-success font-label text-label-sm cursor-pointer"
                    >
                      Order Committed: {activeQuote.orderId} →
                    </button>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={poInput}
                        onChange={(e) => setPoInput(e.target.value)}
                        placeholder="Customer PO #"
                        className="px-3.5 py-2 rounded-md border border-light-outline-variant bg-white font-mono text-mono-md"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const err = onConvertQuoteToOrder(activeQuote.id, poInput);
                          setQuoteNotice(err);
                        }}
                        className="px-4 py-2.5 rounded-md bg-light-primary hover:bg-light-primary-container text-light-on-primary font-label text-label-sm cursor-pointer"
                      >
                        Accept &amp; Create Order
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 4. ORDERS */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-headline text-headline-lg text-light-on-surface">
                  Sales Orders (SO)
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
                  Created once from an Accepted quote, marking the opportunity Won at 100%.
                </p>
              </div>

              {orderNotice && (
                <div className="p-3.5 rounded-lg bg-light-error-container text-light-on-error-container text-body-sm font-medium">
                  {orderNotice}
                </div>
              )}

              <div className="space-y-4">
                {orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-6 shadow-sm space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-mono-md text-light-primary">
                            {ord.id}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-success-container text-success font-label text-label-sm">
                            {ord.status}
                          </span>
                        </div>
                        <h3 className="font-headline text-headline-sm text-light-on-surface mt-1">
                          {ord.company}
                        </h3>
                        <p className="font-mono text-xs text-light-on-surface-variant">
                          Source: {ord.quoteId} ({ord.quoteRevision}) • PO: {ord.poNumber}
                        </p>
                      </div>
                      <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
                        ${ord.totalAmount.toLocaleString()}.00
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-light-outline-variant">
                      <button
                        type="button"
                        disabled={isReadOnly}
                        onClick={() => onDispatchOrderWebhook(ord.id)}
                        className="px-4 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-low hover:border-light-primary text-light-on-surface font-label text-label-sm cursor-pointer disabled:opacity-50"
                      >
                        Mark Provisioned ({ord.webhooksDispatched} events)
                      </button>

                      {ord.invoiceId ? (
                        <button
                          type="button"
                          onClick={() => onSelectTab('invoices')}
                          className="px-4 py-2 rounded-md bg-blue-soft text-light-primary font-label text-label-sm cursor-pointer"
                        >
                          Issued Invoice {ord.invoiceId} →
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            const err = onCreateInvoiceFromOrder(ord.id);
                            setOrderNotice(err);
                          }}
                          className="px-4 py-2 rounded-md bg-light-primary hover:bg-light-primary-container text-light-on-primary font-label text-label-sm cursor-pointer"
                        >
                          Issue Gap-Free Invoice
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. INVOICES */}
          {activeTab === 'invoices' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-headline text-headline-lg text-light-on-surface">
                  Gap-Free Invoicing
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
                  INV-yyyy-nnnn sequences never skip. Record cash payments to recognize Earned
                  Revenue.
                </p>
              </div>

              {invoiceNotice && (
                <div className="p-3.5 rounded-lg bg-light-error-container text-light-on-error-container text-body-sm font-medium">
                  {invoiceNotice}
                </div>
              )}

              <div className="space-y-4">
                {invoices.map((inv) => {
                  const balance = Math.max(0, inv.totalAmount - inv.collectedAmount);
                  const inputVal = paymentAmounts[inv.id] ?? String(balance);
                  return (
                    <div
                      key={inv.id}
                      className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-6 shadow-sm space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-mono-md text-light-primary">
                              {inv.id}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                                inv.status === 'Paid'
                                  ? 'bg-success-container text-success'
                                  : inv.status === 'Voided'
                                    ? 'bg-light-error-container text-light-on-error-container'
                                    : 'bg-gold-soft text-light-secondary'
                              }`}
                            >
                              {inv.status}
                            </span>
                          </div>
                          <h3 className="font-headline text-headline-sm text-light-on-surface mt-1">
                            {inv.company}
                          </h3>
                          <p className="font-body text-body-sm text-light-on-surface-variant">
                            Order: {inv.orderId} • {inv.paymentTerms} • Due {inv.dueDate}
                          </p>
                        </div>

                        <div className="grid grid-cols-3 gap-4 text-right tabular-nums">
                          <div>
                            <p className="font-label text-label-sm text-light-on-surface-variant">
                              Total
                            </p>
                            <p className="font-mono font-bold text-light-on-surface">
                              ${inv.totalAmount.toLocaleString()}
                            </p>
                          </div>
                          <div>
                            <p className="font-label text-label-sm text-success">Paid</p>
                            <p className="font-mono font-bold text-success">
                              ${inv.collectedAmount.toLocaleString()}
                            </p>
                          </div>
                          <div>
                            <p className="font-label text-label-sm text-light-on-surface-variant">
                              Balance
                            </p>
                            <p className="font-mono font-bold text-light-primary">
                              ${balance.toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </div>

                      {inv.status !== 'Voided' && (
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-light-outline-variant">
                          {balance > 0 ? (
                            <div className="flex flex-wrap items-center gap-2">
                              <input
                                type="number"
                                value={inputVal}
                                onChange={(e) =>
                                  setPaymentAmounts((prev) => ({
                                    ...prev,
                                    [inv.id]: e.target.value,
                                  }))
                                }
                                className="w-32 px-3 py-2 rounded-md border border-light-outline-variant bg-light-surface font-mono text-mono-md"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const err = onRecordPayment(
                                    inv.id,
                                    Number(inputVal),
                                    'Wire Transfer',
                                  );
                                  setInvoiceNotice(err);
                                }}
                                className="px-4 py-2 rounded-md bg-success text-white font-label text-label-sm hover:opacity-90 cursor-pointer"
                              >
                                Record Cash Payment
                              </button>
                            </div>
                          ) : (
                            <span className="font-label text-label-sm text-success">
                              ✓ Fully settled &amp; recognized on Cash Ledger
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              const err = onVoidInvoice(inv.id);
                              setInvoiceNotice(err);
                            }}
                            className="px-3.5 py-2 rounded-md border border-light-error/30 text-light-error hover:bg-light-error-container/40 font-label text-label-sm cursor-pointer"
                          >
                            Void Invoice
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 6. EARNED REVENUE */}
          {activeTab === 'revenue' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-headline text-headline-lg text-light-on-surface">
                  Cash-Basis Earned Revenue
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
                  Unpaid issued invoices never count as revenue (FR-IN-009). Recognized strictly on
                  recorded payment date.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-success-container border border-success/20 rounded-xl p-5">
                  <span className="font-label text-label-sm text-success uppercase">
                    Earned Revenue (Cash)
                  </span>
                  <p className="font-headline text-headline-md text-success tabular-nums mt-1">
                    ${totalEarnedRevenue.toLocaleString()}.00
                  </p>
                </div>
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5">
                  <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                    Invoiced Total
                  </span>
                  <p className="font-headline text-headline-md text-light-on-surface tabular-nums mt-1">
                    ${totalInvoiced.toLocaleString()}.00
                  </p>
                </div>
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5">
                  <span className="font-label text-label-sm text-light-primary uppercase">
                    Collection Rate
                  </span>
                  <p className="font-headline text-headline-md text-light-primary tabular-nums mt-1">
                    {totalInvoiced > 0
                      ? ((totalEarnedRevenue / totalInvoiced) * 100).toFixed(1)
                      : '0.0'}
                    %
                  </p>
                </div>
              </div>

              <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-6 shadow-sm overflow-x-auto">
                <table className="w-full text-left text-body-sm">
                  <thead>
                    <tr className="border-b border-light-outline-variant text-light-on-surface-variant font-label text-label-sm uppercase">
                      <th className="py-2.5">Receipt ID</th>
                      <th className="py-2.5">Invoice</th>
                      <th className="py-2.5">Organisation</th>
                      <th className="py-2.5">Payment Date</th>
                      <th className="py-2.5">Method</th>
                      <th className="py-2.5 text-right">Cash Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant/60 tabular-nums">
                    {revenueEntries.map((r) => (
                      <tr key={r.id}>
                        <td className="py-3 font-mono text-light-primary">{r.id}</td>
                        <td className="py-3 font-mono">{r.invoiceId}</td>
                        <td className="py-3 font-medium">{r.company}</td>
                        <td className="py-3 font-mono text-light-on-surface-variant">
                          {r.settledDate}
                        </td>
                        <td className="py-3 text-light-on-surface-variant">{r.method}</td>
                        <td className="py-3 text-right font-mono font-bold text-success">
                          +${r.amount.toLocaleString()}.00
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 7. SCHEDULE */}
          {activeTab === 'calendar' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-headline text-headline-lg text-light-on-surface">
                  Sales Schedule &amp; Clash Guard
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
                  Try booking 2026-12-02 at 10:00 to observe automated calendar clash protection.
                </p>
              </div>

              {calendarError && (
                <div className="p-3.5 rounded-lg bg-light-error-container text-light-on-error-container text-body-sm font-medium">
                  {calendarError}
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!evtTitle.trim()) {
                    setCalendarError('Session title is required.');
                    return;
                  }
                  const err = onAddCalendarEvent({
                    title: evtTitle.trim(),
                    company: evtCompany,
                    owner: currentActor,
                    date: evtDate,
                    timeSlot: evtTime,
                    type: evtType,
                  });
                  setCalendarError(err);
                  if (!err) setEvtTitle('');
                }}
                className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
              >
                <input
                  type="text"
                  value={evtTitle}
                  onChange={(e) => setEvtTitle(e.target.value)}
                  placeholder="Session title *"
                  className="lg:col-span-2 px-3 py-2 rounded-md border border-light-outline-variant bg-light-surface text-body-sm"
                />
                <input
                  type="date"
                  value={evtDate}
                  onChange={(e) => setEvtDate(e.target.value)}
                  className="px-3 py-2 rounded-md border border-light-outline-variant bg-light-surface text-body-sm"
                />
                <select
                  value={evtTime}
                  onChange={(e) => setEvtTime(e.target.value)}
                  className="px-3 py-2 rounded-md border border-light-outline-variant bg-light-surface text-body-sm"
                >
                  <option value="10:00">10:00 UTC</option>
                  <option value="11:00">11:00 UTC</option>
                  <option value="14:00">14:00 UTC</option>
                  <option value="16:00">16:00 UTC</option>
                </select>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer"
                >
                  Schedule Slot
                </button>
                <div className="sm:col-span-2 lg:col-span-5 flex flex-wrap gap-2">
                  <select
                    value={evtCompany}
                    onChange={(e) => setEvtCompany(e.target.value)}
                    className="px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface text-body-sm"
                  >
                    {leads.map((l) => (
                      <option key={l.id} value={l.company}>
                        {l.company}
                      </option>
                    ))}
                  </select>
                  <select
                    value={evtType}
                    onChange={(e) => setEvtType(e.target.value as CalendarEvent['type'])}
                    className="px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface text-body-sm"
                  >
                    <option>Pilot Review</option>
                    <option>Discovery Demo</option>
                    <option>Proposal Sync</option>
                    <option>Onboarding</option>
                  </select>
                </div>
              </form>

              <div className="space-y-3">
                {calendarEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-5 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div>
                      <span className="px-2.5 py-0.5 rounded-full bg-blue-soft text-light-primary font-label text-label-sm">
                        {ev.type}
                      </span>
                      <h4 className="font-headline text-title-md text-light-on-surface mt-1">
                        {ev.title}
                      </h4>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {ev.company} • Owner: {ev.owner}
                      </p>
                    </div>
                    <span className="font-mono text-mono-md text-light-primary">
                      {ev.date} • {ev.timeSlot} UTC
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. GOVERNANCE & AUDIT */}
          {activeTab === 'governance' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-headline text-headline-lg text-light-on-surface">
                    Governance &amp; Audit Ledger
                  </h1>
                  <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
                    Every state change appends a timestamped, SHA-256 verifiable audit entry.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={exportCsv}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">download</span>
                  Export Audit CSV
                </button>
              </div>

              {govNotice && (
                <div className="p-3.5 rounded-lg bg-success-container text-success text-body-sm font-medium">
                  {govNotice}
                </div>
              )}

              <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-6 shadow-sm overflow-x-auto">
                <table className="w-full text-left text-body-sm">
                  <thead>
                    <tr className="border-b border-light-outline-variant text-light-on-surface-variant font-label text-label-sm uppercase">
                      <th className="py-2.5">Audit ID</th>
                      <th className="py-2.5">Timestamp</th>
                      <th className="py-2.5">Actor &amp; Role</th>
                      <th className="py-2.5">Action</th>
                      <th className="py-2.5">Entity</th>
                      <th className="py-2.5">Checksum</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant/60">
                    {auditLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="py-3 font-mono text-light-primary">{log.id}</td>
                        <td className="py-3 font-mono text-xs text-light-on-surface-variant">
                          {log.timestamp}
                        </td>
                        <td className="py-3">
                          <span className="font-semibold text-light-on-surface">{log.actor}</span>{' '}
                          <span className="px-2 py-0.5 rounded bg-blue-soft text-light-primary font-mono text-xs">
                            {log.role}
                          </span>
                        </td>
                        <td className="py-3">{log.action}</td>
                        <td className="py-3 font-mono text-light-primary">{log.entity}</td>
                        <td className="py-3 font-mono text-xs text-light-outline">
                          {log.checksum}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
