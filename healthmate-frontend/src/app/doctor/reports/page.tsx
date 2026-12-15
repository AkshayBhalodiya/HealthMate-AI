'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { FileText } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { doctorService } from '@/services/doctor.service';

export default function DoctorReportsPage() {
  const { user, signOut } = useAuth();
  const { data: patients } = useQuery({
    queryKey: ['doctor-patients'],
    queryFn: () => doctorService.listAssignedPatients(),
    enabled: Boolean(user),
  });

  return (
    <AppShell
      userName={user?.fullName}
      userEmail={user?.email}
      onSignOut={signOut}
    >
      <div className="mx-auto max-w-5xl space-y-6">
        <h1 className="text-2xl font-bold text-[#0F172A]">
          Authorized Patient Reports
        </h1>
        {!patients || patients.length === 0 ? (
          <EmptyState
            icon={<FileText className="h-6 w-6" />}
            title="No assigned patient reports"
            description="Select an assigned patient to view their shared or clinical reports."
          />
        ) : (
          <div className="space-y-3">
            {patients.map((p) => (
              <Card key={p._id}>
                <CardContent className="flex items-center justify-between p-4">
                  <span className="text-sm font-medium text-[#0F172A]">
                    {p.fullName}
                  </span>
                  <Link
                    href={`/doctor/patients/${p._id}`}
                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#2563EB]"
                  >
                    Open Patient Reports
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
