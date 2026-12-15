'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, ShieldCheck, XCircle } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const ROLE_MATRIX = [
  {
    role: 'PATIENT',
    badge: 'Own Records Only',
    summary:
      'Manages personal health profile, uploads medical reports, views AI summaries in EN/HI/GU, asks AI Assistant, downloads PDFs, and controls sharing/consents.',
    portal: '/dashboard',
  },
  {
    role: 'DOCTOR',
    badge: 'Assigned Patients',
    summary:
      'Views assigned/shared patients, reviews lab reports and AI analyses, adds clinical notes, manages appointments, and issues prescriptions.',
    portal: '/doctor/dashboard',
  },
  {
    role: 'HOSPITAL_ADMIN',
    badge: 'Hospital Operations',
    summary:
      'Manages hospital profile, departments, doctors, hospital patients, laboratory operations, and views platform users & audit logs.',
    portal: '/admin/dashboard',
  },
  {
    role: 'SUPER_ADMIN',
    badge: 'Full Platform Control',
    summary:
      'Full system governance: manages hospitals, doctors, patients, user roles & account status, billing/subscriptions, platform settings, and audit logs.',
    portal: '/admin/dashboard',
  },
];

const PERMISSION_ROWS = [
  {
    capability: 'Upload & Analyze Own Reports + AI Assistant',
    patient: true,
    doctor: false,
    hospitalAdmin: false,
    superAdmin: true,
  },
  {
    capability: 'Share Reports & Manage Consents',
    patient: true,
    doctor: false,
    hospitalAdmin: false,
    superAdmin: true,
  },
  {
    capability: 'Review Assigned Patient Reports & Add Clinical Notes',
    patient: false,
    doctor: true,
    hospitalAdmin: false,
    superAdmin: true,
  },
  {
    capability: 'Create Prescriptions & Manage Doctor Appointments',
    patient: false,
    doctor: true,
    hospitalAdmin: true,
    superAdmin: true,
  },
  {
    capability: 'Manage Hospitals, Departments & Laboratories',
    patient: false,
    doctor: false,
    hospitalAdmin: true,
    superAdmin: true,
  },
  {
    capability: 'View Users & Audit Logs',
    patient: false,
    doctor: false,
    hospitalAdmin: true,
    superAdmin: true,
  },
  {
    capability: 'Change User Roles, Suspend Accounts & Billing',
    patient: false,
    doctor: false,
    hospitalAdmin: false,
    superAdmin: true,
  },
];

function PermIcon({ allowed }: { allowed: boolean }) {
  return allowed ? (
    <CheckCircle2 className="mx-auto h-4 w-4 text-[#16A34A]" />
  ) : (
    <XCircle className="mx-auto h-4 w-4 text-slate-300" />
  );
}

export default function AdminRolesPage() {
  const { user, signOut } = useAuth();

  return (
    <AppShell
      userName={user?.fullName}
      userEmail={user?.email}
      onSignOut={signOut}
      allowedRoles={['SUPER_ADMIN', 'HOSPITAL_ADMIN']}
    >
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A]">
              Roles &amp; Rights Matrix (RBAC)
            </h1>
            <p className="text-sm text-[#64748B]">
              Backend-enforced permissions for every user role across HealthMate
              AI.
            </p>
          </div>
          <Link
            href="/admin/users"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to User Management
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {ROLE_MATRIX.map((item) => (
            <Card key={item.role} className="border-slate-200/80">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="flex items-center gap-2 text-sm font-mono text-[#2563EB]">
                  <ShieldCheck className="h-4 w-4" />
                  {item.role}
                </CardTitle>
                <Badge variant="primary">{item.badge}</Badge>
              </CardHeader>
              <CardContent className="space-y-2 text-xs leading-relaxed text-[#475569]">
                <p>{item.summary}</p>
                <p className="font-mono text-[11px] text-[#64748B]">
                  Default Portal: {item.portal}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Module-by-Module Rights Comparison
            </CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs text-[#64748B]">
                  <th className="px-5 py-3 font-semibold">Capability / Right</th>
                  <th className="px-4 py-3 text-center font-semibold">
                    PATIENT
                  </th>
                  <th className="px-4 py-3 text-center font-semibold">
                    DOCTOR
                  </th>
                  <th className="px-4 py-3 text-center font-semibold">
                    HOSPITAL_ADMIN
                  </th>
                  <th className="px-4 py-3 text-center font-semibold">
                    SUPER_ADMIN
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {PERMISSION_ROWS.map((row) => (
                  <tr key={row.capability}>
                    <td className="px-5 py-3 text-xs font-medium text-[#0F172A] sm:text-sm">
                      {row.capability}
                    </td>
                    <td className="px-4 py-3">
                      <PermIcon allowed={row.patient} />
                    </td>
                    <td className="px-4 py-3">
                      <PermIcon allowed={row.doctor} />
                    </td>
                    <td className="px-4 py-3">
                      <PermIcon allowed={row.hospitalAdmin} />
                    </td>
                    <td className="px-4 py-3">
                      <PermIcon allowed={row.superAdmin} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
