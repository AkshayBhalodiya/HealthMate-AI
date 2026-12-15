'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Bell, CheckCheck } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import { notificationsService } from '@/services/notifications.service';

export default function NotificationsPage() {
  const { user, signOut } = useAuth();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationsService.list(1, 30),
    enabled: Boolean(user),
  });

  const handleMarkRead = async (id: string) => {
    await notificationsService.markAsRead(id);
    await refetch();
  };

  const handleMarkAll = async () => {
    await notificationsService.markAllAsRead();
    await refetch();
  };

  return (
    <AppShell
      userName={user?.fullName}
      userEmail={user?.email}
      onSignOut={signOut}
    >
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A]">
              Notifications
            </h1>
            <p className="text-sm text-[#64748B]">
              Privacy-safe alerts for uploads, analyses, shares, and security.
            </p>
          </div>
          {data && data.unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={handleMarkAll}>
              <CheckCheck className="h-4 w-4" />
              Mark All Read ({data.unreadCount})
            </Button>
          )}
        </div>

        {isLoading ? (
          <Skeleton className="h-48 w-full" />
        ) : isError || !data ? (
          <ErrorState onRetry={() => refetch()} />
        ) : data.items.length === 0 ? (
          <EmptyState
            icon={<Bell className="h-6 w-6" />}
            title="You are all caught up"
            description="Notifications about report processing, AI analysis, and sharing will appear here."
          />
        ) : (
          <div className="space-y-3">
            {data.items.map((n) => (
              <Card
                key={n._id}
                className={n.isRead ? 'opacity-80' : 'border-blue-200'}
              >
                <CardContent className="flex items-center justify-between gap-4 p-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-[#0F172A]">
                        {n.title}
                      </p>
                      {!n.isRead && <Badge variant="primary">New</Badge>}
                    </div>
                    <p className="mt-1 text-xs text-[#64748B]">{n.message}</p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {new Date(n.createdAt).toLocaleString()}
                    </p>
                  </div>
                  {!n.isRead && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleMarkRead(n._id)}
                    >
                      Mark Read
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
