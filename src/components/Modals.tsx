import React, { useState } from 'react';
import { ROLE_MATRIX } from '../data/initialData';
import { ModuleFamilySpec, Quote, RoleTier, WorkspaceTab } from '../types/dex';

export const calcQuoteTotal = (quote: Quote) =>
  quote.items.reduce(
    (sum, item) => sum + item.qty * item.unitPrice * (1 - item.discountPct / 100),
    0,
  );

interface PdfPreviewModalProps {
  quote: Quote | null;
  onClose: () => void;
}

export const PdfPreviewModal: React.FC<PdfPreviewModalProps> = ({ quote, onClose }) => {
  if (!quote) return null;
  const total = calcQuoteTotal(quote);

  return (
    <div
      className="fixed inset-0 z-50 bg-light-on-surface/70 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-modal-title"
    >
      <div className="bg-light-surface-container-lowest w-full max-w-3xl rounded-xl border border-light-outline-variant shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="colakin-blue-band text-light-on-primary px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="material-symbols-outlined text-light-secondary-container">
              picture_as_pdf
            </span>
            <div className="min-w-0">
              <h3 id="pdf-modal-title" className="font-headline text-title-md font-bold truncate">
                Branded Proposal PDF • {quote.company} ({quote.id})
              </h3>
              <p className="font-mono text-xs text-light-inverse-primary truncate">
                Snapshot {quote.revision} • SHA-256: {quote.sha256}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-1.5 rounded-md bg-white/15 hover:bg-white/25 text-white text-xs font-label font-semibold cursor-pointer inline-flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[15px]">print</span>
              Print PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              aria-label="Close PDF preview"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-8 overflow-y-auto space-y-6 bg-white text-light-on-surface">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-light-outline-variant">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <img src="/colakin-logo.png" alt="Colakin" className="h-7 w-auto" />
                <span className="text-light-outline-variant">|</span>
                <span className="inline-flex items-center gap-1.5 font-headline font-bold text-light-primary">
                  <img src="/dex-logo.svg" alt="DeX" className="h-5 w-auto" />
                  DeX Sales
                </span>
              </div>
              <p className="text-body-sm text-light-on-surface-variant">
                Prepared for: <strong className="text-light-on-surface">{quote.company}</strong>
              </p>
              <p className="text-body-sm text-light-on-surface-variant">
                Commercial Owner: <strong className="text-light-on-surface">{quote.owner}</strong>
              </p>
            </div>
            <div className="text-right font-mono text-xs space-y-1">
              <p className="font-bold text-light-primary text-sm">{quote.id}</p>
              <p className="text-light-on-surface-variant">Issued: {quote.createdAt}</p>
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-gold-soft text-light-secondary font-label font-semibold">
                {quote.status} • Locked
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-body-sm">
              <thead>
                <tr className="border-b border-light-outline-variant text-light-on-surface-variant uppercase font-label text-label-sm">
                  <th className="py-2.5">SKU</th>
                  <th className="py-2.5">Line Item Snapshot</th>
                  <th className="py-2.5 text-right">Qty</th>
                  <th className="py-2.5 text-right">Unit Price</th>
                  <th className="py-2.5 text-right">Disc%</th>
                  <th className="py-2.5 text-right">Line Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/60 tabular-nums">
                {quote.items.map((item) => {
                  const lineTotal = item.qty * item.unitPrice * (1 - item.discountPct / 100);
                  return (
                    <tr key={item.id}>
                      <td className="py-3 font-mono text-light-primary">{item.sku}</td>
                      <td className="py-3 font-medium text-light-on-surface">{item.name}</td>
                      <td className="py-3 text-right">
                        {item.qty} {item.unitLabel}
                      </td>
                      <td className="py-3 text-right font-mono">
                        ${item.unitPrice.toLocaleString()}.00
                      </td>
                      <td className="py-3 text-right font-mono">{item.discountPct}%</td>
                      <td className="py-3 text-right font-mono font-semibold">
                        ${lineTotal.toLocaleString()}.00
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="bg-light-surface-container-low border border-light-outline-variant p-4 rounded-lg flex flex-wrap items-center justify-between gap-4">
            <div className="text-body-sm text-light-on-surface-variant space-y-0.5">
              <p className="font-semibold text-light-on-surface">
                FR-QT Immutable Line Snapshot Guarantee
              </p>
              <p>
                Revising this quote preserves {quote.id} as Superseded with zero retrospective edits.
              </p>
            </div>
            <div className="text-right">
              <p className="font-label text-label-sm uppercase text-light-on-surface-variant">
                Quote Total (USD)
              </p>
              <p className="font-headline text-headline-md text-light-primary tabular-nums">
                ${total.toLocaleString()}.00
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ScheduleDemoModalProps {
  open: boolean;
  initialPlan?: string;
  onClose: () => void;
}

export const ScheduleDemoModal: React.FC<ScheduleDemoModalProps> = ({
  open,
  initialPlan,
  onClose,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [slot, setSlot] = useState('Tue Dec 02 • 10:00 AM AEDT / SGT');
  const [plan, setPlan] = useState(initialPlan || 'DeX Sales Business');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !company.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter your name, company name, and a valid work email address.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-light-on-surface/70 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-modal-title"
    >
      <div className="bg-light-surface-container-lowest w-full max-w-lg rounded-xl border border-light-outline-variant shadow-2xl overflow-hidden">
        <div className="px-6 py-5 bg-light-surface-container-low border-b border-light-outline-variant flex items-center justify-between">
          <div>
            <span className="font-label text-label-sm text-light-secondary uppercase">
              30-Minute Discovery Session
            </span>
            <h3 id="demo-modal-title" className="font-headline text-headline-sm text-light-on-surface">
              Schedule a DeX Sales Strategy Call
            </h3>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="p-1.5 rounded-md hover:bg-light-surface-container text-light-on-surface-variant cursor-pointer"
            aria-label="Close modal"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {submitted ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-success-container text-success mx-auto flex items-center justify-center">
              <span className="material-symbols-outlined text-[28px]">check_circle</span>
            </div>
            <h4 className="font-headline text-headline-sm text-light-on-surface">
              Strategy Call Confirmed
            </h4>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Thank you, <strong>{name}</strong>. Your 30-minute Colakin session for{' '}
              <strong>{company}</strong> ({plan}) is reserved for <strong>{slot}</strong>. Calendar
              details have been prepared for <strong>{email}</strong>.
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              className="mt-2 px-6 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && (
              <div className="p-3 rounded-md bg-light-error-container text-light-on-error-container text-body-sm font-medium">
                {error}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-label text-label-sm text-light-on-surface mb-1">
                  Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Priya Nair"
                  className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant bg-light-surface text-body-md focus:outline-none focus:border-light-primary"
                />
              </div>
              <div>
                <label className="block font-label text-label-sm text-light-on-surface mb-1">
                  Work Email *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="priya@company.com"
                  className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant bg-light-surface text-body-md focus:outline-none focus:border-light-primary"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-label text-label-sm text-light-on-surface mb-1">
                  Company Name *
                </label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Apex Financial Group"
                  className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant bg-light-surface text-body-md focus:outline-none focus:border-light-primary"
                />
              </div>
              <div>
                <label className="block font-label text-label-sm text-light-on-surface mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 415 555 0142"
                  className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant bg-light-surface text-body-md focus:outline-none focus:border-light-primary"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-label text-label-sm text-light-on-surface mb-1">
                  Deployment Plan
                </label>
                <select
                  value={plan}
                  onChange={(e) => setPlan(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant bg-light-surface text-body-md focus:outline-none focus:border-light-primary"
                >
                  <option>DeX Sales Core</option>
                  <option>DeX Sales Business</option>
                  <option>DeX Sales Enterprise</option>
                </select>
              </div>
              <div>
                <label className="block font-label text-label-sm text-light-on-surface mb-1">
                  Preferred Discovery Slot
                </label>
                <select
                  value={slot}
                  onChange={(e) => setSlot(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant bg-light-surface text-body-md focus:outline-none focus:border-light-primary"
                >
                  <option>Tue Dec 02 • 10:00 AM AEDT / SGT</option>
                  <option>Wed Dec 03 • 02:30 PM IST / GMT</option>
                  <option>Thu Dec 04 • 11:00 AM PST / EST</option>
                </select>
              </div>
            </div>
            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={resetAndClose}
                className="px-4 py-2 rounded-md text-label-lg text-light-on-surface-variant hover:bg-light-surface-container cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-md bg-light-primary hover:bg-light-primary-container text-light-on-primary font-label text-label-lg cursor-pointer"
              >
                Confirm Strategy Call
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

interface SignInModalProps {
  open: boolean;
  onClose: () => void;
  onSelectPersona: (name: string, role: RoleTier) => void;
}

const PERSONA_NAMES: Record<RoleTier, string> = {
  Viewer: 'Jordan Lee',
  'Partner Viewer': 'Nadia Tan',
  'BD User': 'Marcus Vance',
  Manager: 'Elena Rostova',
  Admin: 'Ramesh Rajaram',
  'Super Admin': 'Lohamanya Yadati',
  'Partner Admin': 'Arjun Mehta',
};

export const SignInModal: React.FC<SignInModalProps> = ({ open, onClose, onSelectPersona }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-light-on-surface/70 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signin-modal-title"
    >
      <div className="bg-light-surface-container-lowest w-full max-w-2xl rounded-xl border border-light-outline-variant shadow-2xl overflow-hidden max-h-[88vh] flex flex-col">
        <div className="px-6 py-5 bg-light-surface-container-low border-b border-light-outline-variant flex items-center justify-between">
          <div>
            <h3 id="signin-modal-title" className="font-headline text-headline-sm text-light-on-surface">
              Test 7-Role Governance Persona
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
              Switch into any of the 7 DeX Sales RBAC roles inside the live CRM mockup.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-light-surface-container text-light-on-surface-variant cursor-pointer"
            aria-label="Close role switcher modal"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3">
          {ROLE_MATRIX.map((spec) => {
            const personName = PERSONA_NAMES[spec.role];
            return (
              <button
                key={spec.role}
                type="button"
                onClick={() => {
                  onSelectPersona(personName, spec.role);
                  onClose();
                }}
                className="w-full text-left p-4 rounded-lg border border-light-outline-variant bg-light-surface hover:border-light-primary hover:bg-light-surface-container-low transition-colors cursor-pointer group"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-title text-title-md text-light-on-surface group-hover:text-light-primary">
                    {spec.role}
                  </span>
                  <span className="font-mono text-xs px-2 py-0.5 rounded bg-blue-soft text-light-primary">
                    {spec.tag}
                  </span>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                  {personName} • {spec.summary}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface ModuleDetailModalProps {
  moduleSpec: ModuleFamilySpec | null;
  onClose: () => void;
  onOpenWorkspaceTab: (tab: WorkspaceTab) => void;
}

export const ModuleDetailModal: React.FC<ModuleDetailModalProps> = ({
  moduleSpec,
  onClose,
  onOpenWorkspaceTab,
}) => {
  if (!moduleSpec) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-light-on-surface/70 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="module-modal-title"
    >
      <div className="bg-light-surface-container-lowest w-full max-w-xl rounded-xl border border-light-outline-variant shadow-2xl overflow-hidden">
        <div className="colakin-blue-band text-light-on-primary px-6 py-5 flex items-start justify-between gap-4">
          <div>
            <span className="font-mono text-mono-md text-light-secondary-container">
              {moduleSpec.code}
            </span>
            <h3 id="module-modal-title" className="font-headline text-headline-md text-white mt-1">
              {moduleSpec.title}
            </h3>
            <p className="font-body text-body-sm text-light-inverse-on-surface mt-0.5">
              {moduleSpec.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            aria-label="Close module specification"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="p-6 space-y-5">
          <p className="font-body text-body-md text-light-on-surface-variant">
            {moduleSpec.description}
          </p>

          <div>
            <h4 className="font-label text-label-sm uppercase text-light-primary mb-2">
              Connected Capabilities
            </h4>
            <ul className="space-y-2">
              {moduleSpec.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 font-body text-body-sm text-light-on-surface"
                >
                  <span className="material-symbols-outlined text-[18px] text-success shrink-0 mt-0.5">
                    check_circle
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant">
            <h4 className="font-label text-label-sm uppercase text-light-secondary mb-2">
              Deterministic Guardrails
            </h4>
            <ul className="space-y-1.5">
              {moduleSpec.guardrails.map((rule) => (
                <li
                  key={rule}
                  className="flex items-start gap-2 font-body text-body-sm text-light-on-surface-variant"
                >
                  <span className="material-symbols-outlined text-[16px] text-light-secondary shrink-0 mt-0.5">
                    shield
                  </span>
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-md font-label text-label-lg text-light-on-surface-variant hover:bg-light-surface-container cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                const tab = moduleSpec.workspaceTab;
                onClose();
                onOpenWorkspaceTab(tab);
              }}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-md bg-light-primary hover:bg-light-primary-container text-light-on-primary font-label text-label-lg cursor-pointer"
            >
              <span>Open {moduleSpec.title} in Live CRM</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
