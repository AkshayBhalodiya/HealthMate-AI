'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { Card, CardContent } from '@/components/ui/card';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import { HealthOverviewCards } from '@/features/dashboard/health-overview-cards';
import { HealthTimelinePreview } from '@/features/dashboard/health-timeline-preview';
import { RecentReportsCard } from '@/features/dashboard/recent-reports-card';
import { WelcomeBanner } from '@/features/dashboard/welcome-banner';
import { dashboardService } from '@/services/dashboard.service';

export default function DashboardPage() {
  const { user, loading: authLoading, signOut } = useAuth();

  const {
    data: dashboard,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['patient-dashboard'],
    queryFn: () => dashboardService.getPatientDashboard(),
    enabled: Boolean(user),
  });

  return (
    <AppShell
      userName={user?.fullName}
      userEmail={user?.email}
      onSignOut={signOut}
    >
      <div className="mx-auto max-w-6xl space-y-6">
        {authLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-32 w-full" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          </div>
        ) : !user ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center p-10 text-center">
              <h1 className="text-xl font-bold text-[#0F172A]">
                Sign in to view your Patient Dashboard
              </h1>
              <p className="mt-2 max-w-md text-sm text-[#64748B]">
                Your medical reports, AI summaries, and timeline are protected
                behind your personal account.
              </p>
              <div className="mt-5 flex gap-3">
                <Link
                  href="/login"
                  className="rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-[#0F172A] hover:bg-slate-50"
                >
                  Create Account
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : isError || !dashboard ? (
          <ErrorState
            title="Could not load dashboard"
            description="Ensure the HealthMate backend API is running and try again."
            onRetry={() => refetch()}
          />
        ) : (
          <>
            <WelcomeBanner
              patientName={user.fullName}
              profileCompletionPercent={dashboard.profileCompletionPercent}
            />
            <HealthOverviewCards overview={dashboard.overview} />
            <div className="grid gap-6 lg:grid-cols-2">
              <RecentReportsCard reports={dashboard.recentReports} />
              <HealthTimelinePreview points={dashboard.timelinePoints} />
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
