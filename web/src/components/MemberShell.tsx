'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import type { GymSettings, Profile } from '@/lib/types';
import {
  CreditCard,
  Dumbbell,
  Flame,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  QrCode,
  ShieldCheck,
  X,
} from 'lucide-react';

export function MemberShell({
  profile,
  settings,
  title,
  children,
}: {
  profile: Profile;
  settings: GymSettings;
  title: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  async function handleSignOut() {
    if (process.env.NEXT_PUBLIC_DEMO_MODE === 'true') {
      await fetch('/api/demo/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'logout' }),
      });
    } else {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    router.push('/');
    router.refresh();
  }

  const navLinks = [
    { href: '/dashboard', label: 'Membership', icon: LayoutDashboard },
    { href: '/dashboard/plans', label: 'Workout & Diet', icon: Flame },
    { href: '/dashboard/renew', label: 'Packages & UPI', icon: CreditCard },
    { href: '/dashboard/history', label: 'Payments & Entries', icon: History },
    {
      href: `/checkin?token=${encodeURIComponent(settings.desk_qr_token)}`,
      label: 'Gym Check-In',
      icon: QrCode,
    },
  ];

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white p-4">
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5">
            <img
              src="/infinity-logo.png"
              alt="Infinity Gym"
              className="h-10 w-10 shrink-0 rounded-lg bg-white/95 object-contain p-0.5 shadow-sm"
            />
            <div>
              <div className="text-sm font-bold text-slate-900">Infinity Gym</div>
              <div className="text-[11px] font-medium text-slate-400">Member Portal</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 md:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === '/dashboard'
                ? pathname === '/dashboard'
                : pathname.startsWith(item.href.split('?')[0]);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-[#f36100] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-slate-200 pt-4">
        {profile.role === 'admin' && (
          <Link
            href="/admin"
            className="flex w-full items-center gap-2 rounded-xl border border-orange-500/30 bg-orange-500/15 px-3 py-2 text-xs font-semibold text-orange-400 hover:bg-orange-500/25"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Admin CRM</span>
          </Link>
        )}
        <button
          onClick={handleSignOut}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-700"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="portal-theme flex min-h-screen bg-[#0a0a0a] text-white">
      {/* Desktop Left Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white md:sticky md:top-0 md:block md:h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-50 h-full w-64 border-r border-slate-200 bg-white shadow-xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 md:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base font-bold text-slate-900 sm:text-lg">{title}</h1>
              <p className="truncate text-xs text-slate-500">
                {profile.full_name} • {profile.email}
              </p>
            </div>
          </div>
          <Link
            href={`/checkin?token=${encodeURIComponent(settings.desk_qr_token)}`}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-[#f36100] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#bf4b00]"
          >
            <QrCode className="h-4 w-4" />
            Gym Check-In
          </Link>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 space-y-6">
          {children}
        </main>
      </div>
    </div>
  );
}
