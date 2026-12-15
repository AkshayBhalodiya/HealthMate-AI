'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { adminService } from '@/services/admin.service';

export default function AdminDoctorsPage() {
  const { user, signOut } = useAuth();
  const { data } = useQuery({
    queryKey: ['admin-doctors'],
    queryFn: () => adminService.listUsers('DOCTOR'),
    enabled: Boolean(user),
  });

  return (
    <AppShell
      userName={user?.fullName}
      userEmail={user?.email}
      onSignOut={signOut}
    >
      <div className="mx-auto max-w-5xl space-y-6">
        <h1 className="text-2xl font-bold text-[#0F172A]">Doctor Directory</h1>
        {!data || data.items.length === 0 ? (
          <EmptyState
            title="No doctor accounts yet"
            description="Assign the DOCTOR role in User Management to onboard doctors."
          />
        ) : (
          <div className="space-y-3">
            {data.items.map((d) => (
              <Card key={d._id}>
                <CardContent className="flex items-center justify-between p-4">
                  <div>
                    <p className="text-sm font-semibold">{d.fullName}</p>
                    <p className="text-xs text-[#64748B]">{d.email}</p>
                  </div>
                  <Badge variant="primary">{d.status}</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
