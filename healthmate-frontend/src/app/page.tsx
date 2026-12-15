'use client';

import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  Bot,
  CheckCircle2,
  FileSearch,
  FileText,
  HeartPulse,
  Languages,
  Lock,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Upload,
  Utensils,
} from 'lucide-react';
import { LanguageSwitcher } from '@/components/layout/language-switcher';
import { useLanguage } from '@/components/providers/language-provider';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

const SUPPORTED_TESTS = [
  'CBC (Blood Count)',
  'Lipid Profile',
  'Thyroid (TSH / T3 / T4)',
  'Blood Sugar & HbA1c',
  'Liver (LFT)',
  'Kidney (KFT)',
  'Vitamin D & B12',
];

export default function HomePage() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white shadow-xs">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-base font-bold tracking-tight text-[#0F172A]">
                {t.appName}
              </span>
              <span className="hidden text-[11px] text-[#64748B] sm:block">
                Simple AI Medical Report Assistant
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href="/analyze"
              className="hidden items-center gap-1.5 rounded-xl bg-blue-50 px-3.5 py-2 text-xs font-semibold text-[#2563EB] transition-colors hover:bg-blue-100 md:inline-flex"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Instant Analyzer
            </Link>
            <LanguageSwitcher />
            <Link
              href="/login"
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-[#0F172A] transition-colors hover:bg-slate-50 sm:text-sm"
            >
              {t.actions.signIn}
            </Link>
            <Link
              href="/register"
              className="rounded-xl bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#1D4ED8] sm:text-sm"
            >
              {t.actions.register}
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-b from-blue-50/70 via-white to-[#F8FAFC]">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#2563EB] shadow-2xs">
                <Languages className="h-3.5 w-3.5" />
                English • हिन्दी • ગુજરાતી
              </div>

              <h1 className="mt-5 text-4xl font-bold leading-[1.15] tracking-tight text-[#0F172A] sm:text-5xl">
                Understand Any Medical Report in{' '}
                <span className="text-[#2563EB]">Plain, Simple Language</span>
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#475569] sm:text-lg">
                Upload your blood or lab report (PDF, JPG, or PNG) — even
                without logging in. Instantly see what is{' '}
                <strong className="font-semibold text-[#0F172A]">
                  High, Low, or Normal
                </strong>
                , what it means for your body, what foods to eat, and what to
                ask your doctor.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/analyze"
                  className="inline-flex items-center gap-2.5 rounded-xl bg-[#2563EB] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#1D4ED8] hover:shadow-md"
                >
                  <Upload className="h-4 w-4" />
                  Analyze Report Free (No Login)
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-[#0F172A] shadow-2xs transition-colors hover:bg-slate-50"
                >
                  {t.nav.dashboard}
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#475569]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                  No medical jargon
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="h-4 w-4 text-[#16A34A]" />
                  Private &amp; secure
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                  1-click PDF &amp; doctor share
                </span>
              </div>

              <div className="mt-8">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Works with common lab reports
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {SUPPORTED_TESTS.map((test) => (
                    <span
                      key={test}
                      className="rounded-lg border border-slate-200/80 bg-white px-2.5 py-1 text-xs font-medium text-[#475569]"
                    >
                      {test}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Sample Simplified Report Preview */}
            <div className="lg:col-span-5">
              <Card className="overflow-hidden border-slate-200/90 bg-white shadow-lg">
                <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[#2563EB]" />
                    <span className="text-xs font-semibold text-[#0F172A]">
                      Sample AI Report Preview
                    </span>
                  </div>
                  <Badge variant="primary">CBC • Simple View</Badge>
                </div>

                <CardContent className="space-y-4 p-5">
                  <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3.5">
                    <p className="text-xs font-semibold text-[#2563EB]">
                      Plain-Language Summary
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#334155]">
                      Most of your blood counts are healthy. Your Hemoglobin is
                      slightly below the normal range, which can explain mild
                      tiredness.
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-3 rounded-xl border border-red-200/80 bg-red-50/50 p-3">
                      <div className="space-y-0.5 pl-1">
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-[#DC2626] px-1.5 py-0.5 text-[10px] font-bold text-white">
                            LOW
                          </span>
                          <span className="text-xs font-semibold text-[#0F172A]">
                            Hemoglobin
                          </span>
                        </div>
                        <p className="text-[11px] text-[#475569]">
                          Carries oxygen in your blood. Slightly low levels may
                          cause fatigue.
                        </p>
                      </div>
                      <div className="text-right font-mono text-xs font-semibold text-[#DC2626]">
                        10.8 g/dL
                        <span className="block text-[10px] font-normal text-[#64748B]">
                          Ref: 12–16
                        </span>
                      </div>
                    </div>

                    <div className="flex items-start justify-between gap-3 rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-3">
                      <div className="space-y-0.5 pl-1">
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-[#16A34A] px-1.5 py-0.5 text-[10px] font-bold text-white">
                            NORMAL
                          </span>
                          <span className="text-xs font-semibold text-[#0F172A]">
                            WBC &amp; Platelets
                          </span>
                        </div>
                        <p className="text-[11px] text-[#475569]">
                          White blood cells and platelets are within healthy
                          range.
                        </p>
                      </div>
                      <div className="text-right font-mono text-xs font-semibold text-[#16A34A]">
                        6,800
                        <span className="block text-[10px] font-normal text-[#64748B]">
                          Within range
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#16A34A]">
                        <Utensils className="h-3.5 w-3.5" />
                        Food Tip
                      </div>
                      <p className="mt-1 text-[11px] leading-snug text-[#475569]">
                        Include spinach, dates, lentils &amp; vitamin C fruits.
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#D97706]">
                        <Stethoscope className="h-3.5 w-3.5" />
                        Ask Doctor
                      </div>
                      <p className="mt-1 text-[11px] leading-snug text-[#475569]">
                        Do I need an iron or B12 check next?
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              Simple 3-Step Flow
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
              From Confusing Lab Numbers to Clear Next Steps
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <Card className="border-slate-200/80 bg-white">
              <CardContent className="p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-sm font-bold text-[#2563EB]">
                  1
                </div>
                <h3 className="mt-4 text-base font-semibold text-[#0F172A]">
                  Upload Your Report
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
                  Drop any lab PDF or phone photo (JPG/PNG). No account needed
                  for instant analysis.
                </p>
              </CardContent>
            </Card>

            <Card className="border-slate-200/80 bg-white">
              <CardContent className="p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-sm font-bold text-[#16A34A]">
                  2
                </div>
                <h3 className="mt-4 text-base font-semibold text-[#0F172A]">
                  See High / Low &amp; Meaning
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
                  Get clear High/Low highlights, simple explanations, food
                  guidance, and daily habits in English, Hindi, or Gujarati.
                </p>
              </CardContent>
            </Card>

            <Card className="border-slate-200/80 bg-white">
              <CardContent className="p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-sm font-bold text-[#D97706]">
                  3
                </div>
                <h3 className="mt-4 text-base font-semibold text-[#0F172A]">
                  Save PDF or Share With Doctor
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
                  Print or save your summary right away, or create a free
                  account to track history and share securely.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Core Features */}
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="border-slate-200/80 transition-shadow hover:shadow-md">
              <CardContent className="p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                  <FileSearch className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-[#0F172A]">
                  Smart Extraction
                </h3>
                <p className="mt-1.5 text-sm text-[#64748B]">
                  Reads both digital lab PDFs and scanned report photos
                  accurately.
                </p>
              </CardContent>
            </Card>

            <Card className="border-slate-200/80 transition-shadow hover:shadow-md">
              <CardContent className="p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                  <Bot className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-[#0F172A]">
                  Multilingual AI
                </h3>
                <p className="mt-1.5 text-sm text-[#64748B]">
                  Clear summaries &amp; AI Q&amp;A in English, Hindi, and
                  Gujarati.
                </p>
              </CardContent>
            </Card>

            <Card className="border-slate-200/80 transition-shadow hover:shadow-md">
              <CardContent className="p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-[#16A34A]">
                  <Activity className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-[#0F172A]">
                  Health Timeline
                </h3>
                <p className="mt-1.5 text-sm text-[#64748B]">
                  Compare previous vs recent reports and track changes safely.
                </p>
              </CardContent>
            </Card>

            <Card className="border-slate-200/80 transition-shadow hover:shadow-md">
              <CardContent className="p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-[#D97706]">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-[#0F172A]">
                  Doctor &amp; Family Sharing
                </h3>
                <p className="mt-1.5 text-sm text-[#64748B]">
                  Expiring, permission-controlled links and clean PDF exports.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-to-r from-[#0F172A] to-[#1E3A8A] p-8 text-white shadow-md sm:flex-row sm:items-center sm:p-10">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-blue-100">
                <FileText className="h-3.5 w-3.5" />
                Ready in seconds • Free to try
              </div>
              <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                Have a Lab Report Right Now?
              </h2>
              <p className="mt-1.5 max-w-xl text-sm text-blue-100/90">
                Upload it on our instant analyzer page without creating an
                account and get a clear, structured explanation.
              </p>
            </div>
            <Link
              href="/analyze"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-[#0F172A] shadow-sm transition-colors hover:bg-blue-50"
            >
              Try Free Analyzer
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
