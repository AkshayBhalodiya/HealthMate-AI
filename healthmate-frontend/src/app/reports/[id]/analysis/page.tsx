'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import {
  AlertTriangle,
  ArrowDownCircle,
  ArrowLeft,
  ArrowUpCircle,
  Bot,
  CheckCircle2,
  Copy,
  Download,
  Share2,
  Sparkles,
  Stethoscope,
  Utensils,
} from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { useLanguage } from '@/components/providers/language-provider';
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
import { Skeleton } from '@/components/ui/skeleton';
import { aiService } from '@/services/ai.service';
import { sharesService } from '@/services/shares.service';

export default function ReportAnalysisPage() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const { user, signOut } = useAuth();
  const { language } = useLanguage();
  const reportId = params?.id;
  const autoRun = searchParams?.get('auto') === '1';
  const autoTriggeredRef = useRef(false);

  const [selectedLang, setSelectedLang] = useState<'en' | 'hi' | 'gu'>(
    language,
  );
  const [running, setRunning] = useState(false);
  const [runError, setRunError] = useState<string | null>(null);

  // Direct Share panel state
  const [shareOpen, setShareOpen] = useState(false);
  const [recipientType, setRecipientType] = useState<'DOCTOR' | 'FAMILY'>('DOCTOR');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [canDownload, setCanDownload] = useState(true);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);

  const {
    data: analyses,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['report-analyses', reportId],
    queryFn: () => aiService.listReportAnalyses(reportId),
    enabled: Boolean(user && reportId),
  });

  const latest = analyses?.[0];

  const handleRunAnalysis = async () => {
    if (!reportId) return;
    setRunning(true);
    setRunError(null);
    try {
      await aiService.analyzeReport(reportId, selectedLang);
      await refetch();
    } catch (err: unknown) {
      const msg = axios.isAxiosError(err)
        ? err.response?.data?.message
        : undefined;
      setRunError(
        typeof msg === 'string'
          ? msg
          : 'Could not run AI analysis. Please verify your AI API key configuration.',
      );
    } finally {
      setRunning(false);
    }
  };

  useEffect(() => {
    if (
      autoRun &&
      user &&
      reportId &&
      !isLoading &&
      !isError &&
      analyses?.length === 0 &&
      !running &&
      !autoTriggeredRef.current
    ) {
      autoTriggeredRef.current = true;
      handleRunAnalysis();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRun, user, reportId, isLoading, isError, analyses]);

  const handleCreateShare = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportId) return;
    setSharing(true);
    try {
      const res = await sharesService.createShare({
        reportId,
        recipientType,
        recipientEmail: recipientEmail || undefined,
        canDownload,
        expiresInHours: 72,
      });
      setShareUrl(res.shareUrl);
    } finally {
      setSharing(false);
    }
  };

  const outsideFindings = (latest?.findings || []).filter(
    (f) => f.status === 'outside_range' || f.status === 'borderline',
  );
  const normalFindings = (latest?.findings || []).filter(
    (f) => f.status === 'within_range',
  );

  return (
    <AppShell
      userName={user?.fullName}
      userEmail={user?.email}
      onSignOut={signOut}
    >
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href={`/reports/${reportId}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#0F172A]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Report
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedLang}
              onChange={(e) =>
                setSelectedLang(e.target.value as 'en' | 'hi' | 'gu')
              }
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#0F172A]"
              aria-label="Analysis language"
            >
              <option value="en">English</option>
              <option value="hi">Hindi (हिन्दी)</option>
              <option value="gu">Gujarati (ગુજરાતી)</option>
            </select>
            <Button onClick={handleRunAnalysis} disabled={running}>
              <Sparkles className="h-4 w-4" />
              {running
                ? 'Analyzing Report...'
                : latest
                  ? 'Re-analyze'
                  : 'Run AI Analysis'}
            </Button>
            {latest && (
              <>
                <Button
                  variant="outline"
                  onClick={() =>
                    sharesService.downloadReportPdf(
                      reportId,
                      'summary',
                      selectedLang,
                    )
                  }
                >
                  <Download className="h-4 w-4" />
                  Summary PDF
                </Button>
                <Button
                  variant="outline"
                  onClick={() =>
                    sharesService.downloadReportPdf(
                      reportId,
                      'combined',
                      selectedLang,
                    )
                  }
                >
                  <Download className="h-4 w-4" />
                  Combined PDF
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => setShareOpen((prev) => !prev)}
                >
                  <Share2 className="h-4 w-4" />
                  Share
                </Button>
              </>
            )}
          </div>
        </div>

        {shareOpen && (
          <Card className="border-blue-200 bg-blue-50/40">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">
                Share Report &amp; AI Summary Securely
              </CardTitle>
              <CardDescription>
                Generate an expiring 72-hour link for your doctor or family.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <form
                onSubmit={handleCreateShare}
                className="grid gap-3 sm:grid-cols-4"
              >
                <select
                  value={recipientType}
                  onChange={(e) =>
                    setRecipientType(e.target.value as 'DOCTOR' | 'FAMILY')
                  }
                  className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                >
                  <option value="DOCTOR">Doctor</option>
                  <option value="FAMILY">Family Member</option>
                </select>
                <Input
                  type="email"
                  placeholder="Recipient email (optional)"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                />
                <label className="flex items-center gap-2 text-xs text-[#0F172A]">
                  <input
                    type="checkbox"
                    checked={canDownload}
                    onChange={(e) => setCanDownload(e.target.checked)}
                  />
                  Allow file download
                </label>
                <Button type="submit" disabled={sharing}>
                  {sharing ? 'Creating...' : 'Generate Link'}
                </Button>
              </form>
              {shareUrl && (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-green-200 bg-white p-3 text-xs text-[#16A34A]">
                  <span className="truncate font-mono">{shareUrl}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigator.clipboard.writeText(shareUrl)}
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {runError && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-[#DC2626]"
          >
            {runError}
          </div>
        )}

        {isLoading || (running && !latest) ? (
          <div className="space-y-3">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        ) : isError ? (
          <ErrorState onRetry={() => refetch()} />
        ) : !latest ? (
          <EmptyState
            icon={<Bot className="h-6 w-6" />}
            title="No AI analysis generated yet"
            description="Select your preferred language (English, Hindi, or Gujarati) and click Run AI Analysis."
          />
        ) : (
          <div className="space-y-6">
            {latest.requiresManualReview && (
              <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-[#D97706]">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
                <div>
                  <p className="font-semibold">
                    Manual Verification Recommended
                  </p>
                  <p className="mt-0.5 text-xs text-amber-800">
                    Some values or scanned text had lower confidence. Please
                    verify the numbers against your original laboratory report.
                  </p>
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-3">
              <Card>
                <CardContent className="flex items-center justify-between p-4">
                  <div>
                    <p className="text-xs text-[#64748B]">
                      Attention Needed (High / Low)
                    </p>
                    <p className="mt-1 text-2xl font-bold text-[#DC2626]">
                      {outsideFindings.length}
                    </p>
                  </div>
                  <ArrowUpCircle className="h-6 w-6 text-[#DC2626]" />
                </CardContent>
              </Card>
              <Card>
                <CardContent className="flex items-center justify-between p-4">
                  <div>
                    <p className="text-xs text-[#64748B]">
                      Within Reference Range
                    </p>
                    <p className="mt-1 text-2xl font-bold text-[#16A34A]">
                      {normalFindings.length}
                    </p>
                  </div>
                  <CheckCircle2 className="h-6 w-6 text-[#16A34A]" />
                </CardContent>
              </Card>
              <Card>
                <CardContent className="flex items-center justify-between p-4">
                  <div>
                    <p className="text-xs text-[#64748B]">Key Observations</p>
                    <p className="mt-1 text-2xl font-bold text-[#2563EB]">
                      {latest.importantObservations.length}
                    </p>
                  </div>
                  <ArrowDownCircle className="h-6 w-6 text-[#2563EB]" />
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>AI Report Summary</CardTitle>
                  <CardDescription>
                    Version {latest.version} • Language:{' '}
                    {latest.language.toUpperCase()} • Model: {latest.modelName}
                  </CardDescription>
                </div>
                <Badge variant="primary">
                  {latest.reportType || 'LAB REPORT'}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm leading-relaxed text-[#0F172A]">
                  {latest.reportSummary}
                </p>
                {latest.importantObservations.length > 0 && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
                    <p className="text-xs font-semibold text-[#D97706]">
                      Important Observations (High / Low Highlights)
                    </p>
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[#0F172A]">
                      {latest.importantObservations.map((obs, i) => (
                        <li key={i}>{obs}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>

            {latest.findings.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Structured Lab Findings</CardTitle>
                  <CardDescription>
                    Compared strictly against the supplied laboratory reference
                    ranges
                  </CardDescription>
                </CardHeader>
                <CardContent className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs text-[#64748B]">
                        <th className="pb-3 font-medium">Parameter</th>
                        <th className="pb-3 font-medium">Observed</th>
                        <th className="pb-3 font-medium">Reference Range</th>
                        <th className="pb-3 font-medium">Status</th>
                        <th className="pb-3 font-medium">Explanation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {latest.findings.map((f, idx) => (
                        <tr key={`${f.parameter}-${idx}`}>
                          <td className="py-3 font-medium text-[#0F172A]">
                            {f.parameter}
                          </td>
                          <td className="py-3 font-mono text-xs text-[#0F172A]">
                            {f.observedValue} {f.unit}
                          </td>
                          <td className="py-3 text-xs text-[#64748B]">
                            {f.referenceRange || 'N/A'}
                          </td>
                          <td className="py-3">
                            <Badge
                              variant={
                                f.status === 'within_range'
                                  ? 'success'
                                  : f.status === 'outside_range'
                                    ? 'danger'
                                    : 'warning'
                              }
                            >
                              {f.status.replaceAll('_', ' ')}
                            </Badge>
                          </td>
                          <td className="py-3 text-xs text-[#64748B]">
                            {f.explanation}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            )}

            <div className="grid gap-6 md:grid-cols-3">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Utensils className="h-4 w-4 text-[#16A34A]" />
                    Food &amp; Diet Plan
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc space-y-1.5 pl-4 text-sm text-[#64748B]">
                    {latest.nutritionGuidance.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <CheckCircle2 className="h-4 w-4 text-[#2563EB]" />
                    Daily Lifestyle &amp; Action Plan
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc space-y-1.5 pl-4 text-sm text-[#64748B]">
                    {latest.generalLifestyleGuidance.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Stethoscope className="h-4 w-4 text-[#D97706]" />
                    Doctor &amp; Medication Topics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc space-y-1.5 pl-4 text-sm text-[#64748B]">
                    {latest.doctorDiscussionPoints.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 text-xs text-[#64748B]">
              <strong className="text-[#0F172A]">Medical Disclaimer:</strong>{' '}
              This AI summary is for educational purposes only and does not
              constitute a medical diagnosis, prescription, or dosage
              recommendation. Always consult a qualified doctor before starting
              or changing any medication.
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
