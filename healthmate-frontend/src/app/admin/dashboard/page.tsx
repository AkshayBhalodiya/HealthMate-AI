'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Building2, FileText, ShieldCheck, Users } from 'lucide-react';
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

  const adminLinks = [
    { href: '/admin/hospitals', label: 'Hospitals' },
    { href: '/admin/departments', label: 'Departments' },
    { href: '/admin/doctors', label: 'Doctors' },
    { href: '/admin/patients', label: 'Patients' },
    { href: '/admin/laboratories', label: 'Laboratories' },
    { href: '/admin/billing', label: 'Billing' },
    { href: '/admin/users', label: 'Users' },
    { href: '/admin/roles', label: 'Roles' },
    { href: '/admin/audit-logs', label: 'Audit Logs' },
  ];

  return (
    <AppShell
      userName={user?.fullName}
      userEmail={user?.email}
      onSignOut={signOut}
    >
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">
            Hospital &amp; Platform Administration
          </h1>
          <p className="text-sm text-[#64748B]">
            System analytics, hospital operations, role management, and audit
            logs.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {adminLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:bg-slate-50"
            >
              {l.label}
            </Link>
          ))}
        </div>

        {isLoading ? (
          <Skeleton className="h-36 w-full" />
        ) : isError || !data ? (
          <ErrorState
            title="Admin access required"
            description="Sign in with SUPER_ADMIN or HOSPITAL_ADMIN role to view platform analytics."
            onRetry={() => refetch()}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs text-[#64748B]">
                  Total Users
                </CardTitle>
                <Users className="h-4 w-4 text-[#2563EB]" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{data.totalUsers}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs text-[#64748B]">
                  Hospitals
                </CardTitle>
                <Building2 className="h-4 w-4 text-[#16A34A]" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{data.totalHospitals}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs text-[#64748B]">
                  Doctors
                </CardTitle>
                <ShieldCheck className="h-4 w-4 text-[#D97706]" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{data.totalDoctors}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs text-[#64748B]">
                  Reports / Analyses
                </CardTitle>
                <FileText className="h-4 w-4 text-[#2563EB]" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {data.totalReports} / {data.totalAnalyses}
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </AppShell>
  );
}
