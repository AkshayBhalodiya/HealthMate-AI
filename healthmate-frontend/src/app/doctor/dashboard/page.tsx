'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Calendar,
  ClipboardList,
  FileText,
  Stethoscope,
  User,
  Users,
} from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { doctorService } from '@/services/doctor.service';

export default function DoctorDashboardPage() {
  const { user, signOut } = useAuth();

  const { data: patients } = useQuery({
    queryKey: ['doctor-patients'],
    queryFn: () => doctorService.listAssignedPatients(),
    enabled: Boolean(user),
  });

  const { data: appointments } = useQuery({
    queryKey: ['doctor-appointments'],
    queryFn: () => doctorService.listAppointments(),
    enabled: Boolean(user),
  });

  const { data: prescriptions } = useQuery({
    queryKey: ['doctor-prescriptions'],
    queryFn: () => doctorService.listPrescriptions(),
    enabled: Boolean(user),
  });

  const doctorActions = [
    {
      href: '/doctor/patients',
      title: 'Assigned Patients',
      desc: 'View authorized patient profiles, histories, and shared reports.',
      icon: Users,
      tone: 'bg-blue-50 text-[#2563EB]',
    },
    {
      href: '/doctor/reports',
      title: 'Review Patient Reports',
      desc: 'Inspect lab reports, AI summaries, and add clinical annotations.',
      icon: FileText,
      tone: 'bg-emerald-50 text-[#16A34A]',
    },
    {
      href: '/doctor/appointments',
      title: 'Appointments',
      desc: 'Confirm, complete, or manage upcoming patient consultations.',
      icon: Calendar,
      tone: 'bg-amber-50 text-[#D97706]',
    },
    {
      href: '/doctor/prescriptions',
      title: 'Prescriptions',
      desc: 'Create structured prescriptions with dosage and instructions.',
      icon: ClipboardList,
      tone: 'bg-indigo-50 text-indigo-600',
    },
    {
      href: '/doctor/profile',
      title: 'Doctor Profile',
      desc: 'Update your specialization, license number, and clinic details.',
      icon: User,
      tone: 'bg-slate-100 text-[#0F172A]',
    },
  ];

  return (
    <AppShell
      userName={user?.fullName}
      userEmail={user?.email}
      onSignOut={signOut}
      allowedRoles={['DOCTOR', 'SUPER_ADMIN']}
    >
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-gradient-to-r from-[#0F172A] to-[#1D4ED8] p-6 text-white shadow-sm">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-200">
              <Stethoscope className="h-3.5 w-3.5" />
              Doctor Clinical Portal
            </p>
            <h1 className="mt-1 text-2xl font-bold">
              Welcome, {user?.fullName || 'Doctor'}
            </h1>
            <p className="mt-1 text-sm text-blue-100/90">
              Review authorized patient reports, annotate AI summaries, and
              manage consultations.
            </p>
          </div>
          <Link
            href="/doctor/patients"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-[#0F172A] shadow-xs hover:bg-blue-50"
          >
            Open Patient List
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="border-l-4 border-l-[#2563EB]">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-[#64748B]">
                Assigned Patients
              </CardTitle>
              <Users className="h-4 w-4 text-[#2563EB]" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-[#0F172A]">
                {patients?.length ?? 0}
              </p>
              <p className="mt-1 text-xs text-[#64748B]">
                Active authorized records
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-[#D97706]">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-[#64748B]">
                Appointments
              </CardTitle>
              <Calendar className="h-4 w-4 text-[#D97706]" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-[#0F172A]">
                {appointments?.length ?? 0}
              </p>
              <p className="mt-1 text-xs text-[#64748B]">
                Scheduled consultations
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-[#16A34A]">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-[#64748B]">
                Prescriptions Issued
              </CardTitle>
              <ClipboardList className="h-4 w-4 text-[#16A34A]" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-[#0F172A]">
                {prescriptions?.length ?? 0}
              </p>
              <p className="mt-1 text-xs text-[#64748B]">
                Digital clinical records
              </p>
            </CardContent>
          </Card>
        </div>

        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[#64748B]">
            Clinical Workspace
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {doctorActions.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} className="group">
                  <Card className="h-full transition-all group-hover:-translate-y-0.5 group-hover:border-blue-200 group-hover:shadow-md">
                    <CardContent className="flex items-start gap-4 p-5">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.tone}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#0F172A] group-hover:text-[#2563EB]">
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                          {item.desc}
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
