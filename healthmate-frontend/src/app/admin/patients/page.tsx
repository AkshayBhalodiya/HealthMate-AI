'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { adminService } from '@/services/admin.service';

export default function AdminPatientsPage() {
  const { user, signOut } = useAuth();
  const { data } = useQuery({
    queryKey: ['admin-patients'],
    queryFn: () => adminService.listUsers('PATIENT'),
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
          Registered Patients
        </h1>
        {!data || data.items.length === 0 ? (
          <EmptyState
            title="No patients registered"
            description="Patient accounts will appear here."
          />
        ) : (
          <div className="space-y-3">
            {data.items.map((p) => (
              <Card key={p._id}>
                <CardContent className="flex items-center justify-between p-4">
                  <div>
                    <p className="text-sm font-semibold">{p.fullName}</p>
                    <p className="text-xs text-[#64748B]">{p.email}</p>
                  </div>
                  <Badge variant="success">{p.status}</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
