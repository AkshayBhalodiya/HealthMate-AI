'use client';

import React from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Bot, Download, Trash2 } from 'lucide-react';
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
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import { reportsService } from '@/services/reports.service';
import { sharesService } from '@/services/shares.service';

export default function ReportDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, signOut } = useAuth();
  const reportId = params?.id;

  const { data: report, isLoading, isError, refetch } = useQuery({
    queryKey: ['report', reportId],
    queryFn: () => reportsService.getReport(reportId),
    enabled: Boolean(user && reportId),
  });

  const handleDownload = async () => {
    if (!reportId) return;
    const { url } = await reportsService.getDownloadUrl(reportId);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleDelete = async () => {
    if (!reportId) return;
    await reportsService.deleteReport(reportId);
    router.push('/reports');
  };

  return (
    <AppShell
      userName={user?.fullName}
      userEmail={user?.email}
      onSignOut={signOut}
    >
      <div className="mx-auto max-w-4xl space-y-6">
        <Link
          href="/reports"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#0F172A]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Reports
        </Link>

        {isLoading ? (
          <Skeleton className="h-48 w-full" />
        ) : isError || !report ? (
          <ErrorState
            title="Report not found"
            description="Could not load this report."
            onRetry={() => refetch()}
          />
        ) : (
          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>{report.originalFileName}</CardTitle>
                <CardDescription>
                  Uploaded {new Date(report.createdAt).toLocaleString()} •{' '}
                  {(report.sizeBytes / 1024).toFixed(1)} KB
                </CardDescription>
              </div>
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
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 rounded-xl bg-[#F8FAFC] p-4 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-[#64748B]">Report Type</p>
                  <p className="mt-1 text-sm font-semibold text-[#0F172A]">
                    {report.reportType}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#64748B]">Laboratory</p>
                  <p className="mt-1 text-sm font-semibold text-[#0F172A]">
                    {report.labName || 'Not specified'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#64748B]">MIME Type</p>
                  <p className="mt-1 text-sm font-semibold text-[#0F172A]">
                    {report.mimeType}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  href={`/reports/${report._id}/analysis`}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                >
                  <Bot className="h-4 w-4" />
                  View AI Analysis
                </Link>
                <Button variant="outline" onClick={handleDownload}>
                  <Download className="h-4 w-4" />
                  Download Original
                </Button>
                <Button
                  variant="outline"
                  onClick={() =>
                    sharesService.downloadReportPdf(report._id, 'summary')
                  }
                >
                  <Download className="h-4 w-4" />
                  AI Summary PDF
                </Button>
                <Button
                  variant="outline"
                  onClick={() =>
                    sharesService.downloadReportPdf(report._id, 'combined')
                  }
                >
                  <Download className="h-4 w-4" />
                  Combined PDF
                </Button>
                <Button variant="danger" onClick={handleDelete}>
                  <Trash2 className="h-4 w-4" />
                  Delete Report
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
