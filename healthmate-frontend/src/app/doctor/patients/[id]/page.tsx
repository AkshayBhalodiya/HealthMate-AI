'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import { doctorService } from '@/services/doctor.service';

export default function DoctorPatientDetailPage() {
  const params = useParams<{ id: string }>();
  const { user, signOut } = useAuth();
  const patientId = params?.id;

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['doctor-patient-detail', patientId],
    queryFn: () => doctorService.getPatientRecord(patientId),
    enabled: Boolean(user && patientId),
  });

  return (
    <AppShell
      userName={user?.fullName}
      userEmail={user?.email}
      onSignOut={signOut}
    >
      <div className="mx-auto max-w-5xl space-y-6">
        <Link
          href="/doctor/patients"
          className="text-sm font-medium text-[#64748B] hover:text-[#0F172A]"
        >
          ← Back to Patients
        </Link>

        {isLoading ? (
          <Skeleton className="h-48 w-full" />
        ) : isError || !data ? (
          <ErrorState onRetry={() => refetch()} />
        ) : (
          <>
            <Card>
              <CardHeader>
                <CardTitle>{data.patient.fullName}</CardTitle>
                <p className="text-xs text-[#64748B]">
                  {data.patient.email} {data.patient.phone ? `• ${data.patient.phone}` : ''}
                </p>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Patient Reports</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {data.reports.length === 0 ? (
                  <p className="text-xs text-[#64748B]">No reports uploaded.</p>
                ) : (
                  data.reports.map((r) => (
                    <div
                      key={r._id}
                      className="flex items-center justify-between rounded-xl border border-slate-200 p-3"
                    >
                      <div>
                        <p className="text-sm font-medium text-[#0F172A]">
                          {r.originalFileName}
                        </p>
                        <p className="text-xs text-[#64748B]">{r.reportType}</p>
                      </div>
                      <Badge variant="primary">{r.status}</Badge>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </AppShell>
  );
}
