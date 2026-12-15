'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { adminService } from '@/services/admin.service';

export default function AdminAuditLogsPage() {
  const { user, signOut } = useAuth();
  const { data } = useQuery({
    queryKey: ['admin-audit-logs'],
    queryFn: () => adminService.listAuditLogs(),
    enabled: Boolean(user),
  });

  return (
    <AppShell
      userName={user?.fullName}
      userEmail={user?.email}
      onSignOut={signOut}
    >
      <div className="mx-auto max-w-5xl space-y-6">
        <h1 className="text-2xl font-bold text-[#0F172A]">Audit Logs</h1>
        {!data || data.items.length === 0 ? (
          <EmptyState
            title="No audit events recorded"
            description="Sensitive operations such as uploads, shares, and clinical reviews are logged here."
          />
        ) : (
          <Card>
            <CardContent className="overflow-x-auto p-0">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-[#64748B]">
                    <th className="px-5 py-3">Action</th>
                    <th className="px-4 py-3">Resource</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.items.map((log) => (
                    <tr key={log._id}>
                      <td className="px-5 py-3 font-mono text-xs font-semibold">
                        {log.action}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#64748B]">
                        {log.resourceType}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="default">
                          {log.actorRole || 'SYSTEM'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#64748B]">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
