'use client';

import React from 'react';
import Link from 'next/link';
import {
  Bell,
  LogOut,
  Menu,
  Sparkles,
  Upload,
  Users,
} from 'lucide-react';
import { useAuth } from '@/components/providers/auth-provider';
import { useLanguage } from '@/components/providers/language-provider';
import { LanguageSwitcher } from './language-switcher';

interface HeaderProps {
  onMenuClick: () => void;
  userName?: string;
  userEmail?: string;
  onSignOut?: () => void;
}

export function Header({
  onMenuClick,
  userName,
  userEmail,
  onSignOut,
}: HeaderProps) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const role = user?.role || 'PATIENT';

  const initials = (userName || 'HM')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-xl p-2 text-[#64748B] hover:bg-slate-100 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="hidden items-center gap-2 sm:flex">
          <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-[#475569]">
            {role.replace('_', ' ')}
          </span>
          <p className="text-sm font-medium text-[#64748B]">{t.tagline}</p>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        {role === 'SUPER_ADMIN' || role === 'HOSPITAL_ADMIN' ? (
          <Link
            href="/admin/users"
            className="hidden items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/70 px-3 py-1.5 text-xs font-semibold text-[#2563EB] transition-colors hover:bg-blue-100/70 sm:inline-flex"
          >
            <Users className="h-3.5 w-3.5" />
            Users &amp; Rights
          </Link>
        ) : role === 'DOCTOR' ? (
          <Link
            href="/doctor/patients"
            className="hidden items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/70 px-3 py-1.5 text-xs font-semibold text-[#2563EB] transition-colors hover:bg-blue-100/70 sm:inline-flex"
          >
            <Users className="h-3.5 w-3.5" />
            My Patients
          </Link>
        ) : (
          <>
            <Link
              href="/analyze"
              className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-slate-50 md:inline-flex"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#2563EB]" />
              Quick Analyzer
            </Link>
            <Link
              href="/reports/upload"
              className="hidden items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/70 px-3 py-1.5 text-xs font-semibold text-[#2563EB] transition-colors hover:bg-blue-100/70 sm:inline-flex"
            >
              <Upload className="h-3.5 w-3.5" />
              Upload
            </Link>
          </>
        )}

        <LanguageSwitcher />

        <Link
          href="/notifications"
          className="relative rounded-xl border border-slate-200 bg-white p-2 text-[#64748B] transition-colors hover:bg-slate-50 hover:text-[#0F172A]"
          aria-label={t.nav.notifications}
        >
          <Bell className="h-4 w-4" />
        </Link>

        {userName ? (
          <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-[11px] font-bold text-white">
              {initials}
            </div>
            <div className="hidden text-left sm:block">
              <p className="text-xs font-semibold leading-tight text-[#0F172A]">
                {userName}
              </p>
              {userEmail && (
                <p className="text-[11px] leading-tight text-[#64748B]">
                  {userEmail}
                </p>
              )}
            </div>
            {onSignOut && (
              <button
                type="button"
                onClick={onSignOut}
                className="ml-1 rounded-lg p-1 text-[#64748B] transition-colors hover:bg-red-50 hover:text-[#DC2626]"
                aria-label={t.actions.signOut}
                title={t.actions.signOut}
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        ) : (
          <Link
            href="/login"
            className="rounded-xl bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
          >
            {t.actions.signIn}
          </Link>
        )}
      </div>
    </header>
  );
}
