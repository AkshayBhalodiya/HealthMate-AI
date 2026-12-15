'use client';

import React from 'react';
import Link from 'next/link';
import {
  Activity,
  Bot,
  Download,
  FileText,
  Upload,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

interface WelcomeBannerProps {
  patientName?: string;
  profileCompletionPercent: number;
}

export function WelcomeBanner({
  patientName,
  profileCompletionPercent,
}: WelcomeBannerProps) {
  return (
    <Card className="border-blue-100 bg-gradient-to-r from-white to-blue-50/60">
      <CardContent className="p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold text-[#0F172A]">
                Welcome back{patientName ? `, ${patientName}` : ''}
              </h1>
              <Badge variant="primary">
                Profile {profileCompletionPercent}%
              </Badge>
            </div>
            <p className="mt-1.5 text-sm text-[#64748B]">
              Upload laboratory reports, review AI explanations, and track your
              medical history in one secure place.
            </p>
            <div className="mt-3 h-2 w-full max-w-xs overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-[#2563EB] transition-all"
                style={{ width: `${Math.min(100, Math.max(0, profileCompletionPercent))}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/reports/upload"
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
            >
              <Upload className="h-4 w-4" />
              Upload Medical Report
            </Link>
            <Link
              href="/reports"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#0F172A] hover:bg-slate-50"
            >
              <FileText className="h-4 w-4" />
              View My Reports
            </Link>
            <Link
              href="/ai-assistant"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#0F172A] hover:bg-slate-50"
            >
              <Bot className="h-4 w-4 text-[#2563EB]" />
              Ask AI Assistant
            </Link>
            <Link
              href="/health-timeline"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#0F172A] hover:bg-slate-50"
            >
              <Activity className="h-4 w-4 text-[#16A34A]" />
              Health Timeline
            </Link>
            <Link
              href="/reports"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#0F172A] hover:bg-slate-50"
            >
              <Download className="h-4 w-4 text-[#64748B]" />
              Download Summary
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
