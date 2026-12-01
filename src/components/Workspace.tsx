import React, { useMemo, useState } from 'react';
import { SKU_CATALOG, STAGE_PROBABILITY } from '../data/initialData';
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
  onConvertLead: (leadId: string) => void;
  onAdvanceOppStage: (oppId: string, stage: OpportunityStage) => void;
  onCreateQuoteForOpp: (oppId: string) => void;
  onUpdateQuoteDiscount: (quoteId: string, itemId: string, discountPct: number) => string | null;
  onAddQuoteSku: (quoteId: string, sku: string) => void;
  onPreviewPdf: (quote: Quote) => void;
  onConvertQuoteToOrder: (quoteId: string, poNumber: string) => string | null;
  onDispatchOrderWebhook: (orderId: string) => void;
  onCreateInvoiceFromOrder: (orderId: string) => void;
  onRecordPayment: (invoiceId: string, amount: number, method: string) => string | null;
  onVoidInvoice: (invoiceId: string) => string | null;
  onAddCalendarEvent: (evt: Omit<CalendarEvent, 'id'>) => string | null;
  onLogAudit: (action: string, entity: string) => void;
}

const SIDEBAR_ITEMS: { id: WorkspaceTab; label: string; icon: string }[] = [
  { id: 'leads', label: 'Lead Hub', icon: 'filter_alt' },
  { id: 'opportunities', label: 'Opps Matrix', icon: 'monitoring' },
  { id: 'quotes', label: 'Commercial Quoting', icon: 'receipt_long' },
  { id: 'orders', label: 'Orders & Fulfilment', icon: 'inventory_2' },
  { id: 'invoices', label: 'Billing & Invoices', icon: 'payments' },
  { id: 'revenue', label: 'Earned Revenue', icon: 'account_balance' },
  { id: 'calendar', label: 'Calendar & Timeline', icon: 'calendar_month' },
  { id: 'governance', label: 'Governance & RBAC', icon: 'admin_panel_settings' },
];

