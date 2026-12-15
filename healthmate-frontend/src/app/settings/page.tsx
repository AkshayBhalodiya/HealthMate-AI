'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Shield } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/components/providers/auth-provider';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ConsentPreference,
  notificationsService,
} from '@/services/notifications.service';

const CONSENT_LABELS: Record<
  ConsentPreference['consentType'],
  { title: string; description: string }
> = {
  DATA_PROCESSING: {
    title: 'Health Data Storage & Processing',
    description:
      'Allow secure storage of your uploaded medical reports and extracted lab values.',
  },
  AI_ANALYSIS: {
    title: 'AI Report Analysis & Assistant',
    description:
      'Allow AI-powered educational summaries and multilingual explanations of your reports.',
  },
  EMAIL_NOTIFICATIONS: {
    title: 'Email Notifications',
    description:
      'Receive non-sensitive email alerts when report processing completes or links are shared.',
  },
  DOCTOR_SHARING: {
    title: 'Doctor Record Sharing',
    description:
      'Allow authorized doctors to view reports you explicitly share with them.',
  },
};

export default function SettingsPage() {
  const { user, signOut } = useAuth();

  const {
    data: consents,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['consents'],
    queryFn: () => notificationsService.getConsents(),
    enabled: Boolean(user),
  });

  const handleToggle = async (
    type: ConsentPreference['consentType'],
    nextValue: boolean,
  ) => {
    await notificationsService.updateConsent(type, nextValue);
    await refetch();
  };

  return (
    <AppShell
      userName={user?.fullName}
      userEmail={user?.email}
      onSignOut={signOut}
    >
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">
            Privacy, Consent &amp; Settings
          </h1>
          <p className="text-sm text-[#64748B]">
            Manage your DPDP-aligned consent preferences and notification
            controls.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Shield className="h-4 w-4 text-[#2563EB]" />
              Consent Preferences
            </CardTitle>
            <CardDescription>
              Every change is recorded in your immutable audit trail.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading ? (
              <Skeleton className="h-40 w-full" />
            ) : isError || !consents ? (
              <ErrorState onRetry={() => refetch()} />
            ) : (
              consents.map((item) => {
                const meta = CONSENT_LABELS[item.consentType];
                return (
                  <label
                    key={item.consentType}
                    className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-slate-200 p-4 hover:bg-slate-50"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#0F172A]">
                        {meta.title}
                      </p>
                      <p className="mt-1 text-xs text-[#64748B]">
                        {meta.description}
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={item.granted}
                      onChange={(e) =>
                        handleToggle(item.consentType, e.target.checked)
                      }
                      className="mt-1 h-4 w-4 accent-[#2563EB]"
                    />
                  </label>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
