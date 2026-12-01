import React, { useState } from 'react';
import { Quote, RoleTier } from '../types/dex';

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
      className="fixed inset-0 z-50 bg-navy-canvas/70 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-modal-title"
    >
      <div className="bg-surface-container-lowest w-full max-w-3xl rounded-2xl border border-slate-border shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="bg-navy-canvas text-white px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="material-symbols-outlined text-amber-accent">picture_as_pdf</span>
            <div className="min-w-0">
              <h3 id="pdf-modal-title" className="text-sm font-bold truncate">
                Commercial Proposal • {quote.company} ({quote.revision})
              </h3>
              <p className="font-mono text-[11px] text-electric-blue truncate">
                SHA-256: {quote.sha256}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3 py-1.5 rounded-lg bg-primary-container hover:bg-royal-blue-dark text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[15px]">print</span>
              Print PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              aria-label="Close PDF preview"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-8 overflow-y-auto space-y-6 bg-white text-on-surface">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-slate-border">
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <span className="text-lg font-extrabold font-display text-on-surface">DeX</span>
                <span className="w-2 h-2 rounded-full bg-primary-container inline-block" />
                <span className="text-lg font-semibold font-display text-primary">Sales</span>
                <span className="text-xs text-secondary ml-1">by Colakin Inc.</span>
              </div>
              <p className="text-xs text-secondary">
                Prepared for: <strong className="text-on-surface">{quote.company}</strong>
              </p>
              <p className="text-xs text-secondary">
                Account Owner: <strong className="text-on-surface">{quote.owner}</strong>
              </p>
            </div>
            <div className="text-right font-mono text-xs space-y-1">
              <p className="font-bold text-primary">{quote.id}</p>
              <p className="text-secondary">Issued: {quote.createdAt}</p>
              <p className="text-emerald-700 font-semibold">Status: {quote.status}</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-border text-secondary uppercase font-semibold">
                  <th className="py-2">SKU</th>
                  <th className="py-2">Description</th>
                  <th className="py-2 text-right">Qty</th>
                  <th className="py-2 text-right">Unit Price</th>
                  <th className="py-2 text-right">Disc%</th>
                  <th className="py-2 text-right">Net Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-border/60 tabular-nums">
                {quote.items.map((item) => {
                  const lineTotal = item.qty * item.unitPrice * (1 - item.discountPct / 100);
                  return (
                    <tr key={item.id}>
                      <td className="py-3 font-mono text-secondary">{item.sku}</td>
                      <td className="py-3 font-medium text-on-surface">{item.name}</td>
                      <td className="py-3 text-right">
                        {item.qty} {item.unitLabel}
                      </td>
                      <td className="py-3 text-right font-mono">
                        ${item.unitPrice.toLocaleString()}
                      </td>
                      <td className="py-3 text-right font-mono">{item.discountPct}%</td>
                      <td className="py-3 text-right font-mono font-semibold">
                        ${lineTotal.toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="bg-surface-container-low p-4 rounded-xl flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-secondary space-y-0.5">
              <p className="font-semibold text-on-surface">Immutable Snapshot Guarantee</p>
              <p>Locked unit prices, approved discount tiers, and zero price-drift enforcement.</p>
            </div>
            <div className="text-right">
              <p className="text-[11px] uppercase font-bold text-secondary">Total Contract Value</p>
              <p className="text-2xl font-extrabold font-display text-primary tabular-nums">
                ${total.toLocaleString()}.00 USD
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
  onClose: () => void;
}

export const ScheduleDemoModal: React.FC<ScheduleDemoModalProps> = ({ open, onClose }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [teamSize, setTeamSize] = useState('25-100 Reps');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !company.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter your name, company, and a valid corporate email address.');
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
      className="fixed inset-0 z-50 bg-navy-canvas/70 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-modal-title"
    >
      <div className="bg-surface-container-lowest w-full max-w-lg rounded-2xl border border-slate-border shadow-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-border flex items-center justify-between">
          <div>
            <h3 id="demo-modal-title" className="text-lg font-bold text-on-surface font-display">
              Schedule an Executive Demo
            </h3>
            <p className="text-xs text-secondary mt-0.5">
              Walk through Lead-to-Cash governance with a Colakin implementation architect.
            </p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="p-1.5 rounded-lg hover:bg-surface-container text-secondary cursor-pointer"
            aria-label="Close modal"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {submitted ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
              <span className="material-symbols-outlined text-[28px]">check_circle</span>
            </div>
            <h4 className="text-lg font-bold text-on-surface">Demo Request Confirmed</h4>
            <p className="text-sm text-secondary">
              Thank you, <strong>{name}</strong>. An architectural walkthrough invite for{' '}
              <strong>{company}</strong> has been queued for <strong>{email}</strong>.
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              className="mt-2 px-6 py-2.5 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-royal-blue-dark cursor-pointer"
            >
              Return to DeX Sales
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-error-container text-on-error-container text-xs font-medium">
                {error}
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jordan Blake"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-border bg-white text-sm focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">
                Corporate Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="j.blake@enterprise.com"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-border bg-white text-sm focus:outline-none focus:border-primary"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">
                  Company Name
                </label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Acrocorp Technologies"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-border bg-white text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">
                  Commercial Team Size
                </label>
                <select
                  value={teamSize}
                  onChange={(e) => setTeamSize(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-border bg-white text-sm focus:outline-none focus:border-primary"
                >
                  <option>10-25 Reps</option>
                  <option>25-100 Reps</option>
                  <option>100-500 Reps</option>
                  <option>500+ Global Enterprise</option>
                </select>
              </div>
            </div>
            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={resetAndClose}
                className="px-4 py-2 rounded-lg text-sm font-semibold text-secondary hover:bg-surface-container cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-primary-container hover:bg-royal-blue-dark text-white text-sm font-semibold cursor-pointer"
              >
                Confirm Demo Request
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

const PERSONAS: { name: string; title: string; role: RoleTier; scope: string }[] = [
  {
    name: 'Elena Rostova',
    title: 'Business Development Lead',
    role: 'BD User',
    scope: 'Create leads, run BANT qualification, draft quotes up to 15% discount.',
  },
  {
    name: 'Marcus Vance',
    title: 'Regional Sales Manager',
    role: 'Sales Manager',
    scope: 'Approve >15% discounts, convert accepted quotes to Sales Orders.',
  },
  {
    name: 'Ramesh Rajaram',
    title: 'Co-Founder & Super Admin',
    role: 'Super Admin',
    scope: 'Full org-wide governance, invoice adjustments, CSV audit trail exports.',
  },
];

export const SignInModal: React.FC<SignInModalProps> = ({ open, onClose, onSelectPersona }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-navy-canvas/70 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signin-modal-title"
    >
      <div className="bg-surface-container-lowest w-full max-w-md rounded-2xl border border-slate-border shadow-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-border flex items-center justify-between">
          <div>
            <h3 id="signin-modal-title" className="text-lg font-bold text-on-surface font-display">
              Sign In to DeX Workspace
            </h3>
            <p className="text-xs text-secondary mt-0.5">
              Select a role-governed persona to inspect live RBAC enforcement.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-surface-container text-secondary cursor-pointer"
            aria-label="Close sign-in modal"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>
        <div className="p-6 space-y-3">
          {PERSONAS.map((p) => (
            <button
              key={p.role}
              type="button"
              onClick={() => {
                onSelectPersona(p.name, p.role);
                onClose();
              }}
              className="w-full text-left p-4 rounded-xl border border-slate-border hover:border-primary hover:bg-surface-container-low/70 transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-on-surface group-hover:text-primary">
                  {p.name}
                </span>
                <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-primary-fixed text-primary">
                  {p.role}
                </span>
              </div>
              <p className="text-xs font-medium text-secondary mt-0.5">{p.title}</p>
              <p className="text-xs text-outline mt-2">{p.scope}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
