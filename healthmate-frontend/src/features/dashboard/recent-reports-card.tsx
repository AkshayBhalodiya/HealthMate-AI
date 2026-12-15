'use client';

import React from 'react';
import Link from 'next/link';
import { Download, Eye, FileText, Upload } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { DashboardReportItem } from '@/services/dashboard.service';

interface RecentReportsCardProps {
  reports: DashboardReportItem[];
}

export function RecentReportsCard({ reports }: RecentReportsCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Recent Reports</CardTitle>
          <CardDescription>
            Your latest uploaded medical laboratory documents
          </CardDescription>
        </div>
        <Link
          href="/reports"
          className="text-xs font-semibold text-[#2563EB] hover:underline"
        >
          View all
        </Link>
      </CardHeader>
      <CardContent>
        {reports.length === 0 ? (
          <EmptyState
            icon={<FileText className="h-6 w-6" />}
            title="No reports uploaded yet"
            description="Upload a PDF, JPG, or PNG lab report to receive structured AI explanations."
            action={
              <Link
                href="/reports/upload"
                className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
              >
                <Upload className="h-4 w-4" />
                Upload Medical Report
              </Link>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-[#64748B]">
                  <th className="pb-3 font-medium">Report Name</th>
                  <th className="pb-3 font-medium">Type</th>
                  <th className="pb-3 font-medium">Uploaded</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reports.map((report) => (
                  <tr key={report.id}>
                    <td className="py-3 font-medium text-[#0F172A]">
                      {report.originalFileName}
                    </td>
                    <td className="py-3 text-[#64748B]">{report.reportType}</td>
                    <td className="py-3 text-[#64748B]">
                      {new Date(report.uploadedAt).toLocaleDateString()}
                    </td>
                    <td className="py-3">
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
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/reports/${report.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-[#0F172A] hover:bg-slate-50"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Link>
                        <Link
                          href={`/reports/${report.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-[#0F172A] hover:bg-slate-50"
                        >
                          <Download className="h-3.5 w-3.5" />
                          PDF
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
