'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Ban, Copy, Link2, Share2 } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { reportsService } from '@/services/reports.service';
import { sharesService } from '@/services/shares.service';

export default function SharedRecordsPage() {
  const { user, signOut } = useAuth();
  const [reportId, setReportId] = useState('');
  const [recipientType, setRecipientType] = useState<
    'DOCTOR' | 'FAMILY' | 'EXTERNAL'
  >('DOCTOR');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [canDownload, setCanDownload] = useState(false);
  const [expiresInHours, setExpiresInHours] = useState('72');
  const [password, setPassword] = useState('');
  const [createdUrl, setCreatedUrl] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const { data: reportsData } = useQuery({
    queryKey: ['share-reports'],
    queryFn: () => reportsService.listReports({ page: 1, limit: 25 }),
    enabled: Boolean(user),
  });

  const {
    data: shares,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['my-shares'],
    queryFn: () => sharesService.listShares(),
    enabled: Boolean(user),
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportId) return;
    setCreating(true);
    setCreatedUrl(null);
    try {
      const result = await sharesService.createShare({
        reportId,
        recipientType,
        recipientEmail: recipientEmail || undefined,
        canDownload,
        expiresInHours: Number(expiresInHours) || 72,
        password: password || undefined,
      });
      setCreatedUrl(result.shareUrl);
      setPassword('');
      await refetch();
    } finally {
      setCreating(false);
    }
  };

  const handleRevoke = async (id: string) => {
    await sharesService.revokeShare(id);
    await refetch();
  };

  return (
    <AppShell
      userName={user?.fullName}
      userEmail={user?.email}
      onSignOut={signOut}
    >
      <div className="mx-auto max-w-5xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">
            Secure Report Sharing
          </h1>
          <p className="text-sm text-[#64748B]">
            Generate expiring, revocable links for doctors or family members.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Share2 className="h-4 w-4 text-[#2563EB]" />
              Create Expiring Share Link
            </CardTitle>
            <CardDescription>
              Never exposes permanent public storage URLs.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="shareReport">Select Report</Label>
                  <select
                    id="shareReport"
                    value={reportId}
                    onChange={(e) => setReportId(e.target.value)}
                    className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                    required
                  >
                    <option value="">Choose a report...</option>
                    {reportsData?.items.map((r) => (
                      <option key={r._id} value={r._id}>
                        {r.originalFileName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="recipientType">Recipient</Label>
                  <select
                    id="recipientType"
                    value={recipientType}
                    onChange={(e) =>
                      setRecipientType(
                        e.target.value as 'DOCTOR' | 'FAMILY' | 'EXTERNAL',
                      )
                    }
                    className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                  >
                    <option value="DOCTOR">Doctor</option>
                    <option value="FAMILY">Family Member</option>
                    <option value="EXTERNAL">External</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="recipientEmail">
                    Recipient Email (Optional)
                  </Label>
                  <Input
                    id="recipientEmail"
                    type="email"
                    placeholder="doctor@clinic.com"
                    value={recipientEmail}
                    onChange={(e) => setRecipientEmail(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="expiresHours">Expires In (Hours)</Label>
                  <Input
                    id="expiresHours"
                    type="number"
                    min={1}
                    max={720}
                    value={expiresInHours}
                    onChange={(e) => setExpiresInHours(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="sharePassword">
                    Access Password (Optional)
                  </Label>
                  <Input
                    id="sharePassword"
                    type="password"
                    placeholder="Minimum 4 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <label className="flex items-center gap-2 pt-6 text-sm text-[#0F172A]">
                  <input
                    type="checkbox"
                    checked={canDownload}
                    onChange={(e) => setCanDownload(e.target.checked)}
                  />
                  Allow original file download
                </label>
              </div>

              <Button type="submit" disabled={!reportId || creating}>
                <Link2 className="h-4 w-4" />
                {creating ? 'Generating...' : 'Generate Share Link'}
              </Button>
            </form>

            {createdUrl && (
              <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-3 text-xs text-[#16A34A]">
                <span className="truncate font-mono">{createdUrl}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigator.clipboard.writeText(createdUrl)}
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Active &amp; Past Shares</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-32 w-full" />
            ) : isError || !shares ? (
              <ErrorState onRetry={() => refetch()} />
            ) : shares.length === 0 ? (
              <EmptyState
                title="No shared links yet"
                description="Create an expiring link above to share a report securely."
              />
            ) : (
              <div className="space-y-3">
                {shares.map((s) => {
                  const expired = new Date(s.expiresAt).getTime() <= Date.now();
                  const statusLabel = s.revokedAt
                    ? 'Revoked'
                    : expired
                      ? 'Expired'
                      : 'Active';
                  return (
                    <div
                      key={s._id}
                      className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-[#0F172A]">
                            {s.recipientType}
                          </span>
                          <Badge
                            variant={
                              statusLabel === 'Active' ? 'success' : 'danger'
                            }
                          >
                            {statusLabel}
                          </Badge>
                        </div>
                        <p className="mt-1 text-xs text-[#64748B]">
                          {s.recipientEmail || 'Anyone with link'} • Views:{' '}
                          {s.accessCount} • Expires:{' '}
                          {new Date(s.expiresAt).toLocaleString()}
                        </p>
                      </div>
                      {statusLabel === 'Active' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRevoke(s._id)}
                        >
                          <Ban className="h-3.5 w-3.5 text-[#DC2626]" />
                          Revoke
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
