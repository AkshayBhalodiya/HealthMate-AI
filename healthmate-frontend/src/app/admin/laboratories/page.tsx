'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { adminService } from '@/services/admin.service';

export default function AdminLaboratoriesPage() {
  const { user, signOut } = useAuth();
  const { data: departments } = useQuery({
    queryKey: ['admin-departments'],
    queryFn: () => adminService.listDepartments(),
    enabled: Boolean(user),
  });

  const labs = (departments || []).filter((d) =>
    /lab|path|diag/i.test(`${d.name} ${d.code}`),
  );

  return (
    <AppShell
      userName={user?.fullName}
      userEmail={user?.email}
      onSignOut={signOut}
    >
      <div className="mx-auto max-w-5xl space-y-6">
        <h1 className="text-2xl font-bold text-[#0F172A]">
          Laboratory Operations
        </h1>
        {labs.length === 0 ? (
          <EmptyState
            title="No laboratory departments configured"
            description="Add a Pathology or Diagnostics department under Departments to manage lab operations."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {labs.map((l) => (
              <Card key={l._id}>
                <CardHeader>
                  <CardTitle className="text-base">{l.name}</CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-[#64748B]">
                  Department Code: {l.code}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
