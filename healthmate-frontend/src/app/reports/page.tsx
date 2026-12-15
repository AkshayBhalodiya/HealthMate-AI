'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Download, Eye, FileText, Search, Trash2, Upload } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { reportsService } from '@/services/reports.service';

export default function ReportsListPage() {
  const { user, signOut } = useAuth();
  const [search, setSearch] = useState('');
  const [reportType, setReportType] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['reports', page, reportType, search],
    queryFn: () =>
      reportsService.listReports({
        page,
        limit: 10,
        reportType: reportType || undefined,
        search: search || undefined,
      }),
    enabled: Boolean(user),
  });

  const handleDownload = async (id: string) => {
    const { url } = await reportsService.getDownloadUrl(id);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleDelete = async (id: string) => {
    await reportsService.deleteReport(id);
    refetch();
  };

  return (
    <AppShell
      userName={user?.fullName}
      userEmail={user?.email}
      onSignOut={signOut}
    >
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A]">
              My Medical Reports
            </h1>
            <p className="text-sm text-[#64748B]">
              Search, view, download, and manage your uploaded lab reports.
            </p>
          </div>
          <Link
            href="/reports/upload"
            className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
          >
            <Upload className="h-4 w-4" />
            Upload Report
          </Link>
        </div>

        <Card>
          <CardContent className="flex flex-col gap-3 p-4 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-[#64748B]" />
              <Input
                placeholder="Search by file name..."
                className="pl-9"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <select
              value={reportType}
              onChange={(e) => {
                setReportType(e.target.value);
                setPage(1);
              }}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#0F172A]"
            >
              <option value="">All Report Types</option>
              <option value="CBC">CBC</option>
              <option value="LIPID_PROFILE">Lipid Profile</option>
              <option value="LFT">LFT</option>
              <option value="KFT">KFT</option>
              <option value="THYROID">Thyroid</option>
              <option value="HBA1C">HbA1c</option>
              <option value="OTHER">Other</option>
            </select>
          </CardContent>
        </Card>

        {!user ? (
          <EmptyState
            title="Sign in required"
            description="Sign in to view and manage your uploaded medical reports."
            action={
              <Link
                href="/login"
                className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white"
              >
                Sign In
              </Link>
            }
          />
        ) : isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : isError || !data ? (
          <ErrorState onRetry={() => refetch()} />
        ) : data.items.length === 0 ? (
          <EmptyState
            icon={<FileText className="h-6 w-6" />}
            title="No matching reports found"
            description="Upload your first medical report or adjust your search filters."
            action={
              <Link
                href="/reports/upload"
                className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white"
              >
                Upload Report
              </Link>
            }
          />
        ) : (
          <Card>
            <CardContent className="overflow-x-auto p-0">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-[#64748B]">
                    <th className="px-6 py-3.5 font-medium">File Name</th>
                    <th className="px-4 py-3.5 font-medium">Type</th>
                    <th className="px-4 py-3.5 font-medium">Uploaded</th>
                    <th className="px-4 py-3.5 font-medium">Status</th>
                    <th className="px-6 py-3.5 text-right font-medium">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.items.map((report) => (
                    <tr key={report._id}>
                      <td className="px-6 py-4 font-medium text-[#0F172A]">
                        {report.originalFileName}
                      </td>
                      <td className="px-4 py-4 text-[#64748B]">
                        {report.reportType}
                      </td>
                      <td className="px-4 py-4 text-[#64748B]">
                        {new Date(report.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-4">
                        <Badge
                          variant={
                            report.status === 'completed'
                              ? 'success'
                              : report.status === 'failed'
                                ? 'danger'
                                : 'warning'
                          }
                        >
                          {report.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            href={`/reports/${report._id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-[#0F172A] hover:bg-slate-50"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </Link>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDownload(report._id)}
                          >
                            <Download className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(report._id)}
                            aria-label="Delete report"
                          >
                            <Trash2 className="h-3.5 w-3.5 text-[#DC2626]" />
                          </Button>
                        </div>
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
