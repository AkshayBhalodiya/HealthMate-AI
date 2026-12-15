'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Activity, GitCompare } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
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
import { Skeleton } from '@/components/ui/skeleton';
import { healthService } from '@/services/health.service';

export default function HealthTimelinePage() {
  const { user, signOut } = useAuth();
  const [selectedParam, setSelectedParam] = useState('');
  const [baselineId, setBaselineId] = useState('');
  const [currentId, setCurrentId] = useState('');

  const { data: timeline, isLoading, isError, refetch } = useQuery({
    queryKey: ['health-timeline', selectedParam],
    queryFn: () => healthService.getTimeline(selectedParam || undefined),
    enabled: Boolean(user),
  });

  const {
    data: comparison,
    isFetching: comparing,
    refetch: runCompare,
  } = useQuery({
    queryKey: ['report-compare', baselineId, currentId],
    queryFn: () => healthService.compareReports(baselineId, currentId),
    enabled: false,
  });

  return (
    <AppShell
      userName={user?.fullName}
      userEmail={user?.email}
      onSignOut={signOut}
    >
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">
            Health Timeline &amp; Report Comparison
          </h1>
          <p className="text-sm text-[#64748B]">
            Track laboratory values over time and compare previous and recent
            reports safely.
          </p>
        </div>

        {isLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : isError || !timeline ? (
          <ErrorState onRetry={() => refetch()} />
        ) : (
          <>
            <Card>
              <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle>Parameter Trend Chart</CardTitle>
                  <CardDescription>
                    Filter by a laboratory parameter to view chronological values
                  </CardDescription>
                </div>
                <select
                  value={selectedParam}
                  onChange={(e) => setSelectedParam(e.target.value)}
                  className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#0F172A]"
                  aria-label="Filter parameter"
                >
                  <option value="">All Parameters</option>
                  {timeline.parameters.map((p) => (
                    <option key={p} value={p.toLowerCase()}>
                      {p}
                    </option>
                  ))}
                </select>
              </CardHeader>
              <CardContent>
                {timeline.trendPoints.length === 0 ? (
                  <EmptyState
                    icon={<Activity className="h-6 w-6" />}
                    title="No numeric lab trends yet"
                    description="Upload and extract at least one laboratory report to see trends."
                  />
                ) : (
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={timeline.trendPoints}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748B' }} />
                        <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey="value"
                          stroke="#2563EB"
                          strokeWidth={2}
                          dot={{ r: 4, fill: '#2563EB' }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GitCompare className="h-5 w-5 text-[#2563EB]" />
                  Compare Reports Side-by-Side
                </CardTitle>
                <CardDescription>
                  Numeric differences are only computed when units and reference
                  ranges match.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid gap-3 sm:grid-cols-3">
                  <select
                    value={baselineId}
                    onChange={(e) => setBaselineId(e.target.value)}
                    className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                    aria-label="Previous report"
                  >
                    <option value="">Select previous report</option>
                    {timeline.reports.map((r) => (
                      <option key={r._id} value={r._id}>
                        {r.originalFileName} (
                        {new Date(r.createdAt).toLocaleDateString()})
                      </option>
                    ))}
                  </select>

                  <select
                    value={currentId}
                    onChange={(e) => setCurrentId(e.target.value)}
                    className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                    aria-label="Current report"
                  >
                    <option value="">Select current report</option>
                    {timeline.reports.map((r) => (
                      <option key={r._id} value={r._id}>
                        {r.originalFileName} (
                        {new Date(r.createdAt).toLocaleDateString()})
                      </option>
                    ))}
                  </select>

                  <Button
                    onClick={() => runCompare()}
                    disabled={!baselineId || !currentId || comparing}
                  >
                    {comparing ? 'Comparing...' : 'Compare Reports'}
                  </Button>
                </div>

                {comparison && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 text-xs text-[#64748B]">
                          <th className="pb-3 font-medium">Parameter</th>
                          <th className="pb-3 font-medium">Previous</th>
                          <th className="pb-3 font-medium">Current</th>
                          <th className="pb-3 font-medium">Difference</th>
                          <th className="pb-3 font-medium">Note</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {comparison.comparisons.map((row) => (
                          <tr key={row.normalizedParameter}>
                            <td className="py-3 font-medium text-[#0F172A]">
                              {row.parameterName}
                            </td>
                            <td className="py-3 text-xs text-[#64748B]">
                              {row.previousValue ?? '—'} {row.previousUnit}
                            </td>
                            <td className="py-3 text-xs font-medium text-[#0F172A]">
                              {row.currentValue ?? '—'} {row.currentUnit}
                            </td>
                            <td className="py-3 font-mono text-xs">
                              {row.difference !== null ? (
                                <Badge
                                  variant={
                                    row.difference === 0 ? 'default' : 'primary'
                                  }
                                >
                                  {row.difference > 0
                                    ? `+${row.difference}`
                                    : row.difference}
                                </Badge>
                              ) : (
                                '—'
                              )}
                            </td>
                            <td className="py-3 text-xs text-[#64748B]">
                              {row.comparabilityNote}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </AppShell>
  );
}
