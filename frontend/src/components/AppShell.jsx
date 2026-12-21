import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  BriefcaseBusiness,
  FileCheck2,
  LayoutDashboard,
  Users,
  LogOut,
  Menu,
  X,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandMark } from './BrandMark';

const CANDIDATE_NAV = [
  { to: '/jobs', label: 'Explore Jobs', icon: BriefcaseBusiness },
  { to: '/applications', label: 'My Applications', icon: FileCheck2 },
];

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/jobs', label: 'Job Postings', icon: BriefcaseBusiness },
  { to: '/admin/applications', label: 'Applications', icon: Users },
];

export function AppShell({ title, subtitle, actions, children }) {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = isAdmin ? ADMIN_NAV : CANDIDATE_NAV;

  const handleLogout = () => {
    const target = isAdmin ? '/admin/login' : '/login';
    logout();
    navigate(target);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-navy-950 text-white">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
        <Link to={isAdmin ? '/admin' : '/jobs'} onClick={() => setMobileMenuOpen(false)}>
          <BrandMark variant="light" />
        </Link>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 pt-5 pb-2">
        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2">
          <span
            className={`h-2 w-2 rounded-full ${
              isAdmin ? 'bg-accent-400' : 'bg-emerald-400'
            }`}
          />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            {isAdmin ? 'Admin Console' : 'Candidate Portal'}
          </span>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-3" aria-label="Primary navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-accent-600/25 text-white ring-1 ring-accent-400/40 shadow-sm'
                    : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0 text-accent-400 transition-transform duration-150 group-hover:scale-105" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        {user ? (
          <div className="space-y-3">
            <div className="flex items-center gap-3 rounded-xl bg-white/[0.05] px-3 py-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-600 text-xs font-bold text-white">
                {user.name
                  .split(' ')
                  .map((p) => p[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">{user.name}</p>
                <p className="truncate text-xs text-slate-400">{user.email}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:bg-white/[0.08] hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <Link
              to="/login"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent-600 px-3.5 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-500"
            >
              Candidate Sign In
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/admin/login"
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/10 px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/[0.06] hover:text-white"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-accent-400" />
              Admin Sign In
            </Link>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-72 shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main content region */}
      <div className="flex flex-1 flex-col lg:pl-64 min-w-0">
        <header className="sticky top-0 z-20 border-b border-warm-200 bg-canvas/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-xl border border-warm-200 bg-white p-2 text-ink hover:bg-warm-100 lg:hidden"
                aria-label="Open navigation"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate font-display text-xl font-bold text-navy-950 sm:text-2xl">
                  {title}
                </h1>
                {subtitle && (
                  <p className="mt-0.5 truncate text-sm text-ink-muted">{subtitle}</p>
                )}
              </div>
            </div>
            {actions && <div className="flex shrink-0 items-center gap-2.5">{actions}</div>}
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
