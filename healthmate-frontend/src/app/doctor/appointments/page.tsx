'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Calendar } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import { doctorService } from '@/services/doctor.service';

export default function DoctorAppointmentsPage() {
  const { user, signOut } = useAuth();
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['doctor-appointments'],
    queryFn: () => doctorService.listAppointments(),
    enabled: Boolean(user),
  });

  const markCompleted = async (id: string) => {
    await doctorService.updateAppointment(id, { status: 'COMPLETED' });
    await refetch();
  };

  return (
    <AppShell
      userName={user?.fullName}
      userEmail={user?.email}
      onSignOut={signOut}
    >
      <div className="mx-auto max-w-5xl space-y-6">
        <h1 className="text-2xl font-bold text-[#0F172A]">
          Doctor Appointments
        </h1>
        {isLoading ? (
          <Skeleton className="h-40 w-full" />
        ) : isError || !data ? (
          <ErrorState onRetry={() => refetch()} />
        ) : data.length === 0 ? (
          <EmptyState
            icon={<Calendar className="h-6 w-6" />}
            title="No appointments scheduled"
            description="Patient bookings will appear here."
          />
        ) : (
          <div className="space-y-3">
            {data.map((a) => (
              <Card key={a._id}>
                <CardContent className="flex items-center justify-between p-4">
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">
                      {new Date(a.scheduledAt).toLocaleString()}
                    </p>
                    <p className="text-xs text-[#64748B]">
                      {a.reason || 'Consultation'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="primary">{a.status}</Badge>
                    {a.status === 'SCHEDULED' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => markCompleted(a._id)}
                      >
                        Mark Completed
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
