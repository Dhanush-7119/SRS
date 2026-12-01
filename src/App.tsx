import { useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { LandingPage } from './components/LandingPage';
import {
  calcQuoteTotal,
  PdfPreviewModal,
  ScheduleDemoModal,
  SignInModal,
} from './components/Modals';
import { SecondaryPages } from './components/SecondaryPages';
import { Workspace } from './components/Workspace';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_CALENDAR,
  INITIAL_INVOICES,
  INITIAL_LEADS,
  INITIAL_OPPORTUNITIES,
  INITIAL_ORDERS,
  INITIAL_QUOTES,
  INITIAL_REVENUE,
  SKU_CATALOG,
  STAGE_PROBABILITY,
} from './data/initialData';
import {
  AppView,
  AuditLogEntry,
  BantState,
  CalendarEvent,
  Invoice,
  Lead,
  Opportunity,
  OpportunityStage,
  Quote,
  RevenueEntry,
  RoleTier,
  SalesOrder,
  WorkspaceTab,
} from './types/dex';

function makeChecksum(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const hex = (h >>> 0).toString(16).padStart(8, '0');
  return `sha256:${hex}...${hex.slice(0, 4)}`;
}

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>('home');
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('leads');

  // Auth / RBAC Persona State
  const [currentActor, setCurrentActor] = useState('Elena Rostova');
  const [currentRole, setCurrentRole] = useState<RoleTier>('Sales Manager');
  const [signedInUser, setSignedInUser] = useState<{ name: string; role: RoleTier } | null>(null);

  // Modals
  const [pdfQuote, setPdfQuote] = useState<Quote | null>(null);
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [signInModalOpen, setSignInModalOpen] = useState(false);

  // Live Lead-to-Cash State
  const [leads, setLeads] = useState<Lead[]>(INITIAL_LEADS);
  const [opportunities, setOpportunities] = useState<Opportunity[]>(INITIAL_OPPORTUNITIES);
  const [quotes, setQuotes] = useState<Quote[]>(INITIAL_QUOTES);
  const [orders, setOrders] = useState<SalesOrder[]>(INITIAL_ORDERS);
  const [invoices, setInvoices] = useState<Invoice[]>(INITIAL_INVOICES);
  const [revenueEntries, setRevenueEntries] = useState<RevenueEntry[]>(INITIAL_REVENUE);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>(INITIAL_CALENDAR);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);

  const appendAudit = (action: string, entity: string, roleOverride?: RoleTier) => {
    const now = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
    const entry: AuditLogEntry = {
      id: `AUD-${500 + auditLogs.length + 1}`,
      timestamp: now,
      actor: currentActor,
      role: roleOverride ?? currentRole,
      action,
      entity,
      checksum: makeChecksum(`${now}-${action}-${entity}`),
    };
    setAuditLogs((prev) => [entry, ...prev]);
  };

  const openWorkspaceAt = (tab: WorkspaceTab) => {
    setWorkspaceTab(tab);
    setCurrentView('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddLead = (draft: Omit<Lead, 'id'>): { ok: boolean; error?: string } => {
    const duplicate = leads.find(
      (l) => l.domain.toLowerCase() === draft.domain.toLowerCase(),
    );
    if (duplicate) {
      return {
        ok: false,
        error: `Duplicate Domain Protection: "${draft.domain}" is already owned by ${duplicate.owner} (${duplicate.id}).`,
      };
    }
    const newId = `LD-2026-${101 + leads.length}`;
    const created: Lead = { ...draft, id: newId };
    setLeads((prev) => [created, ...prev]);
    appendAudit(`Created Lead (${created.company})`, newId);
    return { ok: true };
  };

  const handleToggleBant = (leadId: string, key: keyof BantState) => {
    setLeads((prev) =>
      prev.map((lead) => {
        if (lead.id !== leadId) return lead;
        const nextBant = { ...lead.bant, [key]: !lead.bant[key] };
        const passCount = Object.values(nextBant).filter(Boolean).length;
        const nextScore = Math.min(98, 45 + passCount * 13);
        const nextTemp = nextScore >= 80 ? 'HOT' : nextScore >= 58 ? 'WARM' : 'COLD';
        return { ...lead, bant: nextBant, score: nextScore, temperature: nextTemp };
      }),
    );
    appendAudit(`Updated BANT criterion (${key})`, leadId);
  };

  const handleConvertLead = (leadId: string) => {
    const target = leads.find((l) => l.id === leadId);
    if (!target || target.convertedToOppId) return;
    const oppId = `OPP-2026-${881 + opportunities.length}`;
    const newOpp: Opportunity = {
      id: oppId,
      leadId: target.id,
      company: target.company,
      title: `${target.company} Enterprise Rollout`,
      owner: target.owner.split(' (')[0],
      grossValue: target.estimatedValue,
      stage: 'Discovery',
      probability: 20,
      expectedClose: '2027-02-15',
    };
    setOpportunities((prev) => [newOpp, ...prev]);
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, convertedToOppId: oppId } : l)),
    );
    appendAudit(`Converted Lead to Opportunity ($${target.estimatedValue.toLocaleString()})`, oppId);
  };

  const handleAdvanceOppStage = (oppId: string, stage: OpportunityStage) => {
    setOpportunities((prev) =>
      prev.map((o) =>
        o.id === oppId ? { ...o, stage, probability: STAGE_PROBABILITY[stage] } : o,
      ),
    );
    appendAudit(`Moved Opportunity to ${stage} (${STAGE_PROBABILITY[stage]}%)`, oppId);
  };

  const handleCreateQuoteForOpp = (oppId: string) => {
    const opp = opportunities.find((o) => o.id === oppId);
    if (!opp) return;
    const quoteId = `QT-2026-${309 + quotes.length}`;
    const newQuote: Quote = {
      id: quoteId,
      revision: 'QUOTE-REV-1',
      opportunityId: opp.id,
      company: opp.company,
      owner: opp.owner,
      status: 'Sent',
      createdAt: new Date().toISOString().slice(0, 10),
      sha256: makeChecksum(`${quoteId}-${opp.company}`).replace('sha256:', '') + '90a4f1b2e3',
      items: [
        {
          id: `li-${Date.now()}`,
          sku: SKU_CATALOG[0].sku,
          name: SKU_CATALOG[0].name,
          qty: 6,
          unitLabel: 'mo',
          unitPrice: SKU_CATALOG[0].unitPrice,
          discountPct: 0,
        },
      ],
    };
    setQuotes((prev) => [newQuote, ...prev]);
    setOpportunities((prev) =>
      prev.map((o) =>
        o.id === oppId
          ? { ...o, quoteId, stage: 'Proposal Presented', probability: 40 }
          : o,
      ),
    );
    appendAudit(`Drafted Commercial Quote for ${opp.company}`, quoteId);
  };

  const handleUpdateQuoteDiscount = (
    quoteId: string,
    itemId: string,
    discountPct: number,
  ): string | null => {
    const clamped = Math.max(0, Math.min(40, discountPct));
    if (
      clamped > 15 &&
      currentRole !== 'Sales Manager' &&
      currentRole !== 'Org Admin' &&
      currentRole !== 'Super Admin'
    ) {
      return `RBAC Gate: Role "${currentRole}" is capped at 15% discount. Switch to Sales Manager or Super Admin to approve ${clamped}%.`;
    }
    setQuotes((prev) =>
      prev.map((q) =>
        q.id === quoteId
          ? {
              ...q,
              items: q.items.map((it) =>
                it.id === itemId ? { ...it, discountPct: clamped } : it,
              ),
            }
          : q,
      ),
    );
    appendAudit(`Updated quote line discount to ${clamped}%`, quoteId);
    return null;
  };

  const handleAddQuoteSku = (quoteId: string, skuCode: string) => {
    const catalogItem = SKU_CATALOG.find((s) => s.sku === skuCode);
    if (!catalogItem) return;
    setQuotes((prev) =>
      prev.map((q) =>
        q.id === quoteId
          ? {
              ...q,
              items: [
                ...q.items,
                {
                  id: `li-${Date.now()}`,
                  sku: catalogItem.sku,
                  name: catalogItem.name,
                  qty: 1,
                  unitLabel: catalogItem.unitLabel,
                  unitPrice: catalogItem.unitPrice,
                  discountPct: 0,
                },
              ],
            }
          : q,
      ),
    );
    appendAudit(`Added SKU ${skuCode} to Quote`, quoteId);
  };

  const handleConvertQuoteToOrder = (quoteId: string, poNumber: string): string | null => {
    if (
      currentRole === 'Viewer' ||
      currentRole === 'BD User'
    ) {
      return `RBAC Gate: Role "${currentRole}" requires Sales Manager approval to convert Quotes to Sales Orders.`;
    }
    const q = quotes.find((item) => item.id === quoteId);
    if (!q || q.orderId) return null;
    if (!poNumber.trim()) return 'Customer Purchase Order number is required.';
    const orderId = `SO-2026-00${44 + orders.length}`;
    const total = calcQuoteTotal(q);
    const newOrder: SalesOrder = {
      id: orderId,
      quoteId: q.id,
      quoteRevision: q.revision,
      company: q.company,
      poNumber: poNumber.trim(),
      totalAmount: total,
      status: 'Orchestrated',
      webhooksDispatched: 1,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setOrders((prev) => [newOrder, ...prev]);
    setQuotes((prev) =>
      prev.map((item) =>
        item.id === quoteId ? { ...item, status: 'Accepted', orderId } : item,
      ),
    );
    setOpportunities((prev) =>
      prev.map((o) =>
        o.id === q.opportunityId ? { ...o, stage: 'Closed Won', probability: 100 } : o,
      ),
    );
    appendAudit(`Converted Quote to Sales Order (PO: ${poNumber.trim()})`, orderId);
    return null;
  };

  const handleDispatchOrderWebhook = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, status: 'Provisioned', webhooksDispatched: o.webhooksDispatched + 1 }
          : o,
      ),
    );
    appendAudit('Dispatched ERP Provisioning Webhook', orderId);
  };

  const handleCreateInvoiceFromOrder = (orderId: string) => {
    const ord = orders.find((o) => o.id === orderId);
    if (!ord || ord.invoiceId) return;
    const invId = `INV-2026-0${182 + invoices.length}`;
    const newInv: Invoice = {
      id: invId,
      orderId: ord.id,
      company: ord.company,
      totalAmount: ord.totalAmount,
      collectedAmount: 0,
      status: 'Open',
      dueDate: '2027-01-30',
      paymentTerms: 'NET30 Wire',
    };
    setInvoices((prev) => [newInv, ...prev]);
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, invoiceId: invId } : o)),
    );
    appendAudit(`Generated Year-Scoped Invoice ($${ord.totalAmount.toLocaleString()})`, invId);
  };

  const handleRecordPayment = (
    invoiceId: string,
    amount: number,
    method: string,
  ): string | null => {
    if (currentRole === 'Viewer') return 'Viewer role cannot record payments.';
    const inv = invoices.find((i) => i.id === invoiceId);
    if (!inv) return 'Invoice not found.';
    const balance = inv.totalAmount - inv.collectedAmount;
    if (amount <= 0) return 'Enter a payment amount greater than $0.';
    if (amount > balance) {
      return `Zero-Overpayment Lock: $${amount.toLocaleString()} exceeds open balance of $${balance.toLocaleString()}.`;
    }
    const newCollected = inv.collectedAmount + amount;
    const nextStatus = newCollected >= inv.totalAmount ? 'Settled' : 'Partially Paid';
    setInvoices((prev) =>
      prev.map((i) =>
        i.id === invoiceId ? { ...i, collectedAmount: newCollected, status: nextStatus } : i,
      ),
    );
    const revId = `REV-2026-${901 + revenueEntries.length}`;
    const newRev: RevenueEntry = {
      id: revId,
      invoiceId: inv.id,
      company: inv.company,
      amount,
      settledDate: new Date().toISOString().slice(0, 10),
      method,
      dsoDays: 14,
    };
    setRevenueEntries((prev) => [newRev, ...prev]);
    appendAudit(`Recognized Earned Revenue ($${amount.toLocaleString()})`, inv.id);
    return null;
  };

  const handleVoidInvoice = (invoiceId: string): string | null => {
    if (currentRole !== 'Super Admin' && currentRole !== 'Finance Controller') {
      return `RBAC Blocked: Role "${currentRole}" cannot void settled or open invoices. Switch to Super Admin or Finance Controller.`;
    }
    setInvoices((prev) =>
      prev.map((i) => (i.id === invoiceId ? { ...i, status: 'Voided' } : i)),
    );
    appendAudit('Voided Invoice Record', invoiceId);
    return null;
  };

  const handleAddCalendarEvent = (evt: Omit<CalendarEvent, 'id'>): string | null => {
    const clash = calendarEvents.find(
      (e) => e.date === evt.date && e.timeSlot === evt.timeSlot,
    );
    if (clash) {
      return `Calendar Clash Blocked: ${evt.date} at ${evt.timeSlot} UTC conflicts with "${clash.title}" (${clash.company}).`;
    }
    const id = `EVT-${101 + calendarEvents.length}`;
    setCalendarEvents((prev) => [{ ...evt, id }, ...prev]);
    appendAudit(`Scheduled ${evt.type} (${evt.date} ${evt.timeSlot})`, evt.company);
    return null;
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <Header
        currentView={currentView}
        onNavigate={setCurrentView}
        onOpenSignIn={() => setSignInModalOpen(true)}
        onOpenDemo={() => setDemoModalOpen(true)}
        onEnterWorkspace={() => openWorkspaceAt('leads')}
        activeUser={signedInUser}
      />

      <main className="flex-1 pt-[104px] sm:pt-[98px]">
        {currentView === 'home' && (
          <LandingPage
            lead={leads[0]}
            opportunity={opportunities[0]}
            quote={quotes[0]}
            order={orders[0]}
            invoice={invoices[0]}
            revenueEntries={revenueEntries}
            onPreviewPdf={(q) => setPdfQuote(q)}
            onOpenWorkspaceTab={openWorkspaceAt}
            onOpenDemo={() => setDemoModalOpen(true)}
            onNavigate={setCurrentView}
          />
        )}

        {currentView !== 'home' && currentView !== 'workspace' && (
          <SecondaryPages
            view={currentView}
            onOpenWorkspaceTab={openWorkspaceAt}
            onOpenDemo={() => setDemoModalOpen(true)}
          />
        )}

        {currentView === 'workspace' && (
          <Workspace
            activeTab={workspaceTab}
            onSelectTab={setWorkspaceTab}
            onBackToSite={() => setCurrentView('home')}
            currentRole={currentRole}
            currentActor={currentActor}
            onChangeRole={(role) => {
              setCurrentRole(role);
              appendAudit(`Switched active RBAC persona to ${role}`, 'RBAC-SESSION', role);
            }}
            leads={leads}
            opportunities={opportunities}
            quotes={quotes}
            orders={orders}
            invoices={invoices}
            revenueEntries={revenueEntries}
            calendarEvents={calendarEvents}
            auditLogs={auditLogs}
            onAddLead={handleAddLead}
            onToggleBant={handleToggleBant}
            onConvertLead={handleConvertLead}
            onAdvanceOppStage={handleAdvanceOppStage}
            onCreateQuoteForOpp={handleCreateQuoteForOpp}
            onUpdateQuoteDiscount={handleUpdateQuoteDiscount}
            onAddQuoteSku={handleAddQuoteSku}
            onPreviewPdf={(q) => setPdfQuote(q)}
            onConvertQuoteToOrder={handleConvertQuoteToOrder}
            onDispatchOrderWebhook={handleDispatchOrderWebhook}
            onCreateInvoiceFromOrder={handleCreateInvoiceFromOrder}
            onRecordPayment={handleRecordPayment}
            onVoidInvoice={handleVoidInvoice}
            onAddCalendarEvent={handleAddCalendarEvent}
            onLogAudit={(action, entity) => appendAudit(action, entity)}
          />
        )}
      </main>

      {currentView !== 'workspace' && (
        <Footer onNavigate={setCurrentView} onOpenWorkspaceTab={openWorkspaceAt} />
      )}

      <PdfPreviewModal quote={pdfQuote} onClose={() => setPdfQuote(null)} />
      <ScheduleDemoModal open={demoModalOpen} onClose={() => setDemoModalOpen(false)} />
      <SignInModal
        open={signInModalOpen}
        onClose={() => setSignInModalOpen(false)}
        onSelectPersona={(name, role) => {
          setCurrentActor(name);
          setCurrentRole(role);
          setSignedInUser({ name, role });
          appendAudit(`Signed in as ${name}`, 'AUTH-SESSION', role);
          openWorkspaceAt('leads');
        }}
      />
    </div>
  );
}
