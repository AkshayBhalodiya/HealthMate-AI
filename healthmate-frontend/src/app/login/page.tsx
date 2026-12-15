'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import axios from 'axios';
import { CheckCircle2, HeartPulse } from 'lucide-react';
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
import { authService } from '@/services/auth.service';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const result = await authService.login(values);
      setUser(result.user);
      const role = result.user.role;
      if (role === 'DOCTOR') {
        router.push('/doctor/dashboard');
      } else if (role === 'SUPER_ADMIN' || role === 'HOSPITAL_ADMIN') {
        router.push('/admin/dashboard');
      } else {
        router.push('/dashboard');
      }
    } catch (err: unknown) {
      const msg = axios.isAxiosError(err)
        ? err.response?.data?.message
        : undefined;
      setServerError(
        typeof msg === 'string'
          ? msg
          : 'Unable to sign in. Check your credentials.',
      );
    }
  };

  return (
    <div className="grid min-h-screen bg-[#F8FAFC] lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-gradient-to-br from-[#0F172A] to-[#1E3A8A] p-12 text-white lg:flex">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
            <HeartPulse className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-bold">HealthMate AI</span>
        </Link>
        <div className="max-w-md space-y-5">
          <h1 className="text-3xl font-bold leading-tight">
            Your Personal Health Record &amp; AI Report Companion
          </h1>
          <p className="text-sm leading-relaxed text-blue-100">
            Understand laboratory findings, track trends over time, and share
            summaries securely with your doctor.
          </p>
          <ul className="space-y-2.5 text-sm text-blue-100">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              Instant high/low value highlights &amp; diet guidance
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              English, Hindi &amp; Gujarati explanations
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              Separate portals for Patients, Doctors &amp; Hospitals
            </li>
          </ul>
        </div>
        <p className="text-xs text-blue-200/70">
          Educational insights only • Encrypted &amp; consent-controlled
        </p>
      </div>

      <div className="flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md shadow-sm">
          <CardHeader>
            <Link href="/" className="mb-2 inline-flex items-center gap-2 lg:hidden">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#2563EB] text-white">
                <HeartPulse className="h-4 w-4" />
              </div>
              <span className="text-sm font-bold text-[#0F172A]">
                HealthMate AI
              </span>
            </Link>
            <CardTitle className="text-xl">Welcome back</CardTitle>
            <CardDescription>
              Sign in to access your reports, AI summaries, and portal.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {serverError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-[#DC2626]"
                >
                  {serverError}
                </div>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  {...register('email')}
                />
                {errors.email && (
                  <p className="text-xs text-[#DC2626]">
                    {errors.email.message}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-medium text-[#2563EB] hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  {...register('password')}
                />
                {errors.password && (
                  <p className="text-xs text-[#DC2626]">
                    {errors.password.message}
                  </p>
                )}
              </div>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>
            <p className="mt-5 text-center text-xs text-[#64748B]">
              New to HealthMate AI?{' '}
              <Link
                href="/register"
                className="font-semibold text-[#2563EB] hover:underline"
              >
                Create an account
              </Link>
            </p>
            <div className="mt-4 border-t border-slate-100 pt-4 text-center">
              <Link
                href="/analyze"
                className="inline-flex items-center justify-center rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-2 text-xs font-semibold text-[#2563EB] transition-colors hover:bg-blue-100/70"
              >
                Try Free Report Analyzer (No Login Required)
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
