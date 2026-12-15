'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  Bell,
  Bot,
  Building2,
  Calendar,
  ClipboardList,
  CreditCard,
  FileText,
  FlaskConical,
  FolderHeart,
  HeartPulse,
  KeyRound,
  LayoutDashboard,
  Settings,
  Share2,
  ShieldCheck,
  Sparkles,
  Upload,
  User,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '@/components/providers/auth-provider';
import { useLanguage } from '@/components/providers/language-provider';
import { cn } from '@/lib/utils';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();
  const { t } = useLanguage();

  const role = user?.role || 'PATIENT';
  const isAdminRole = role === 'SUPER_ADMIN' || role === 'HOSPITAL_ADMIN';
  const isDoctorPortal =
    role === 'DOCTOR' ||
    (role === 'SUPER_ADMIN' && pathname?.startsWith('/doctor'));
  const isAdminPortal = isAdminRole && !isDoctorPortal;

  const patientNav = [
    { href: '/dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { href: '/reports', label: t.nav.reports, icon: FileText },
    { href: '/health-timeline', label: t.nav.healthTimeline, icon: Activity },
    { href: '/ai-assistant', label: t.nav.aiAssistant, icon: Bot },
    { href: '/medical-history', label: t.nav.medicalHistory, icon: FolderHeart },
    { href: '/appointments', label: t.nav.appointments, icon: Calendar },
    { href: '/shared-records', label: t.nav.sharedRecords, icon: Share2 },
    { href: '/notifications', label: t.nav.notifications, icon: Bell },
    { href: '/profile', label: t.nav.profile, icon: User },
    { href: '/settings', label: t.nav.settings, icon: Settings },
  ];

  const doctorNav = [
    { href: '/doctor/dashboard', label: 'Doctor Dashboard', icon: LayoutDashboard },
    { href: '/doctor/patients', label: 'Assigned Patients', icon: Users },
    { href: '/doctor/appointments', label: 'Appointments', icon: Calendar },
    { href: '/doctor/prescriptions', label: 'Prescriptions', icon: ClipboardList },
    { href: '/doctor/reports', label: 'Patient Reports', icon: FileText },
    { href: '/doctor/profile', label: 'Doctor Profile', icon: User },
  ];

  const adminNav = [
    { href: '/admin/dashboard', label: 'Admin Dashboard', icon: LayoutDashboard },
    { href: '/admin/users', label: 'User Management', icon: Users },
    { href: '/admin/roles', label: 'Roles & Rights', icon: KeyRound },
    { href: '/admin/hospitals', label: 'Hospitals', icon: Building2 },
    { href: '/admin/departments', label: 'Departments', icon: ClipboardList },
    { href: '/admin/doctors', label: 'Doctors', icon: ShieldCheck },
    { href: '/admin/patients', label: 'Patients', icon: User },
    { href: '/admin/laboratories', label: 'Laboratories', icon: FlaskConical },
    ...(role === 'SUPER_ADMIN'
      ? [{ href: '/admin/billing', label: 'Billing & Plans', icon: CreditCard }]
      : []),
    { href: '/admin/audit-logs', label: 'Audit Logs', icon: FileText },
  ];

  const navItems = isAdminPortal
    ? adminNav
    : isDoctorPortal
      ? doctorNav
      : patientNav;

  const portalLabel =
    role === 'SUPER_ADMIN'
      ? 'Super Admin'
      : role === 'HOSPITAL_ADMIN'
        ? 'Hospital Admin'
        : isDoctorPortal
          ? 'Doctor Portal'
          : 'Patient Portal';

  const homeHref = isAdminPortal
    ? '/admin/dashboard'
    : isDoctorPortal
      ? '/doctor/dashboard'
      : '/dashboard';

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200/80 bg-white transition-transform duration-200 lg:static lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
          <Link href={homeHref} className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white shadow-xs">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold tracking-tight text-[#0F172A]">
                {t.appName}
              </p>
              <p className="text-[11px] font-medium text-[#2563EB]">
                {portalLabel}
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!isDoctorPortal && !isAdminPortal && (
          <div className="space-y-2 px-3 pt-4 pb-1">
            <Link
              href="/reports/upload"
              onClick={onClose}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-all hover:bg-[#1D4ED8]"
            >
              <Upload className="h-4 w-4" />
              {t.nav.uploadReport}
            </Link>
            <Link
              href="/analyze"
              onClick={onClose}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/70 px-3 py-2 text-[11px] font-semibold text-[#2563EB] transition-colors hover:bg-blue-100/70"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Quick Analyzer
            </Link>
          </div>
        )}

        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Main">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== '/dashboard' &&
                item.href !== '/doctor/dashboard' &&
                item.href !== '/admin/dashboard' &&
                pathname?.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                  active
                    ? 'bg-blue-50/90 text-[#2563EB] shadow-[inset_3px_0_0_0_#2563EB]'
                    : 'text-[#64748B] hover:bg-slate-50 hover:text-[#0F172A]',
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 bg-slate-50/60 p-4">
          <p className="text-[11px] leading-relaxed text-[#64748B]">
            Educational insights only. Always consult a qualified doctor for
            diagnosis or treatment.
          </p>
        </div>
      </aside>
    </>
  );
}
