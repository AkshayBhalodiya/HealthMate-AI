'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ClipboardList } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { doctorService } from '@/services/doctor.service';

export default function DoctorPrescriptionsPage() {
  const { user, signOut } = useAuth();
  const [patientId, setPatientId] = useState('');
  const [medName, setMedName] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState('');
  const [duration, setDuration] = useState('');
  const [notes, setNotes] = useState('');

  const { data: patients } = useQuery({
    queryKey: ['doctor-patients'],
    queryFn: () => doctorService.listAssignedPatients(),
    enabled: Boolean(user),
  });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['doctor-prescriptions'],
    queryFn: () => doctorService.listPrescriptions(),
    enabled: Boolean(user),
  });

  const handleIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId || !medName) return;
    await doctorService.createPrescription({
      patientId,
      medications: [{ name: medName, dosage, frequency, duration }],
      diagnosisNotes: notes || undefined,
    });
    setMedName('');
    setDosage('');
    setFrequency('');
    setDuration('');
    setNotes('');
    await refetch();
  };

  return (
    <AppShell
      userName={user?.fullName}
      userEmail={user?.email}
      onSignOut={signOut}
    >
      <div className="mx-auto max-w-5xl space-y-6">
        <h1 className="text-2xl font-bold text-[#0F172A]">Prescriptions</h1>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Issue Prescription</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleIssue} className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="rxPatient">Assigned Patient</Label>
                <select
                  id="rxPatient"
                  value={patientId}
                  onChange={(e) => setPatientId(e.target.value)}
                  className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                  required
                >
                  <option value="">Select patient...</option>
                  {patients?.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.fullName} ({p.email})
                    </option>
                  ))}
                </select>
              </div>
              <Input
                placeholder="Medication name"
                value={medName}
                onChange={(e) => setMedName(e.target.value)}
                required
              />
              <Input
                placeholder="Dosage (e.g., 500 mg)"
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
                required
              />
              <Input
                placeholder="Frequency (e.g., Twice daily)"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                required
              />
              <Input
                placeholder="Duration (e.g., 7 days)"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                required
              />
              <Input
                className="sm:col-span-2"
                placeholder="Clinical notes (optional)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
              <div>
                <Button type="submit" disabled={!patientId}>
                  Issue Prescription
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {isLoading ? (
          <Skeleton className="h-32 w-full" />
        ) : isError || !data ? (
          <ErrorState onRetry={() => refetch()} />
        ) : data.length === 0 ? (
          <EmptyState
            icon={<ClipboardList className="h-6 w-6" />}
            title="No prescriptions issued yet"
            description="Prescriptions issued to assigned patients will appear here."
          />
        ) : (
          <div className="space-y-3">
            {data.map((rx) => (
              <Card key={rx._id}>
                <CardContent className="p-4">
                  <p className="text-xs text-[#64748B]">
                    Issued {new Date(rx.issuedAt).toLocaleString()}
                  </p>
                  <ul className="mt-2 list-disc pl-5 text-sm text-[#0F172A]">
                    {rx.medications.map((m, idx) => (
                      <li key={idx}>
                        {m.name} — {m.dosage} ({m.frequency}, {m.duration})
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
