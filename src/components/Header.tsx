import React, { useState } from 'react';
import { AppView, RoleTier } from '../types/dex';

interface HeaderProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  onOpenSignIn: () => void;
  onOpenDemo: () => void;
  onEnterWorkspace: () => void;
  activeUser: { name: string; role: RoleTier } | null;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'platform', label: 'Platform' },
  { id: 'pipeline', label: 'Lead to Cash Pipeline' },
  { id: 'modules', label: 'Modules' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'docs', label: 'Docs' },
  { id: 'company', label: 'Company' },
];

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigate,
  onOpenSignIn,
  onOpenDemo,
  onEnterWorkspace,
  activeUser,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (view: AppView) => {
    onNavigate(view);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] border-b border-slate-border/60">
      {/* Announcement Bar */}
      <div className="w-full bg-navy-canvas text-on-primary py-1.5 px-4 md:px-8 text-center text-[11px] font-semibold">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 flex-wrap">
          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-primary-container text-on-primary text-[10px] uppercase tracking-wider font-bold">
            New
          </span>
          <span className="text-inverse-on-surface">
            Introducing DeX Sales 1.0 — Autonomous Lead-to-Cash Engineering.
          </span>
          <button
            type="button"
            onClick={() => handleNavClick('platform')}
            className="inline-flex items-center text-electric-blue hover:text-white transition-colors font-semibold ml-1 cursor-pointer whitespace-nowrap"
          >
            Read the PRD
            <span className="material-symbols-outlined text-[14px] ml-0.5">arrow_forward</span>
          </button>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="h-18 max-w-7xl mx-auto px-4 md:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-8 min-w-0">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2 group text-left cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-primary rounded-md"
          >
            <div className="flex flex-col">
              <div className="flex items-center gap-1 whitespace-nowrap">
                <span className="text-xl text-on-surface tracking-tight font-extrabold font-display">
                  DeX
                </span>
                <span className="w-2 h-2 rounded-full bg-primary-container inline-block shadow-[0_0_8px_#2563EB]" />
                <span className="text-xl text-primary tracking-tight font-semibold ml-0.5 font-display">
                  Sales
                </span>
                <span className="text-[11px] text-on-surface-variant font-normal ml-1 hidden sm:inline">
                  by Colakin
                </span>
              </div>
              <span className="text-[10px] text-outline uppercase tracking-wider -mt-0.5 hidden sm:block font-semibold">
                Enterprise Sales Platform
              </span>
            </div>
          </button>

          <nav className="hidden xl:flex items-center gap-5" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 ${
                    isActive
                      ? 'text-primary border-primary'
                      : 'text-on-surface-variant border-transparent hover:text-on-surface'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenSignIn}
            className="hidden md:inline-flex text-sm font-semibold text-on-surface-variant hover:text-on-surface px-3 py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {activeUser ? activeUser.name.split(' ')[0] : 'Sign In'}
          </button>

          <button
            type="button"
            onClick={onOpenDemo}
            className="hidden lg:inline-flex items-center text-sm font-semibold text-on-surface bg-surface-container-low hover:bg-surface-container px-4 py-2 rounded-lg transition-colors border border-slate-border/70 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Schedule Demo
          </button>

          <button
            type="button"
            onClick={onEnterWorkspace}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-on-primary bg-primary-container hover:bg-royal-blue-dark px-4 py-2 rounded-lg transition-all shadow-[0_4px_14px_rgba(37,99,235,0.28)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px] text-amber-accent">
              auto_awesome
            </span>
            <span>{currentView === 'workspace' ? 'Live Workspace' : 'Get Started with DeX'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenSignIn}
            title={activeUser ? `Signed in as ${activeUser.name} (${activeUser.role})` : 'Sign in to workspace'}
            aria-label="Account profile"
            className="w-8 h-8 rounded-full bg-primary hover:bg-royal-blue-dark flex items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            <span className="material-symbols-outlined text-on-primary text-[18px]">person</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="xl:hidden p-2 rounded-lg text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            <span className="material-symbols-outlined text-[22px]">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-surface-container-lowest border-t border-slate-border px-4 py-4 shadow-lg">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`text-left px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  currentView === item.id
                    ? 'bg-primary-fixed text-primary'
                    : 'text-on-surface-variant hover:bg-surface-container-low'
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="pt-3 mt-2 border-t border-slate-border flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenSignIn();
                }}
                className="flex-1 px-3 py-2 rounded-lg border border-slate-border text-sm font-semibold text-on-surface cursor-pointer"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenDemo();
                }}
                className="flex-1 px-3 py-2 rounded-lg bg-surface-container-low text-sm font-semibold text-primary cursor-pointer"
              >
                Schedule Demo
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
