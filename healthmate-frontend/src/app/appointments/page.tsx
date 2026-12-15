'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Calendar } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { doctorService } from '@/services/doctor.service';

export default function AppointmentsPage() {
  const { user, signOut } = useAuth();
  const [doctorId, setDoctorId] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [reason, setReason] = useState('');
  const [booking, setBooking] = useState(false);

  const { data: doctors } = useQuery({
    queryKey: ['doctor-directory'],
    queryFn: () => doctorService.listDirectory(),
    enabled: Boolean(user),
  });

  const { data: appointments, isLoading, isError, refetch } = useQuery({
    queryKey: ['my-appointments'],
    queryFn: () => doctorService.listAppointments(),
    enabled: Boolean(user),
  });

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctorId || !scheduledAt) return;
    setBooking(true);
    try {
      await doctorService.createAppointment({
        doctorId,
        scheduledAt: new Date(scheduledAt).toISOString(),
        reason: reason || undefined,
      });
      setReason('');
      await refetch();
    } finally {
      setBooking(false);
    }
  };

  const handleCancel = async (id: string) => {
    await doctorService.updateAppointment(id, { status: 'CANCELLED' });
    await refetch();
  };

  return (
    <AppShell
      userName={user?.fullName}
      userEmail={user?.email}
      onSignOut={signOut}
    >
      <div className="mx-auto max-w-5xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Appointments</h1>
          <p className="text-sm text-[#64748B]">
            Schedule and manage your doctor consultations.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Book an Appointment</CardTitle>
            <CardDescription>
              Select a verified doctor and preferred date/time.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleBook} className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="docSelect">Doctor</Label>
                <select
                  id="docSelect"
                  value={doctorId}
                  onChange={(e) => setDoctorId(e.target.value)}
                  className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                  required
                >
                  <option value="">Select doctor...</option>
                  {doctors?.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.specialization} ({d.licenseNumber})
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="apptDate">Date &amp; Time</Label>
                <Input
                  id="apptDate"
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="apptReason">Reason (Optional)</Label>
                <Input
                  id="apptReason"
                  placeholder="Report follow-up"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
              </div>
              <div className="sm:col-span-3">
                <Button type="submit" disabled={booking || !doctorId}>
                  {booking ? 'Booking...' : 'Book Appointment'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {isLoading ? (
          <Skeleton className="h-40 w-full" />
        ) : isError || !appointments ? (
          <ErrorState onRetry={() => refetch()} />
        ) : appointments.length === 0 ? (
          <EmptyState
            icon={<Calendar className="h-6 w-6" />}
            title="No appointments scheduled"
            description="Book a consultation above to connect with a doctor."
          />
        ) : (
          <div className="space-y-3">
            {appointments.map((a) => (
              <Card key={a._id}>
                <CardContent className="flex items-center justify-between p-4">
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">
                      {new Date(a.scheduledAt).toLocaleString()}
                    </p>
                    <p className="text-xs text-[#64748B]">
                      {a.reason || 'General consultation'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        a.status === 'SCHEDULED'
                          ? 'primary'
                          : a.status === 'COMPLETED'
                            ? 'success'
                            : 'danger'
                      }
                    >
                      {a.status}
                    </Badge>
                    {a.status === 'SCHEDULED' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCancel(a._id)}
                      >
                        Cancel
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
