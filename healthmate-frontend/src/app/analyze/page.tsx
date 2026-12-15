'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpCircle,
  CheckCircle2,
  ClipboardList,
  FileText,
  FileUp,
  HeartPulse,
  Info,
  Lock,
  Printer,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UploadCloud,
  Utensils,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { API_BASE_URL } from '@/lib/constants';
import { AiFindingItem } from '@/services/ai.service';

const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
const MAX_SIZE_BYTES = 15 * 1024 * 1024;

interface GuestAnalysisResponse {
  fileName: string;
  modelName: string;
  reportSummary: string;
  language: 'en' | 'hi' | 'gu';
  reportType: string;
  findings: AiFindingItem[];
  importantObservations: string[];
  doctorDiscussionPoints: string[];
  nutritionGuidance: string[];
  generalLifestyleGuidance: string[];
  limitations: string[];
  requiresManualReview: boolean;
}

type ObservationTone = 'high' | 'low' | 'borderline' | 'note';

function parseObservation(raw: string): {
  tag: string;
  tone: ObservationTone;
  text: string;
} {
  const trimmed = raw.trim();
  const tagMatch = trimmed.match(/^\[(HIGH|LOW|BORDERLINE|NOTE)\]\s*(.*)$/i);
  if (tagMatch) {
    const upper = tagMatch[1].toUpperCase();
    const tone: ObservationTone =
      upper === 'HIGH'
        ? 'high'
        : upper === 'LOW'
          ? 'low'
          : upper === 'BORDERLINE'
            ? 'borderline'
            : 'note';
    return { tag: upper, tone, text: tagMatch[2].trim() };
  }

  const lower = trimmed.toLowerCase();
  if (/\b(high|elevated|above|increased)\b/.test(lower)) {
    return { tag: 'HIGH', tone: 'high', text: trimmed };
  }
  if (/\b(low|below|decreased|deficien)\b/.test(lower)) {
    return { tag: 'LOW', tone: 'low', text: trimmed };
  }
  if (/\b(borderline|slightly)\b/.test(lower)) {
    return { tag: 'BORDERLINE', tone: 'borderline', text: trimmed };
  }
  return { tag: 'NOTE', tone: 'note', text: trimmed };
}

function parseLabeledPoint(raw: string): { label: string | null; body: string } {
  const idx = raw.indexOf(':');
  if (idx > 0 && idx < 42) {
    return {
      label: raw.slice(0, idx).trim(),
      body: raw.slice(idx + 1).trim(),
    };
  }
  return { label: null, body: raw.trim() };
}

function formatStatusLabel(status: AiFindingItem['status']): string {
  if (status === 'within_range') return 'Normal';
  if (status === 'outside_range') return 'Needs Attention';
  if (status === 'borderline') return 'Borderline';
  return 'Check Report';
}

