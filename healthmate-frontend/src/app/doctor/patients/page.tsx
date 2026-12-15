'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Users } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import { doctorService } from '@/services/doctor.service';

export default function DoctorPatientsPage() {
  const { user, signOut } = useAuth();
  const { data, isLoading, isError, refetch } = useQuery({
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
          Assigned Patients
        </h1>
        {isLoading ? (
          <Skeleton className="h-40 w-full" />
        ) : isError || !data ? (
          <ErrorState onRetry={() => refetch()} />
        ) : data.length === 0 ? (
          <EmptyState
            icon={<Users className="h-6 w-6" />}
            title="No assigned patients"
            description="Patients who book an appointment with you appear here."
          />
        ) : (
          <div className="space-y-3">
            {data.map((p) => (
              <Card key={p._id}>
                <CardContent className="flex items-center justify-between p-4">
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">
                      {p.fullName}
                    </p>
                    <p className="text-xs text-[#64748B]">{p.email}</p>
                  </div>
                  <Link
                    href={`/doctor/patients/${p._id}`}
                    className="rounded-xl border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-slate-50"
                  >
                    View Records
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
