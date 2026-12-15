'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import axios from 'axios';
import { Download, Lock, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { API_BASE_URL } from '@/lib/constants';
import { AiAnalysisRecord } from '@/services/ai.service';

interface SharedReportPayload {
  report: {
    id: string;
    originalFileName: string;
    reportType: string;
    reportDate?: string;
  };
  analysis: AiAnalysisRecord | null;
  canDownload: boolean;
  downloadUrl: string | null;
  expiresAt: string;
}

export default function PublicSharedReportPage() {
  const params = useParams<{ token: string }>();
  const token = params?.token;

  const [data, setData] = useState<SharedReportPayload | null>(null);
  const [needsPassword, setNeedsPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadShare = async (pwd?: string) => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const res = pwd
        ? await axios.post(`${API_BASE_URL}/shares/public/${token}`, {
            password: pwd,
          })
        : await axios.get(`${API_BASE_URL}/shares/public/${token}`);
      setData(res.data.data);
      setNeedsPassword(false);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const status = err.response?.status;
        const msg = err.response?.data?.message;
        if (status === 401) {
          setNeedsPassword(true);
          if (pwd) setError(typeof msg === 'string' ? msg : 'Incorrect password');
        } else {
          setError(
            typeof msg === 'string'
              ? msg
              : 'This share link is invalid, expired, or revoked.',
          );
        }
      } else {
        setError('Could not load shared report.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadShare();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] px-4 py-12">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2563EB] text-sm font-bold text-white">
              HM
            </div>
            <div>
              <p className="text-sm font-bold text-[#0F172A]">HealthMate AI</p>
              <p className="text-xs text-[#64748B]">Shared Medical Report</p>
            </div>
          </div>
          <Badge variant="primary">
            <ShieldCheck className="mr-1 h-3.5 w-3.5" />
            Expiring Secure Link
          </Badge>
        </div>

        {loading ? (
          <Card>
            <CardContent className="p-8 text-sm text-[#64748B]">
              Verifying secure share link...
            </CardContent>
          </Card>
        ) : needsPassword ? (
          <Card className="mx-auto max-w-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Lock className="h-4 w-4 text-[#2563EB]" />
                Password Protected Report
              </CardTitle>
              <CardDescription>
                Enter the access password provided by the patient.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  loadShare(password);
                }}
                className="space-y-3"
              >
                {error && <p className="text-xs text-[#DC2626]">{error}</p>}
                <Input
                  type="password"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <Button type="submit" className="w-full">
                  Unlock Report
                </Button>
              </form>
            </CardContent>
          </Card>
        ) : error || !data ? (
          <Card>
            <CardContent className="p-8 text-center text-sm text-[#DC2626]">
              {error || 'Share link unavailable.'}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>{data.report.originalFileName}</CardTitle>
                  <CardDescription>
                    Type: {data.report.reportType} • Expires:{' '}
                    {new Date(data.expiresAt).toLocaleString()}
                  </CardDescription>
                </div>
                {data.canDownload && data.downloadUrl && (
                  <a
                    href={data.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white"
                  >
                    <Download className="h-4 w-4" />
                    Download Original
                  </a>
                )}
              </CardHeader>
            </Card>

            {data.analysis && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    AI Educational Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-[#0F172A]">
                    {data.analysis.reportSummary}
                  </p>
                  {data.analysis.findings.length > 0 && (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 text-[#64748B]">
                            <th className="pb-2">Parameter</th>
                            <th className="pb-2">Observed</th>
                            <th className="pb-2">Range</th>
                            <th className="pb-2">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {data.analysis.findings.map((f, i) => (
                            <tr key={i}>
                              <td className="py-2 font-medium">{f.parameter}</td>
                              <td className="py-2 font-mono">
                                {f.observedValue} {f.unit}
                              </td>
                              <td className="py-2 text-[#64748B]">
                                {f.referenceRange || 'N/A'}
                              </td>
                              <td className="py-2">
                                <Badge
                                  variant={
                                    f.status === 'within_range'
                                      ? 'success'
                                      : 'danger'
                                  }
                                >
                                  {f.status.replaceAll('_', ' ')}
                                </Badge>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
