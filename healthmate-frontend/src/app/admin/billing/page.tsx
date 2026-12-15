'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { adminService } from '@/services/admin.service';

export default function AdminBillingPage() {
  const { user, signOut } = useAuth();
  const { data } = useQuery({
    queryKey: ['admin-subscriptions'],
    queryFn: () => adminService.listSubscriptions(),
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
          Billing &amp; Subscriptions
        </h1>
        {!data || data.length === 0 ? (
          <EmptyState
            title="No active subscriptions"
            description="Hospital and patient subscription records will appear here."
          />
        ) : (
          <div className="space-y-3">
            {data.map((s) => (
              <Card key={s._id}>
                <CardContent className="flex items-center justify-between p-4">
                  <span className="text-sm font-semibold">{s.plan}</span>
                  <Badge variant="primary">{s.status}</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
