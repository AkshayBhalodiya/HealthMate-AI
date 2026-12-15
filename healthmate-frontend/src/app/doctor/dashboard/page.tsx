'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Calendar, ClipboardList, Users } from 'lucide-react';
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

  return (
    <AppShell
      userName={user?.fullName}
      userEmail={user?.email}
      onSignOut={signOut}
    >
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A]">
              Doctor Portal Dashboard
            </h1>
            <p className="text-sm text-[#64748B]">
              Review assigned patients, appointments, reports, and prescriptions.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/doctor/patients"
              className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white"
            >
              Assigned Patients
            </Link>
            <Link
              href="/doctor/prescriptions"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0F172A]"
            >
              Prescriptions
            </Link>
            <Link
              href="/doctor/profile"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0F172A]"
            >
              Doctor Profile
            </Link>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-[#64748B]">
                Assigned Patients
              </CardTitle>
              <Users className="h-4 w-4 text-[#2563EB]" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-[#0F172A]">
                {patients?.length ?? 0}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-[#64748B]">
                Appointments
              </CardTitle>
              <Calendar className="h-4 w-4 text-[#D97706]" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-[#0F172A]">
                {appointments?.length ?? 0}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-[#64748B]">
                Issued Prescriptions
              </CardTitle>
              <ClipboardList className="h-4 w-4 text-[#16A34A]" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-[#0F172A]">
                {prescriptions?.length ?? 0}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
