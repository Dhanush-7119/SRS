import React from 'react';
import { AppView, WorkspaceTab } from '../types/dex';

interface FooterProps {
  onNavigate: (view: AppView) => void;
  onOpenWorkspaceTab: (tab: WorkspaceTab) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenWorkspaceTab }) => {
  const goView = (view: AppView) => {
    onNavigate(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goTab = (tab: WorkspaceTab) => {
    onOpenWorkspaceTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="w-full bg-surface-container-low pt-16 pb-12 border-t border-slate-border/70">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10 pb-12 border-b border-slate-border">
          <div className="lg:col-span-2 flex flex-col justify-between pr-0 lg:pr-8">
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => goView('home')}
                className="flex items-center gap-1 cursor-pointer text-left"
              >
                <span className="text-xl text-on-surface tracking-tight font-extrabold font-display">
                  DeX
                </span>
                <span className="w-2 h-2 rounded-full bg-primary-container inline-block shadow-[0_0_8px_#2563EB]" />
                <span className="text-xl text-primary tracking-tight font-semibold ml-0.5 font-display">
                  Sales
                </span>
                <span className="text-xs text-on-surface-variant font-normal ml-1">by Colakin</span>
              </button>
              <p className="text-sm text-on-surface-variant max-w-sm leading-relaxed">
                One connected system from intent to production. Deterministic engineering across
                every stage of the commercial lifecycle.
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs font-semibold text-secondary">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-surface-container">
                  <span className="material-symbols-outlined text-[14px] text-primary">
                    verified_user
                  </span>
                  SOC 2 Type II Certified
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-surface-container">
                  <span className="material-symbols-outlined text-[14px] text-primary">
                    security
                  </span>
                  ISO/IEC 27001
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-surface-container">
                  <span className="material-symbols-outlined text-[14px] text-primary">
                    accessibility_new
                  </span>
                  WCAG 2.1 AA
                </span>
              </div>
            </div>
            <div className="mt-6">
              <p className="font-mono text-xs text-outline">
                Platform Architecture:{' '}
                <span className="text-primary font-semibold">Deterministic Lead-to-Cash 1.0</span>
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-[11px] uppercase tracking-wider text-on-surface font-bold">
              Lead to Cash
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => goTab('leads')}
                  className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                >
                  Leads Engine
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => goTab('opportunities')}
                  className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                >
                  Opportunities Matrix
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => goTab('quotes')}
                  className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                >
                  Quotes &amp; Dynamic PDF
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => goTab('orders')}
                  className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                >
                  Order Orchestration
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => goTab('invoices')}
                  className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                >
                  Invoices &amp; Billing
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => goTab('revenue')}
                  className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                >
                  Earned Revenue Engine
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => goTab('governance')}
                  className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                >
                  Governance &amp; Audit
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-[11px] uppercase tracking-wider text-on-surface font-bold">
              Platform
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => goView('modules')}
                  className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                >
                  Core Architecture
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => goView('platform')}
                  className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                >
                  Autonomous Workflows
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => goView('pricing')}
                  className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                >
                  Enterprise Tiers
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => goView('pipeline')}
                  className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                >
                  Pipeline Blueprint
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-[11px] uppercase tracking-wider text-on-surface font-bold">
              Resources
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => goView('docs')}
                  className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                >
                  Documentation
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => goView('docs')}
                  className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                >
                  API Reference
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => goView('docs')}
                  className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                >
                  Security &amp; Compliance
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => goView('docs')}
                  className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                >
                  WCAG 2.1 AA Checklist
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => goView('docs')}
                  className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                >
                  Developer SDKs
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-[11px] uppercase tracking-wider text-on-surface font-bold">
              Company
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => goView('company')}
                  className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                >
                  About Colakin
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => goView('company')}
                  className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                >
                  Leadership
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => goView('company')}
                  className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                >
                  Trust Center
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => goView('company')}
                  className="text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-outline">
          <p>© 2026 DeX by Colakin Inc. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => goView('company')}
              className="text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
            >
              Terms of Service
            </button>
            <button
              type="button"
              onClick={() => goView('docs')}
              className="text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
            >
              Security Overview
            </button>
            <button
              type="button"
              onClick={() => goView('company')}
              className="text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
            >
              Sub-processors
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