export default function PublicAnalyzePage() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [language, setLanguage] = useState<'en' | 'hi' | 'gu'>('en');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GuestAnalysisResponse | null>(null);
  const [findingFilter, setFindingFilter] = useState<'all' | 'attention'>(
    'all',
  );

  const selectFile = (candidate: File | null) => {
    setError(null);
    if (!candidate) return;
    if (!ALLOWED_TYPES.includes(candidate.type)) {
      setError('Only PDF, JPG, JPEG, or PNG medical reports are supported.');
      return;
    }
    if (candidate.size <= 0 || candidate.size > MAX_SIZE_BYTES) {
      setError('File size must be under 15 MB.');
      return;
    }
    setFile(candidate);
  };

  const handleAnalyze = async () => {
    if (!file) {
      setError('Please select a report file first.');
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('language', language);

      const res = await axios.post(
        `${API_BASE_URL}/ai/public/analyze`,
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
          timeout: 90_000,
        },
      );
      setFindingFilter('all');
      setResult(res.data.data);
    } catch (err: unknown) {
      const msg = axios.isAxiosError(err)
        ? err.response?.data?.message
        : undefined;
      setError(
        typeof msg === 'string'
          ? msg
          : 'Could not analyze this report. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  const outsideFindings = (result?.findings || []).filter(
    (f) => f.status === 'outside_range' || f.status === 'borderline',
  );
  const normalFindings = (result?.findings || []).filter(
    (f) => f.status === 'within_range',
  );
  const visibleFindings =
    findingFilter === 'attention' ? outsideFindings : result?.findings || [];

  const summaryParagraphs = (result?.reportSummary || '')
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-md print:hidden">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-[#64748B] transition-colors hover:bg-slate-100 hover:text-[#0F172A]"
            >
              <ArrowLeft className="h-4 w-4" />
              Home
            </Link>
            <div className="h-4 w-px bg-slate-200" />
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white shadow-2xs">
                <HeartPulse className="h-4 w-4" />
              </div>
              <span className="text-sm font-bold text-[#0F172A]">
                HealthMate AI
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-[#0F172A] transition-colors hover:bg-slate-50"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="rounded-xl bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#1D4ED8]"
            >
              Save History
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
        {!result ? (
          <div className="mx-auto max-w-3xl space-y-6">
            <div className="text-center">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/70 px-3.5 py-1 text-xs font-semibold text-[#2563EB]">
                <ShieldCheck className="h-3.5 w-3.5" />
                No Login Required • Private &amp; Not Stored
              </div>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
                Instant Medical Report Explainer
              </h1>
              <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-[#475569] sm:text-base">
                Upload your lab report and get an easy-to-read summary showing
                what is High, Low, or Normal — plus a simple food &amp; daily
                plan.
              </p>
            </div>

            <Card className="overflow-hidden border-slate-200/90 bg-white shadow-md">
              <CardHeader className="border-b border-slate-100 bg-slate-50/60 pb-4">
                <CardTitle className="text-lg">
                  Upload &amp; Choose Your Language
                </CardTitle>
                <CardDescription>
                  Supports digital PDFs and scanned report images (JPG, JPEG,
                  PNG) up to 15 MB.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 p-6">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    1. Select Summary Language
                  </label>
                  <div className="mt-2.5 grid grid-cols-3 gap-2.5">
                    {(
                      [
                        { code: 'en', label: 'English', sub: 'Simple English' },
                        { code: 'hi', label: 'हिन्दी', sub: 'Simple Hindi' },
                        {
                          code: 'gu',
                          label: 'ગુજરાતી',
                          sub: 'Simple Gujarati',
                        },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => setLanguage(item.code)}
                        className={`rounded-xl border px-3 py-2.5 text-left transition-all ${
                          language === item.code
                            ? 'border-[#2563EB] bg-blue-50/80 text-[#2563EB] ring-1 ring-[#2563EB]'
                            : 'border-slate-200 bg-white text-[#0F172A] hover:bg-slate-50'
                        }`}
                      >
                        <span className="block text-sm font-semibold">
                          {item.label}
                        </span>
                        <span className="block text-[11px] text-[#64748B]">
                          {item.sub}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    2. Drop Your Medical Report
                  </label>
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragActive(true);
                    }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragActive(false);
                      selectFile(e.dataTransfer.files?.[0] || null);
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    className={`mt-2.5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-all ${
                      dragActive
                        ? 'border-[#2563EB] bg-blue-50/70'
                        : file
                          ? 'border-emerald-300 bg-emerald-50/40'
                          : 'border-slate-200 bg-[#F8FAFC] hover:border-blue-300 hover:bg-blue-50/20'
                    }`}
                  >
                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-2xl ${
                        file
                          ? 'bg-emerald-100 text-[#16A34A]'
                          : 'bg-blue-100/80 text-[#2563EB]'
                      }`}
                    >
                      {file ? (
                        <FileText className="h-7 w-7" />
                      ) : (
                        <UploadCloud className="h-7 w-7" />
                      )}
                    </div>

                    <p className="mt-4 text-base font-semibold text-[#0F172A]">
                      {file
                        ? file.name
                        : 'Drag & drop your report here, or click to browse'}
                    </p>
                    <p className="mt-1 text-xs text-[#64748B]">
                      {file
                        ? `${(file.size / 1024 / 1024).toFixed(2)} MB • Ready for instant analysis`
                        : 'PDF, JPG, JPEG, or PNG • Max 15 MB'}
                    </p>

                    {file && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFile(null);
                        }}
                        className="mt-3 inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-[#64748B] hover:text-[#DC2626]"
                      >
                        <X className="h-3.5 w-3.5" />
                        Remove file
                      </button>
                    )}

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                      className="hidden"
                      onChange={(e) => selectFile(e.target.files?.[0] || null)}
                    />
                  </div>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-[#DC2626]"
                  >
                    <span>{error}</span>
                    {file && !loading && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleAnalyze}
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Retry
                      </Button>
                    )}
                  </div>
                )}

                <Button
                  onClick={handleAnalyze}
                  disabled={!file || loading}
                  size="lg"
                  className="w-full"
                >
                  {loading ? (
                    <>
                      <Sparkles className="h-4 w-4 animate-spin" />
                      Reading report &amp; preparing simple explanation...
                    </>
                  ) : (
                    <>
                      <FileUp className="h-4 w-4" />
                      Analyze My Report Now
                    </>
                  )}
                </Button>

                <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 border-t border-slate-100 pt-4 text-[11px] text-[#64748B]">
                  <span className="inline-flex items-center gap-1">
                    <Lock className="h-3.5 w-3.5 text-[#16A34A]" />
                    Processed securely in memory
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" />
                    Original numbers preserved
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Info className="h-3.5 w-3.5 text-[#2563EB]" />
                    Educational explanation only
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Top Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs print:hidden">
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setResult(null);
                    setFile(null);
                    setError(null);
                  }}
                >
                  <RotateCcw className="h-4 w-4" />
                  Analyze Another Report
                </Button>
                <div className="hidden text-xs text-[#64748B] sm:block">
                  <span className="font-semibold text-[#0F172A]">
                    {result.fileName}
                  </span>{' '}
                  • {result.reportType} • {result.language.toUpperCase()}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => window.print()}>
                  <Printer className="h-4 w-4" />
                  Print / Save PDF
                </Button>
                <Link
                  href="/register"
                  className="inline-flex items-center rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#1D4ED8]"
                >
                  Create Free Account to Save &amp; Share
                </Link>
              </div>
            </div>

            {result.requiresManualReview && (
              <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-[#B45309]">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" />
                <div>
                  <p className="font-semibold">
                    Please Verify Numbers Against Your Original Report
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-amber-900/80">
                    Parts of this file were slightly harder to read
                    automatically. Double-check any important numbers with the
                    printed report or your doctor.
                  </p>
                </div>
              </div>
            )}

            {/* At-a-Glance Counts */}
            <div className="grid gap-4 sm:grid-cols-3">
              <Card className="border-l-4 border-l-[#DC2626] border-slate-200/80 bg-white">
                <CardContent className="flex items-center justify-between p-4">
                  <div>
                    <p className="text-xs font-medium text-[#64748B]">
                      Needs Attention (High / Low)
                    </p>
                    <p className="mt-1 text-2xl font-bold text-[#DC2626]">
                      {outsideFindings.length}
                    </p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-[#DC2626]">
                    <ArrowUpCircle className="h-5 w-5" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-[#16A34A] border-slate-200/80 bg-white">
                <CardContent className="flex items-center justify-between p-4">
                  <div>
                    <p className="text-xs font-medium text-[#64748B]">
                      Within Normal Range
                    </p>
                    <p className="mt-1 text-2xl font-bold text-[#16A34A]">
                      {normalFindings.length}
                    </p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#16A34A]">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-[#2563EB] border-slate-200/80 bg-white">
                <CardContent className="flex items-center justify-between p-4">
                  <div>
                    <p className="text-xs font-medium text-[#64748B]">
                      Key Indications Found
                    </p>
                    <p className="mt-1 text-2xl font-bold text-[#2563EB]">
                      {result.importantObservations.length}
                    </p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                    <ClipboardList className="h-5 w-5" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Plain-Language Summary + Indented High/Low Indications */}
            <Card className="border-slate-200/80 bg-white shadow-sm">
              <CardHeader className="flex flex-row items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <CardTitle className="text-xl">
                    Easy-to-Understand Report Summary
                  </CardTitle>
                  <CardDescription className="mt-1">
                    Written in plain language • Report: {result.fileName}
                  </CardDescription>
                </div>
                <Badge variant="primary" className="shrink-0">
                  {result.reportType}
                </Badge>
              </CardHeader>

              <CardContent className="space-y-6 p-6">
                <div className="space-y-3 border-l-4 border-blue-200 pl-4">
                  {summaryParagraphs.map((para, idx) => (
                    <p
                      key={idx}
                      className="text-sm leading-7 text-[#1E293B] sm:text-[15px]"
                    >
                      {para}
                    </p>
                  ))}
                </div>

                {result.importantObservations.length > 0 && (
                  <div className="space-y-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                      Key Indications (What Is High / Low &amp; What It Means)
                    </p>
                    <div className="space-y-2.5 pl-1 sm:pl-3">
                      {result.importantObservations.map((obs, i) => {
                        const parsed = parseObservation(obs);
                        const boxStyles =
                          parsed.tone === 'high'
                            ? 'border-red-200 bg-red-50/50'
                            : parsed.tone === 'low'
                              ? 'border-amber-200 bg-amber-50/50'
                              : parsed.tone === 'borderline'
                                ? 'border-amber-200 bg-amber-50/40'
                                : 'border-blue-200 bg-blue-50/40';
                        const pillStyles =
                          parsed.tone === 'high'
                            ? 'bg-[#DC2626] text-white'
                            : parsed.tone === 'low'
                              ? 'bg-[#D97706] text-white'
                              : parsed.tone === 'borderline'
                                ? 'bg-amber-600 text-white'
                                : 'bg-[#2563EB] text-white';

                        return (
                          <div
                            key={i}
                            className={`flex items-start gap-3 rounded-xl border p-3.5 ${boxStyles}`}
                          >
                            <span
                              className={`mt-0.5 shrink-0 rounded-md px-2 py-0.5 text-[10px] font-bold tracking-wide ${pillStyles}`}
                            >
                              {parsed.tag}
                            </span>
                            <p className="text-sm leading-relaxed text-[#0F172A]">
                              {parsed.text}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Lab Values Breakdown with Filter & Indented Meaning */}
            {result.findings.length > 0 && (
              <Card className="border-slate-200/80 bg-white shadow-sm">
                <CardHeader className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <CardTitle className="text-lg">
                      Detailed Test Results
                    </CardTitle>
                    <CardDescription>
                      Every test value compared against your lab&apos;s normal
                      range.
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2 print:hidden">
                    <button
                      type="button"
                      onClick={() => setFindingFilter('all')}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        findingFilter === 'all'
                          ? 'bg-[#0F172A] text-white'
                          : 'border border-slate-200 bg-white text-[#475569] hover:bg-slate-50'
                      }`}
                    >
                      All Tests ({result.findings.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setFindingFilter('attention')}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        findingFilter === 'attention'
                          ? 'bg-[#DC2626] text-white'
                          : 'border border-slate-200 bg-white text-[#475569] hover:bg-slate-50'
                      }`}
                    >
                      Needs Attention ({outsideFindings.length})
                    </button>
                  </div>
                </CardHeader>

                <CardContent className="divide-y divide-slate-100 p-0">
                  {visibleFindings.length === 0 ? (
                    <div className="p-6 text-center text-sm text-[#64748B]">
                      All extracted parameters are within the normal reference
                      range.
                    </div>
                  ) : (
                    visibleFindings.map((f, idx) => {
                      const badgeVariant =
                        f.status === 'within_range'
                          ? 'success'
                          : f.status === 'outside_range'
                            ? 'danger'
                            : 'warning';

                      return (
                        <div key={idx} className="space-y-2.5 p-5">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                              <span className="text-sm font-semibold text-[#0F172A] sm:text-base">
                                {f.parameter}
                              </span>
                              <Badge variant={badgeVariant}>
                                {formatStatusLabel(f.status)}
                              </Badge>
                            </div>
                            <div className="flex items-baseline gap-4 text-right">
                              <div>
                                <span className="block text-[10px] font-medium uppercase tracking-wider text-[#64748B]">
                                  Your Value
                                </span>
                                <span className="font-mono text-sm font-bold text-[#0F172A]">
                                  {f.observedValue} {f.unit}
                                </span>
                              </div>
                              <div>
                                <span className="block text-[10px] font-medium uppercase tracking-wider text-[#64748B]">
                                  Normal Range
                                </span>
                                <span className="font-mono text-xs text-[#64748B]">
                                  {f.referenceRange || 'N/A'}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="ml-1 border-l-2 border-slate-200 pl-3.5 text-xs leading-relaxed text-[#475569] sm:ml-3 sm:text-sm">
                            {f.explanation}
                          </div>
                        </div>
                      );
                    })
                  )}
                </CardContent>
              </Card>
            )}

            {/* Food, Lifestyle & Doctor Discussion Grid */}
            <div className="grid gap-6 md:grid-cols-3">
              <Card className="border-slate-200/80 bg-white">
                <CardHeader className="border-b border-slate-100 pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-[#16A34A]">
                      <Utensils className="h-4 w-4" />
                    </div>
                    Food &amp; Diet Plan
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  <ul className="space-y-3">
                    {result.nutritionGuidance.map((pt, i) => {
                      const parsed = parseLabeledPoint(pt);
                      return (
                        <li
                          key={i}
                          className="border-l-2 border-emerald-200 pl-3 text-sm leading-relaxed text-[#475569]"
                        >
                          {parsed.label && (
                            <span className="block text-xs font-bold text-[#0F172A]">
                              {parsed.label}
                            </span>
                          )}
                          <span>{parsed.body}</span>
                        </li>
                      );
                    })}
                  </ul>
                </CardContent>
              </Card>

              <Card className="border-slate-200/80 bg-white">
                <CardHeader className="border-b border-slate-100 pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
                      <CheckCircle2 className="h-4 w-4" />
                    </div>
                    Daily Action Plan
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  <ul className="space-y-3">
                    {result.generalLifestyleGuidance.map((pt, i) => {
                      const parsed = parseLabeledPoint(pt);
                      return (
                        <li
                          key={i}
                          className="border-l-2 border-blue-200 pl-3 text-sm leading-relaxed text-[#475569]"
                        >
                          {parsed.label && (
                            <span className="block text-xs font-bold text-[#0F172A]">
                              {parsed.label}
                            </span>
                          )}
                          <span>{parsed.body}</span>
                        </li>
                      );
                    })}
                  </ul>
                </CardContent>
              </Card>

              <Card className="border-slate-200/80 bg-white">
                <CardHeader className="border-b border-slate-100 pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-[#D97706]">
                      <Stethoscope className="h-4 w-4" />
                    </div>
                    Ask Your Doctor
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  <ul className="space-y-3">
                    {result.doctorDiscussionPoints.map((pt, i) => {
                      const parsed = parseLabeledPoint(pt);
                      return (
                        <li
                          key={i}
                          className="border-l-2 border-amber-200 pl-3 text-sm leading-relaxed text-[#475569]"
                        >
                          {parsed.label && (
                            <span className="block text-xs font-bold text-[#0F172A]">
                              {parsed.label}
                            </span>
                          )}
                          <span>{parsed.body}</span>
                        </li>
                      );
                    })}
                  </ul>
                </CardContent>
              </Card>
            </div>

            {result.limitations && result.limitations.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 text-xs text-[#64748B]">
                <p className="font-semibold text-[#0F172A]">
                  Notes &amp; Limitations
                </p>
                <ul className="mt-1.5 list-disc space-y-1 pl-5">
                  {result.limitations.map((lim, i) => (
                    <li key={i}>{lim}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-2xl border border-slate-200 bg-white p-4 text-xs leading-relaxed text-[#64748B]">
              <strong className="text-[#0F172A]">Medical Disclaimer:</strong>{' '}
              This AI explanation is for educational understanding only and is
              not a medical diagnosis or prescription. Please consult a
              qualified doctor before starting or changing any medication.
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
