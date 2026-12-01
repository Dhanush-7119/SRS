import React from 'react';
import { WorkspaceTab } from '../types/dex';

interface FooterProps {
  onNavigateHomeSection: (sectionId: string) => void;
  onOpenWorkspaceTab: (tab: WorkspaceTab) => void;
}

const FOOTER_LINKS: { id: string; label: string }[] = [
  { id: 'modules', label: 'Modules' },
  { id: 'sales-path', label: 'Sales Path' },
  { id: 'intelligence', label: 'Lead Scoring' },
  { id: 'governance', label: 'Governance' },
  { id: 'plans', label: 'Pricing' },
];

export const Footer: React.FC<FooterProps> = ({
  onNavigateHomeSection,
  onOpenWorkspaceTab,
}) => {
  return (
    <footer className="colakin-blue-band text-light-on-primary">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-14 flex flex-col gap-gutter-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg">
          <div>
            <h2 className="font-display text-display-md-mobile md:text-display-md text-light-on-primary">
              Connect with us
            </h2>
            <p className="font-body text-body-md text-light-inverse-on-surface mt-1">
              DeX Sales — From first contact to money received
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-lg font-label text-label-lg text-light-on-primary">
            {FOOTER_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => onNavigateHomeSection(link.id)}
                className="hover:underline cursor-pointer"
              >
                {link.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => onOpenWorkspaceTab('leads')}
              className="px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-light-on-primary transition-colors cursor-pointer"
            >
              Interactive CRM
            </button>
          </div>
        </div>

        <div className="pt-6 border-t border-light-primary-container flex flex-col sm:flex-row items-center justify-between gap-gutter-md font-body text-body-sm text-light-inverse-on-surface">
          <div className="flex items-center gap-gutter-md">
            <span>Australia</span>
            <span>•</span>
            <span>India</span>
            <span>•</span>
            <span>United States</span>
          </div>
          <span>© 2026 COLAKIN PTY LTD • ALL RIGHTS RESERVED</span>
        </div>
      </div>
    </footer>
  );
};
