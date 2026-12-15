'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Building2,
  ClipboardList,
  CreditCard,
  FileText,
  FlaskConical,
  KeyRound,
  ShieldCheck,
  User,
  Users,
} from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import { adminService } from '@/services/admin.service';

export default function AdminDashboardPage() {
  const { user, signOut } = useAuth();
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: () => adminService.getAnalytics(),
    enabled: Boolean(user),
  });

  const adminModules = [
    {
      href: '/admin/users',
      title: 'User Management',
      desc: 'Search accounts, assign roles, and activate or suspend users.',
      icon: Users,
      tone: 'bg-blue-50 text-[#2563EB]',
    },
    {
      href: '/admin/roles',
      title: 'Roles & Rights (RBAC)',
      desc: 'Inspect module-level permissions for every platform role.',
      icon: KeyRound,
      tone: 'bg-indigo-50 text-indigo-600',
    },
    {
      href: '/admin/hospitals',
      title: 'Hospitals',
      desc: 'Register and manage hospitals and medical centers.',
      icon: Building2,
      tone: 'bg-emerald-50 text-[#16A34A]',
    },
    {
      href: '/admin/departments',
      title: 'Departments',
      desc: 'Organize clinical departments within each hospital.',
      icon: ClipboardList,
      tone: 'bg-amber-50 text-[#D97706]',
    },
    {
      href: '/admin/doctors',
      title: 'Doctors Directory',
      desc: 'View verified doctors and clinical specialists.',
      icon: ShieldCheck,
      tone: 'bg-blue-50 text-[#2563EB]',
    },
    {
      href: '/admin/patients',
      title: 'Patients Directory',
      desc: 'Overview of registered patient accounts.',
      icon: User,
      tone: 'bg-emerald-50 text-[#16A34A]',
    },
    {
      href: '/admin/laboratories',
      title: 'Laboratories',
      desc: 'Monitor laboratory report processing and review queues.',
      icon: FlaskConical,
      tone: 'bg-purple-50 text-purple-600',
    },
    ...(user?.role === 'SUPER_ADMIN'
      ? [
          {
            href: '/admin/billing',
            title: 'Billing & Plans',
            desc: 'Manage hospital and platform subscriptions.',
            icon: CreditCard,
            tone: 'bg-amber-50 text-[#D97706]',
          },
        ]
      : []),
    {
      href: '/admin/audit-logs',
      title: 'Audit Logs',
      desc: 'Security trail of role updates, shares, and report actions.',
      icon: FileText,
      tone: 'bg-slate-100 text-[#0F172A]',
    },
  ];

  return (
    <AppShell
      userName={user?.fullName}
      userEmail={user?.email}
      onSignOut={signOut}
      allowedRoles={['SUPER_ADMIN', 'HOSPITAL_ADMIN']}
    >
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-gradient-to-r from-[#0F172A] to-[#1E3A8A] p-6 text-white shadow-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-200">
              {user?.role?.replace('_', ' ') || 'ADMIN'} PORTAL
            </p>
            <h1 className="mt-1 text-2xl font-bold">
              Hospital &amp; Platform Administration
            </h1>
            <p className="mt-1 text-sm text-blue-100/90">
              Manage users, role rights, hospitals, departments, and security
              audit logs from one place.
            </p>
          </div>
          <Link
            href="/admin/users"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-[#0F172A] shadow-xs hover:bg-blue-50"
          >
            Manage Users &amp; Rights
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
          </div>
        ) : isError || !data ? (
          <ErrorState
            title="Could not load platform analytics"
            description="Verify your admin session and try again."
            onRetry={() => refetch()}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="border-l-4 border-l-[#2563EB]">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-medium text-[#64748B]">
                  Total Users
                </CardTitle>
                <Users className="h-4 w-4 text-[#2563EB]" />
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-[#0F172A]">
                  {data.totalUsers}
                </p>
                <p className="mt-1 text-xs text-[#64748B]">
                  {data.totalPatients} patients registered
                </p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-[#16A34A]">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-medium text-[#64748B]">
                  Hospitals
                </CardTitle>
                <Building2 className="h-4 w-4 text-[#16A34A]" />
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-[#0F172A]">
                  {data.totalHospitals}
                </p>
                <p className="mt-1 text-xs text-[#64748B]">
                  Active healthcare facilities
                </p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-[#D97706]">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-medium text-[#64748B]">
                  Doctors
                </CardTitle>
                <ShieldCheck className="h-4 w-4 text-[#D97706]" />
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-[#0F172A]">
                  {data.totalDoctors}
                </p>
                <p className="mt-1 text-xs text-[#64748B]">
                  Verified clinical providers
                </p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-[#2563EB]">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-medium text-[#64748B]">
                  Reports &amp; AI Analyses
                </CardTitle>
                <FileText className="h-4 w-4 text-[#2563EB]" />
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-[#0F172A]">
                  {data.totalReports} / {data.totalAnalyses}
                </p>
                <p className="mt-1 text-xs text-[#64748B]">
                  Processed medical documents
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[#64748B]">
            Administration Modules
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {adminModules.map((mod) => {
              const Icon = mod.icon;
              return (
                <Link key={mod.href} href={mod.href} className="group">
                  <Card className="h-full transition-all group-hover:-translate-y-0.5 group-hover:border-blue-200 group-hover:shadow-md">
                    <CardContent className="flex items-start gap-4 p-5">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${mod.tone}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#0F172A] group-hover:text-[#2563EB]">
                          {mod.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                          {mod.desc}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
