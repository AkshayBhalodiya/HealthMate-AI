'use client';

import React, { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { FileUp, RotateCcw, UploadCloud } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { reportsService } from '@/services/reports.service';

const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
const MAX_SIZE_BYTES = 15 * 1024 * 1024;

const REPORT_TYPES = [
  'OTHER',
  'CBC',
  'LIPID_PROFILE',
  'LFT',
  'KFT',
  'THYROID',
  'VITAMIN_D',
  'VITAMIN_B12',
  'BLOOD_GLUCOSE',
  'HBA1C',
  'URINE_ROUTINE',
];

export default function UploadReportPage() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [reportType, setReportType] = useState('OTHER');
  const [reportDate, setReportDate] = useState('');
  const [labName, setLabName] = useState('');
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateAndSelectFile = (candidate: File | null) => {
    setError(null);
    if (!candidate) return;
    if (!ALLOWED_TYPES.includes(candidate.type)) {
      setError('Unsupported file format. Please select a PDF, JPG, JPEG, or PNG file.');
      return;
    }
    if (candidate.size <= 0 || candidate.size > MAX_SIZE_BYTES) {
      setError('File must be between 1 byte and 15 MB.');
      return;
    }
    setFile(candidate);
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a report file first.');
      return;
    }
    setError(null);
    setUploading(true);
    setProgress(0);

    try {
      const uploaded = await reportsService.uploadReport(
        file,
        {
          reportType,
          reportDate: reportDate || undefined,
          labName: labName || undefined,
        },
        (pct) => setProgress(pct),
      );
      router.push(`/reports/${uploaded._id}/analysis?auto=1`);
    } catch (err: unknown) {
      const msg = axios.isAxiosError(err)
        ? err.response?.data?.message
        : undefined;
      setError(
        typeof msg === 'string'
          ? msg
          : 'Upload failed. Please check your connection and try again.',
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <AppShell
      userName={user?.fullName}
      userEmail={user?.email}
      onSignOut={signOut}
    >
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            Upload Medical Report
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Upload your lab report and HealthMate AI will automatically extract
            values, highlight high/low results, and build your diet &amp; action
            plan.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 rounded-2xl border border-slate-200 bg-white p-3 text-center text-xs">
          <div className="rounded-xl bg-blue-50 px-2 py-2 font-semibold text-[#2563EB]">
            1. Upload PDF / Image
          </div>
          <div className="rounded-xl px-2 py-2 font-medium text-[#64748B]">
            2. Auto Extract &amp; AI
          </div>
          <div className="rounded-xl px-2 py-2 font-medium text-[#64748B]">
            3. PDF &amp; Doctor Share
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Report Document</CardTitle>
            <CardDescription>
              Drag and drop your laboratory report or browse from your device.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                validateAndSelectFile(e.dataTransfer.files?.[0] || null);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
                dragActive
                  ? 'border-[#2563EB] bg-blue-50/60'
                  : 'border-slate-200 bg-[#F8FAFC] hover:border-slate-300'
              }`}
            >
              <UploadCloud className="h-10 w-10 text-[#2563EB]" />
              <p className="mt-3 text-sm font-semibold text-[#0F172A]">
                {file ? file.name : 'Drop your report here or click to browse'}
              </p>
              <p className="mt-1 text-xs text-[#64748B]">
                {file
                  ? `${(file.size / 1024 / 1024).toFixed(2)} MB • ${file.type}`
                  : 'PDF, JPG, JPEG, or PNG up to 15 MB'}
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                className="hidden"
                onChange={(e) =>
                  validateAndSelectFile(e.target.files?.[0] || null)
                }
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="reportType">Report Type</Label>
                <select
                  id="reportType"
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                  className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#0F172A]"
                >
                  {REPORT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t.replaceAll('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reportDate">Report Date (Optional)</Label>
                <Input
                  id="reportDate"
                  type="date"
                  value={reportDate}
                  onChange={(e) => setReportDate(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="labName">Laboratory Name (Optional)</Label>
              <Input
                id="labName"
                placeholder="e.g., Apollo Diagnostics"
                value={labName}
                onChange={(e) => setLabName(e.target.value)}
              />
            </div>

            {uploading && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-[#64748B]">
                  <span>Uploading &amp; verifying signature...</span>
                  <span>{progress}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-[#2563EB] transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-[#DC2626]"
              >
                <span>{error}</span>
                {file && !uploading && (
                  <Button variant="outline" size="sm" onClick={handleUpload}>
                    <RotateCcw className="h-3.5 w-3.5" />
                    Retry
                  </Button>
                )}
              </div>
            )}

            <Button
              onClick={handleUpload}
              disabled={!file || uploading}
              className="w-full"
            >
              <FileUp className="h-4 w-4" />
              {uploading ? 'Uploading...' : 'Upload Medical Report'}
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
