'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { FolderHeart } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import { healthService } from '@/services/health.service';

export default function MedicalHistoryPage() {
  const { user, signOut } = useAuth();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['medical-history'],
    queryFn: () => healthService.getTimeline(),
    enabled: Boolean(user),
  });

  return (
    <AppShell
      userName={user?.fullName}
      userEmail={user?.email}
      onSignOut={signOut}
    >
      <div className="mx-auto max-w-5xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">
            Medical History
          </h1>
          <p className="text-sm text-[#64748B]">
            Chronological record of your uploaded reports and clinical entries.
          </p>
        </div>

        {isLoading ? (
          <Skeleton className="h-48 w-full" />
        ) : isError || !data ? (
          <ErrorState onRetry={() => refetch()} />
        ) : data.reports.length === 0 ? (
          <EmptyState
            icon={<FolderHeart className="h-6 w-6" />}
            title="No medical history yet"
            description="Uploaded reports and clinical notes will appear here chronologically."
          />
        ) : (
          <div className="space-y-3">
            {data.reports.map((report) => (
              <Card key={report._id}>
                <CardHeader className="flex flex-row items-center justify-between py-4">
                  <div>
                    <CardTitle className="text-base">
                      {report.originalFileName}
                    </CardTitle>
                    <p className="text-xs text-[#64748B]">
                      {new Date(
                        report.reportDate || report.createdAt,
                      ).toLocaleDateString()}{' '}
                      • {report.reportType}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="primary">{report.status}</Badge>
                    <Link
                      href={`/reports/${report._id}`}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-slate-50"
                    >
                      Open
                    </Link>
                  </div>
                </CardHeader>
                {report.labName && (
                  <CardContent className="pt-0 pb-4 text-xs text-[#64748B]">
                    Laboratory: {report.labName}
                  </CardContent>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