const ROLES: RoleTier[] = [
  'Viewer',
  'BD User',
  'Account Exec',
  'Sales Manager',
  'Finance Controller',
  'Org Admin',
  'Super Admin',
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
  // Lead Hub local state
  const [leadSearch, setLeadSearch] = useState('');
  const [tempFilter, setTempFilter] = useState<'ALL' | LeadTemperature>('ALL');
  const [showAddLead, setShowAddLead] = useState(false);
  const [newCompany, setNewCompany] = useState('');
  const [newDomain, setNewDomain] = useState('');
  const [newContact, setNewContact] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newEstValue, setNewEstValue] = useState('120000');
  const [leadFormError, setLeadFormError] = useState('');

  // Quote local state
  const [selectedQuoteId, setSelectedQuoteId] = useState<string>(quotes[0]?.id ?? '');
  const [quoteNotice, setQuoteNotice] = useState<string | null>(null);
  const [poInput, setPoInput] = useState('PO-ENT-2026-441');
  const [selectedSkuToAdd, setSelectedSkuToAdd] = useState(SKU_CATALOG[0].sku);

  // Invoice local state
  const [paymentAmounts, setPaymentAmounts] = useState<Record<string, string>>({});
  const [invoiceNotice, setInvoiceNotice] = useState<string | null>(null);

  // Calendar local state
  const [evtTitle, setEvtTitle] = useState('');
  const [evtCompany, setEvtCompany] = useState('Acrocorp Technologies');
  const [evtDate, setEvtDate] = useState('2026-12-01');
  const [evtTime, setEvtTime] = useState('10:00');
  const [evtType, setEvtType] = useState<CalendarEvent['type']>('Pitch Call');
  const [calendarError, setCalendarError] = useState<string | null>(null);

  // Governance notice
  const [govNotice, setGovNotice] = useState<string | null>(null);

  const canWrite = currentRole !== 'Viewer';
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

  const totalRealized = useMemo(
    () => revenueEntries.reduce((sum, r) => sum + r.amount, 0),
    [revenueEntries],
  );

  const avgDso = useMemo(() => {
    if (revenueEntries.length === 0) return 0;
    return (
      revenueEntries.reduce((sum, r) => sum + r.dsoDays, 0) / revenueEntries.length
    ).toFixed(1);
  }, [revenueEntries]);

  const handleCreateLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWrite) {
      setLeadFormError('Viewer role is read-only. Switch to BD User or higher to create leads.');
      return;
    }
    if (!newCompany.trim() || !newDomain.trim() || !newContact.trim() || !newEmail.trim()) {
      setLeadFormError('All company, domain, and contact fields are required.');
      return;
    }
    const est = Math.max(10000, Number(newEstValue) || 100000);
    const result = onAddLead({
      company: newCompany.trim(),
      domain: newDomain.trim().toLowerCase(),
      summary: 'Enterprise Lead-to-Cash automation inquiry.',
      contactName: newContact.trim(),
      contactTitle: 'VP Revenue Operations',
      contactEmail: newEmail.trim().toLowerCase(),
      owner: currentActor,
      score: 75,
      temperature: 'WARM',
      estimatedValue: est,
      bant: { budget: true, authority: false, need: true, timing: true },
      budgetLabel: `$${est.toLocaleString()} / yr`,
      authorityLabel: 'VP RevOps',
      needLabel: 'Pipeline Governance',
      timingLabel: 'Q1 Evaluation',
      verifiedDomain: true,
      lastSignal: 'Inbound Form +15 (Just now)',
    });
    if (!result.ok) {
      setLeadFormError(result.error ?? 'Unable to create lead.');
      return;
    }
    setLeadFormError('');
    setNewCompany('');
    setNewDomain('');
    setNewContact('');
    setNewEmail('');
    setShowAddLead(false);
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWrite) {
      setCalendarError('Viewer role cannot schedule calendar events.');
      return;
    }
    if (!evtTitle.trim()) {
      setCalendarError('Please provide an event title.');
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
    if (err) {
      setCalendarError(err);
      return;
    }
    setCalendarError(null);
    setEvtTitle('');
  };

  const handleExportCsv = () => {
    if (currentRole === 'Viewer' || currentRole === 'BD User') {
      setGovNotice(
        `RBAC Blocked: Role "${currentRole}" cannot export organization-wide audit trails. Switch to Sales Manager or Super Admin.`,
      );
      return;
    }
    const rows = [
      ['ID', 'Timestamp', 'Actor', 'Role', 'Action', 'Entity', 'Checksum'],
      ...auditLogs.map((a) => [
        a.id,
        a.timestamp,
        a.actor,
        a.role,
        `"${a.action.replace(/"/g, '""')}"`,
        a.entity,
        a.checksum,
      ]),
    ]
      .map((r) => r.join(','))
      .join('\n');
    const blob = new Blob([rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'dex-sales-audit-trail.csv';
    link.click();
    URL.revokeObjectURL(url);
    onLogAudit('Exported Audit Trail CSV', 'ORG-AUDIT');
    setGovNotice('Audit trail CSV exported and logged to ledger.');
  };

  const currentTabMeta = SIDEBAR_ITEMS.find((i) => i.id === activeTab) ?? SIDEBAR_ITEMS[0];

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-slate-bg flex flex-col lg:flex-row">
      {/* Left Sidebar */}
      <aside className="w-full lg:w-64 bg-navy-canvas text-white shrink-0 border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col justify-between">
        <div className="p-4 space-y-6">
          <div className="flex items-center justify-between px-2">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-wider text-electric-blue font-semibold">
                Operating Console
              </p>
              <p className="text-sm font-bold text-white mt-0.5">DeX Lead-to-Cash</p>
            </div>
            <button
              type="button"
              onClick={onBackToSite}
              className="text-xs text-outline-variant hover:text-white cursor-pointer"
              title="Back to Overview"
            >
              Overview
            </button>
          </div>

          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0" aria-label="Workspace modules">
            {SIDEBAR_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer text-left ${
                    active
                      ? 'bg-primary-container text-white shadow-sm'
                      : 'text-outline-variant hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Active Role Switcher in Sidebar */}
        <div className="p-4 border-t border-white/10 space-y-2">
          <label htmlFor="role-switcher" className="block text-[10px] uppercase tracking-wider text-outline-variant font-bold">
            Active RBAC Role Tier
          </label>
          <select
            id="role-switcher"
            value={currentRole}
            onChange={(e) => onChangeRole(e.target.value as RoleTier)}
            className="w-full bg-white/10 border border-white/15 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-electric-blue cursor-pointer"
          >
            {ROLES.map((r) => (
              <option key={r} value={r} className="bg-navy-canvas text-white">
                {r}
              </option>
            ))}
          </select>
          <p className="text-[11px] text-outline-variant">
            Signed in: <span className="text-white font-medium">{currentActor}</span>
          </p>
        </div>
      </aside>

      {/* Main Workspace Viewport */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Workspace Top Breadcrumb Header */}
        <div className="bg-surface-container-lowest border-b border-slate-border px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-secondary">
            <button
              type="button"
              onClick={onBackToSite}
              className="hover:text-primary cursor-pointer font-medium"
            >
              DeX Sales
            </button>
            <span>/</span>
            <span className="font-semibold text-on-surface">{currentTabMeta.label}</span>
          </div>
          <div className="flex items-center gap-4 text-xs tabular-nums">
            <span className="text-secondary">
              Pipeline EV:{' '}
              <strong className="text-on-surface font-mono">
                ${pipelineMetrics.weighted.toLocaleString()}
              </strong>
            </span>
            <span className="text-secondary">
              Realized Cash:{' '}
              <strong className="text-emerald-700 font-mono">
                ${totalRealized.toLocaleString()}
              </strong>
            </span>
          </div>
        </div>

        {/* Module Body */}
        <div className="p-6 space-y-6">
          {/* 1. LEAD HUB */}
          {activeTab === 'leads' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl font-bold text-on-surface">DeX Lead Hub</h1>
                  <p className="text-xs text-secondary mt-0.5">
                    BANT qualification gating with live company domain duplicate prevention.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddLead((prev) => !prev);
                    setLeadFormError('');
                  }}
                  className="px-4 py-2 rounded-lg bg-primary-container hover:bg-royal-blue-dark text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">add</span>
                  New Lead
                </button>
              </div>

              {showAddLead && (
                <form
                  onSubmit={handleCreateLeadSubmit}
                  className="p-5 bg-surface-container-lowest rounded-xl border border-slate-border space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-on-surface">
                      Create Qualified Prospect (Duplicate Domain Checked)
                    </h2>
                    <button
                      type="button"
                      onClick={() => setShowAddLead(false)}
                      className="text-xs text-secondary hover:text-on-surface cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                  {leadFormError && (
                    <div className="p-3 rounded-lg bg-error-container text-on-error-container text-xs font-semibold">
                      {leadFormError}
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                    <input
                      type="text"
                      placeholder="Company Name"
                      value={newCompany}
                      onChange={(e) => setNewCompany(e.target.value)}
                      className="px-3 py-2 rounded-lg border border-slate-border text-xs bg-white"
                    />
                    <input
                      type="text"
                      placeholder="Domain (e.g. acrocorp.io)"
                      value={newDomain}
                      onChange={(e) => setNewDomain(e.target.value)}
                      className="px-3 py-2 rounded-lg border border-slate-border text-xs bg-white"
                    />
                    <input
                      type="text"
                      placeholder="Primary Contact"
                      value={newContact}
                      onChange={(e) => setNewContact(e.target.value)}
                      className="px-3 py-2 rounded-lg border border-slate-border text-xs bg-white"
                    />
                    <input
                      type="email"
                      placeholder="Contact Email"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      className="px-3 py-2 rounded-lg border border-slate-border text-xs bg-white"
                    />
                    <input
                      type="number"
                      placeholder="Est. ARR ($)"
                      value={newEstValue}
                      onChange={(e) => setNewEstValue(e.target.value)}
                      className="px-3 py-2 rounded-lg border border-slate-border text-xs bg-white tabular-nums"
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-royal-blue-dark cursor-pointer"
                    >
                      Save &amp; Validate Domain
                    </button>
                  </div>
                </form>
              )}

              {/* Search & Temperature Filter */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <input
                  type="search"
                  placeholder="Search company, domain, or contact..."
                  value={leadSearch}
                  onChange={(e) => setLeadSearch(e.target.value)}
                  className="w-full sm:w-72 px-3.5 py-2 rounded-lg border border-slate-border bg-white text-xs focus:outline-none focus:border-primary"
                />
                <div className="flex items-center gap-1 p-1 rounded-lg bg-surface-container">
                  {(['ALL', 'HOT', 'WARM', 'COLD'] as const).map((temp) => (
                    <button
                      key={temp}
                      type="button"
                      onClick={() => setTempFilter(temp)}
                      className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                        tempFilter === temp
                          ? 'bg-white text-on-surface shadow-sm'
                          : 'text-secondary hover:text-on-surface'
                      }`}
                    >
                      {temp}
                    </button>
                  ))}
                </div>
              </div>

              {/* Leads Table */}
              <div className="bg-surface-container-lowest rounded-xl border border-slate-border overflow-x-auto">
                <table className="w-full text-left text-xs tabular-nums">
                  <thead>
                    <tr className="border-b border-slate-border bg-surface-container-low/60 text-secondary font-semibold">
                      <th className="py-3 px-4">Company &amp; Domain</th>
                      <th className="py-3 px-4">Contact</th>
                      <th className="py-3 px-4">Score / Tier</th>
                      <th className="py-3 px-4">BANT Gates</th>
                      <th className="py-3 px-4 text-right">Est. ARR</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-border/60">
                    {filteredLeads.map((lead) => {
                      const bantCount = Object.values(lead.bant).filter(Boolean).length;
                      return (
                        <tr key={lead.id} className="hover:bg-surface-container-low/30">
                          <td className="py-3.5 px-4">
                            <p className="font-bold text-on-surface">{lead.company}</p>
                            <p className="font-mono text-[11px] text-secondary">{lead.domain}</p>
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-medium text-on-surface">{lead.contactName}</p>
                            <p className="text-[11px] text-secondary">{lead.contactTitle}</p>
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`font-mono font-bold ${
                                lead.temperature === 'HOT'
                                  ? 'text-emerald-700'
                                  : lead.temperature === 'WARM'
                                    ? 'text-amber-700'
                                    : 'text-secondary'
                              }`}
                            >
                              {lead.score} · {lead.temperature}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-1">
                              {(['budget', 'authority', 'need', 'timing'] as const).map((k) => (
                                <button
                                  key={k}
                                  type="button"
                                  disabled={!canWrite}
                                  onClick={() => onToggleBant(lead.id, k)}
                                  title={`Toggle ${k.toUpperCase()}`}
                                  className={`w-6 h-6 rounded text-[10px] font-bold uppercase cursor-pointer disabled:opacity-50 ${
                                    lead.bant[k]
                                      ? 'bg-primary text-white'
                                      : 'bg-surface-container text-secondary'
                                  }`}
                                >
                                  {k[0]}
                                </button>
                              ))}
                              <span className="ml-1 text-[11px] text-secondary font-mono">
                                {bantCount}/4
                              </span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono font-semibold">
                            ${lead.estimatedValue.toLocaleString()}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            {lead.convertedToOppId ? (
                              <button
                                type="button"
                                onClick={() => onSelectTab('opportunities')}
                                className="text-primary font-mono font-semibold hover:underline cursor-pointer"
                              >
                                {lead.convertedToOppId} →
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={!canWrite || bantCount < 3}
                                onClick={() => onConvertLead(lead.id)}
                                className="px-3 py-1.5 rounded bg-primary-container hover:bg-royal-blue-dark disabled:bg-slate-border disabled:text-secondary text-white font-semibold cursor-pointer disabled:cursor-not-allowed"
                              >
                                {bantCount < 3 ? 'Need 3/4 BANT' : 'Convert to Opp'}
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 2. OPPS MATRIX */}
          {activeTab === 'opportunities' && (
            <div className="space-y-5">
              <div>
                <h1 className="font-display text-2xl font-bold text-on-surface">
                  Opportunities Weighted Matrix
                </h1>
                <p className="text-xs text-secondary mt-0.5">
                  Deterministic weighted forecast math across Discovery (20%), Proposal (40%),
                  Negotiation (70%), and Closed Won (100%).
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
                <div className="p-4 bg-surface-container-lowest rounded-xl border border-slate-border">
                  <p className="text-[11px] uppercase font-bold text-secondary">
                    Gross Pipeline Value
                  </p>
                  <p className="font-display text-2xl font-extrabold text-on-surface mt-1">
                    ${pipelineMetrics.gross.toLocaleString()}
                  </p>
                </div>
                <div className="p-4 bg-surface-container-lowest rounded-xl border border-slate-border">
                  <p className="text-[11px] uppercase font-bold text-secondary">
                    Weighted Expected Value (EV)
                  </p>
                  <p className="font-display text-2xl font-extrabold text-primary mt-1">
                    ${pipelineMetrics.weighted.toLocaleString()}
                  </p>
                </div>
                <div className="p-4 bg-surface-container-lowest rounded-xl border border-slate-border">
                  <p className="text-[11px] uppercase font-bold text-secondary">
                    Active Opportunities
                  </p>
                  <p className="font-display text-2xl font-extrabold text-on-surface mt-1">
                    {opportunities.length}
                  </p>
                </div>
              </div>

              <div className="bg-surface-container-lowest rounded-xl border border-slate-border overflow-x-auto">
                <table className="w-full text-left text-xs tabular-nums">
                  <thead>
                    <tr className="border-b border-slate-border bg-surface-container-low/60 text-secondary font-semibold">
                      <th className="py-3 px-4">Opp ID &amp; Account</th>
                      <th className="py-3 px-4">Stage &amp; Weight</th>
                      <th className="py-3 px-4 text-right">Gross Value</th>
                      <th className="py-3 px-4 text-right">Weighted EV</th>
                      <th className="py-3 px-4 text-right">Quote Link</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-border/60">
                    {opportunities.map((opp) => {
                      const ev = Math.round((opp.grossValue * opp.probability) / 100);
                      return (
                        <tr key={opp.id}>
                          <td className="py-3.5 px-4">
                            <p className="font-mono font-bold text-primary">{opp.id}</p>
                            <p className="font-semibold text-on-surface">{opp.company}</p>
                            <p className="text-[11px] text-secondary">{opp.title}</p>
                          </td>
                          <td className="py-3.5 px-4">
                            <select
                              disabled={!canWrite}
                              value={opp.stage}
                              onChange={(e) =>
                                onAdvanceOppStage(opp.id, e.target.value as OpportunityStage)
                              }
                              className="px-2.5 py-1.5 rounded-lg border border-slate-border bg-white text-xs font-semibold cursor-pointer"
                            >
                              {(Object.keys(STAGE_PROBABILITY) as OpportunityStage[]).map((st) => (
                                <option key={st} value={st}>
                                  {st} ({STAGE_PROBABILITY[st]}%)
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono">
                            ${opp.grossValue.toLocaleString()}
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-700">
                            ${ev.toLocaleString()}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            {opp.quoteId ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedQuoteId(opp.quoteId!);
                                  onSelectTab('quotes');
                                }}
                                className="text-primary font-mono font-semibold hover:underline cursor-pointer"
                              >
                                {opp.quoteId} →
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={!canWrite}
                                onClick={() => {
                                  onCreateQuoteForOpp(opp.id);
                                  onSelectTab('quotes');
                                }}
                                className="px-3 py-1.5 rounded bg-primary-container text-white font-semibold hover:bg-royal-blue-dark cursor-pointer"
                              >
                                Draft Quote
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. COMMERCIAL QUOTING */}
          {activeTab === 'quotes' && activeQuote && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl font-bold text-on-surface">
                    Commercial Quoting (CPQ) &amp; Branded PDF
                  </h1>
                  <p className="text-xs text-secondary mt-0.5">
                    Role-gated discounting (&gt;15% requires Sales Manager or Super Admin) with
                    SHA-256 immutable snapshots.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={activeQuote.id}
                    onChange={(e) => {
                      setSelectedQuoteId(e.target.value);
                      setQuoteNotice(null);
                    }}
                    className="px-3 py-2 rounded-lg border border-slate-border bg-white text-xs font-semibold"
                  >
                    {quotes.map((q) => (
                      <option key={q.id} value={q.id}>
                        {q.id} — {q.company} ({q.status})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => onPreviewPdf(activeQuote)}
                    className="px-4 py-2 rounded-lg bg-navy-canvas text-white text-xs font-semibold hover:bg-primary cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[16px] text-amber-accent">
                      picture_as_pdf
                    </span>
                    Preview PDF
                  </button>
                </div>
              </div>

              {quoteNotice && (
                <div className="p-3 rounded-lg bg-amber-soft border border-amber-accent/40 text-tertiary text-xs font-semibold">
                  {quoteNotice}
                </div>
              )}

              <div className="bg-surface-container-lowest rounded-xl border border-slate-border p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-border">
                  <div>
                    <span className="font-mono text-xs font-bold text-primary">
                      {activeQuote.id} · {activeQuote.revision}
                    </span>
                    <h2 className="text-lg font-bold text-on-surface">{activeQuote.company}</h2>
                  </div>
                  <div className="text-right font-mono text-xs">
                    <p className="text-secondary">SHA-256: {activeQuote.sha256.slice(0, 18)}...</p>
                    <p className="font-bold text-emerald-700 mt-0.5">
                      Status: {activeQuote.status}
                    </p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs tabular-nums">
                    <thead>
                      <tr className="border-b border-slate-border text-secondary font-semibold">
                        <th className="py-2">SKU</th>
                        <th className="py-2">Item</th>
                        <th className="py-2">Qty</th>
                        <th className="py-2">Unit Price</th>
                        <th className="py-2">Discount %</th>
                        <th className="py-2 text-right">Net Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-border/60">
                      {activeQuote.items.map((item) => {
                        const net = item.qty * item.unitPrice * (1 - item.discountPct / 100);
                        return (
                          <tr key={item.id}>
                            <td className="py-3 font-mono text-secondary">{item.sku}</td>
                            <td className="py-3 font-medium text-on-surface">{item.name}</td>
                            <td className="py-3">
                              {item.qty} {item.unitLabel}
                            </td>
                            <td className="py-3 font-mono">${item.unitPrice.toLocaleString()}</td>
                            <td className="py-3">
                              <input
                                type="number"
                                min={0}
                                max={40}
                                disabled={!canWrite || activeQuote.status === 'Accepted'}
                                value={item.discountPct}
                                onChange={(e) => {
                                  const err = onUpdateQuoteDiscount(
                                    activeQuote.id,
                                    item.id,
                                    Number(e.target.value) || 0,
                                  );
                                  setQuoteNotice(err);
                                }}
                                className="w-16 px-2 py-1 rounded border border-slate-border font-mono text-xs bg-white disabled:bg-slate-bg"
                              />
                            </td>
                            <td className="py-3 text-right font-mono font-bold">
                              ${net.toLocaleString()}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Add SKU + Convert to Order Bar */}
                <div className="pt-4 border-t border-slate-border flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={selectedSkuToAdd}
                      onChange={(e) => setSelectedSkuToAdd(e.target.value)}
                      disabled={!canWrite || activeQuote.status === 'Accepted'}
                      className="px-3 py-2 rounded-lg border border-slate-border text-xs bg-white"
                    >
                      {SKU_CATALOG.map((s) => (
                        <option key={s.sku} value={s.sku}>
                          {s.name} (${s.unitPrice.toLocaleString()}/{s.unitLabel})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={!canWrite || activeQuote.status === 'Accepted'}
                      onClick={() => onAddQuoteSku(activeQuote.id, selectedSkuToAdd)}
                      className="px-3 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-xs font-semibold text-on-surface cursor-pointer disabled:opacity-50"
                    >
                      + Add SKU Line
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-sm font-extrabold font-display text-primary tabular-nums">
                      Total: ${calcQuoteTotal(activeQuote).toLocaleString()}.00
                    </span>
                    {activeQuote.orderId ? (
                      <button
                        type="button"
                        onClick={() => onSelectTab('orders')}
                        className="px-4 py-2 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-bold cursor-pointer"
                      >
                        Linked Order: {activeQuote.orderId} →
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={poInput}
                          onChange={(e) => setPoInput(e.target.value)}
                          placeholder="Customer PO #"
                          className="w-36 px-2.5 py-2 rounded-lg border border-slate-border font-mono text-xs bg-white"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const err = onConvertQuoteToOrder(activeQuote.id, poInput);
                            setQuoteNotice(err);
                            if (!err) onSelectTab('orders');
                          }}
                          className="px-4 py-2 rounded-lg bg-primary-container hover:bg-royal-blue-dark text-white text-xs font-semibold cursor-pointer"
                        >
                          Convert to Order
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 4. ORDERS & FULFILMENT */}
          {activeTab === 'orders' && (
            <div className="space-y-5">
              <div>
                <h1 className="font-display text-2xl font-bold text-on-surface">
                  Sales Orders &amp; Fulfilment
                </h1>
                <p className="text-xs text-secondary mt-0.5">
                  Zero-loss quote-to-order orchestration with PO binding and ERP webhook dispatch.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="p-5 bg-surface-container-lowest rounded-xl border border-slate-border space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="font-mono text-xs font-bold text-primary">{ord.id}</span>
                        <h2 className="text-base font-bold text-on-surface">{ord.company}</h2>
                      </div>
                      <span className="px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                        {ord.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs bg-surface-container-low p-3 rounded-lg tabular-nums">
                      <div>
                        <span className="text-secondary">Customer PO:</span>{' '}
                        <strong className="font-mono">{ord.poNumber}</strong>
                      </div>
                      <div>
                        <span className="text-secondary">Contract Total:</span>{' '}
                        <strong className="font-mono">${ord.totalAmount.toLocaleString()}</strong>
                      </div>
                      <div>
                        <span className="text-secondary">Source Quote:</span>{' '}
                        <strong className="font-mono">{ord.quoteRevision}</strong>
                      </div>
                      <div>
                        <span className="text-secondary">Webhooks Sent:</span>{' '}
                        <strong className="font-mono">{ord.webhooksDispatched}</strong>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                      <button
                        type="button"
                        disabled={!canWrite}
                        onClick={() => onDispatchOrderWebhook(ord.id)}
                        className="px-3 py-1.5 rounded-lg border border-slate-border hover:bg-surface-container text-xs font-semibold cursor-pointer disabled:opacity-50"
                      >
                        Dispatch Provisioning Webhook
                      </button>
                      {ord.invoiceId ? (
                        <button
                          type="button"
                          onClick={() => onSelectTab('invoices')}
                          className="text-xs font-mono font-bold text-primary hover:underline cursor-pointer"
                        >
                          {ord.invoiceId} →
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!canWrite}
                          onClick={() => {
                            onCreateInvoiceFromOrder(ord.id);
                            onSelectTab('invoices');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-primary-container text-white text-xs font-semibold cursor-pointer"
                        >
                          Generate Invoice
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. BILLING & INVOICES */}
          {activeTab === 'invoices' && (
            <div className="space-y-5">
              <div>
                <h1 className="font-display text-2xl font-bold text-on-surface">
                  Billing &amp; Year-Scoped Invoices
                </h1>
                <p className="text-xs text-secondary mt-0.5">
                  Strict zero-overpayment lock and Super Admin invoice void controls.
                </p>
              </div>

              {invoiceNotice && (
                <div className="p-3 rounded-lg bg-amber-soft border border-amber-accent/40 text-tertiary text-xs font-semibold">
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
                      className="p-5 bg-surface-container-lowest rounded-xl border border-slate-border flex flex-col lg:flex-row lg:items-center justify-between gap-4 tabular-nums"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-sm font-bold text-primary">{inv.id}</span>
                          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-surface-container text-on-surface">
                            {inv.status}
                          </span>
                        </div>
                        <h2 className="text-base font-bold text-on-surface">{inv.company}</h2>
                        <p className="text-xs text-secondary">
                          Terms: {inv.paymentTerms} · Due {inv.dueDate}
                        </p>
                        <div className="flex flex-wrap gap-4 pt-1 text-xs font-mono">
                          <span>Total: ${inv.totalAmount.toLocaleString()}</span>
                          <span className="text-emerald-700 font-semibold">
                            Collected: ${inv.collectedAmount.toLocaleString()}
                          </span>
                          <span className="text-amber-700 font-semibold">
                            Balance: ${balance.toLocaleString()}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {balance > 0 && inv.status !== 'Voided' && (
                          <>
                            <input
                              type="number"
                              value={inputVal}
                              onChange={(e) =>
                                setPaymentAmounts((prev) => ({
                                  ...prev,
                                  [inv.id]: e.target.value,
                                }))
                              }
                              className="w-32 px-3 py-2 rounded-lg border border-slate-border font-mono text-xs bg-white"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const err = onRecordPayment(
                                  inv.id,
                                  Number(inputVal) || 0,
                                  'Fedwire ACH',
                                );
                                setInvoiceNotice(err);
                              }}
                              className="px-4 py-2 rounded-lg bg-primary-container hover:bg-royal-blue-dark text-white text-xs font-semibold cursor-pointer"
                            >
                              Settle Payment
                            </button>
                          </>
                        )}
                        {inv.status !== 'Voided' && (
                          <button
                            type="button"
                            onClick={() => {
                              const err = onVoidInvoice(inv.id);
                              setInvoiceNotice(err);
                            }}
                            className="px-3 py-2 rounded-lg border border-slate-border hover:bg-error-container hover:text-on-error-container text-xs font-semibold cursor-pointer"
                          >
                            Void Invoice
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 6. EARNED REVENUE */}
          {activeTab === 'revenue' && (
            <div className="space-y-5">
              <div>
                <h1 className="font-display text-2xl font-bold text-on-surface">
                  Earned Revenue Settlement Ledger
                </h1>
                <p className="text-xs text-secondary mt-0.5">
                  Deterministic cash realization stamped on exact payment settlement dates.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
                <div className="p-5 bg-surface-container-lowest rounded-xl border border-slate-border">
                  <p className="text-[11px] uppercase font-bold text-secondary">
                    Total Realized Cash
                  </p>
                  <p className="font-display text-3xl font-extrabold text-emerald-700 mt-1">
                    ${totalRealized.toLocaleString()}
                  </p>
                </div>
                <div className="p-5 bg-surface-container-lowest rounded-xl border border-slate-border">
                  <p className="text-[11px] uppercase font-bold text-secondary">
                    Collection Rate
                  </p>
                  <p className="font-display text-3xl font-extrabold text-on-surface mt-1">
                    100% On-Time
                  </p>
                </div>
                <div className="p-5 bg-surface-container-lowest rounded-xl border border-slate-border">
                  <p className="text-[11px] uppercase font-bold text-secondary">Average DSO</p>
                  <p className="font-display text-3xl font-extrabold text-primary mt-1">
                    {avgDso} Days
                  </p>
                </div>
              </div>

              <div className="bg-surface-container-lowest rounded-xl border border-slate-border overflow-x-auto">
                <table className="w-full text-left text-xs tabular-nums">
                  <thead>
                    <tr className="border-b border-slate-border bg-surface-container-low/60 text-secondary font-semibold">
                      <th className="py-3 px-4">Ledger ID</th>
                      <th className="py-3 px-4">Invoice</th>
                      <th className="py-3 px-4">Account</th>
                      <th className="py-3 px-4">Settlement Date</th>
                      <th className="py-3 px-4">Method</th>
                      <th className="py-3 px-4 text-right">Realized USD</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-border/60">
                    {revenueEntries.map((rev) => (
                      <tr key={rev.id}>
                        <td className="py-3 px-4 font-mono text-secondary">{rev.id}</td>
                        <td className="py-3 px-4 font-mono font-semibold text-primary">
                          {rev.invoiceId}
                        </td>
                        <td className="py-3 px-4 font-semibold text-on-surface">{rev.company}</td>
                        <td className="py-3 px-4 font-mono">{rev.settledDate}</td>
                        <td className="py-3 px-4">{rev.method}</td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-emerald-700">
                          ${rev.amount.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 7. CALENDAR & TIMELINE */}
          {activeTab === 'calendar' && (
            <div className="space-y-5">
              <div>
                <h1 className="font-display text-2xl font-bold text-on-surface">
                  Calendar &amp; Clash Prevention
                </h1>
                <p className="text-xs text-secondary mt-0.5">
                  Schedule customer pitch calls or RFP syncs with automatic time-slot conflict
                  blocking.
                </p>
              </div>

              <form
                onSubmit={handleCreateEvent}
                className="p-5 bg-surface-container-lowest rounded-xl border border-slate-border space-y-4"
              >
                {calendarError && (
                  <div className="p-3 rounded-lg bg-error-container text-on-error-container text-xs font-semibold">
                    {calendarError}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  <input
                    type="text"
                    placeholder="Meeting Title"
                    value={evtTitle}
                    onChange={(e) => setEvtTitle(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-border text-xs bg-white"
                  />
                  <select
                    value={evtCompany}
                    onChange={(e) => setEvtCompany(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-border text-xs bg-white"
                  >
                    {leads.map((l) => (
                      <option key={l.id} value={l.company}>
                        {l.company}
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={evtDate}
                    onChange={(e) => setEvtDate(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-border text-xs bg-white"
                  />
                  <select
                    value={evtTime}
                    onChange={(e) => setEvtTime(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-border text-xs bg-white font-mono"
                  >
                    {['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00'].map((t) => (
                      <option key={t} value={t}>
                        {t} UTC
                      </option>
                    ))}
                  </select>
                  <select
                    value={evtType}
                    onChange={(e) => setEvtType(e.target.value as CalendarEvent['type'])}
                    className="px-3 py-2 rounded-lg border border-slate-border text-xs bg-white"
                  >
                    <option>Pitch Call</option>
                    <option>RFP Sync</option>
                    <option>Executive Review</option>
                    <option>Onboarding</option>
                  </select>
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-primary-container hover:bg-royal-blue-dark text-white text-xs font-semibold cursor-pointer"
                  >
                    Schedule Meeting (Check Clashes)
                  </button>
                </div>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {calendarEvents.map((evt) => (
                  <div
                    key={evt.id}
                    className="p-4 bg-surface-container-lowest rounded-xl border border-slate-border space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-primary">{evt.type}</span>
                      <span className="font-mono text-secondary tabular-nums">
                        {evt.date} · {evt.timeSlot}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-on-surface">{evt.title}</h3>
                    <p className="text-xs text-secondary">
                      {evt.company} · {evt.owner}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. GOVERNANCE & RBAC */}
          {activeTab === 'governance' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl font-bold text-on-surface">
                    Governance, RBAC &amp; Audit Trail
                  </h1>
                  <p className="text-xs text-secondary mt-0.5">
                    Every workflow transition is checksummed and attributed to the active role tier.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="px-4 py-2 rounded-lg bg-primary-container hover:bg-royal-blue-dark text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[16px]">download</span>
                  Export Audit CSV
                </button>
              </div>

              {govNotice && (
                <div className="p-3 rounded-lg bg-amber-soft border border-amber-accent/40 text-tertiary text-xs font-semibold">
                  {govNotice}
                </div>
              )}

              <div className="bg-surface-container-lowest rounded-xl border border-slate-border overflow-x-auto">
                <table className="w-full text-left text-xs tabular-nums">
                  <thead>
                    <tr className="border-b border-slate-border bg-surface-container-low/60 text-secondary font-semibold">
                      <th className="py-3 px-4">Timestamp</th>
                      <th className="py-3 px-4">Actor &amp; Role</th>
                      <th className="py-3 px-4">Action</th>
                      <th className="py-3 px-4">Entity</th>
                      <th className="py-3 px-4 text-right">Checksum</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-border/60">
                    {auditLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="py-3 px-4 font-mono text-secondary">{log.timestamp}</td>
                        <td className="py-3 px-4">
                          <span className="font-semibold text-on-surface">{log.actor}</span>{' '}
                          <span className="text-primary font-mono">({log.role})</span>
                        </td>
                        <td className="py-3 px-4 text-on-surface">{log.action}</td>
                        <td className="py-3 px-4 font-mono font-semibold text-primary">
                          {log.entity}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-secondary">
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
