'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Lock, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/components/providers/auth-provider';
import { Card, CardContent } from '@/components/ui/card';
import { Sidebar } from './sidebar';
import { Header } from './header';

interface AppShellProps {
  children: React.ReactNode;
  userName?: string;
  userEmail?: string;
  onSignOut?: () => void;
  allowedRoles?: string[];
}

function getRequiredRolesForPath(
  pathname: string | null,
  explicitRoles?: string[],
): string[] | null {
  if (explicitRoles && explicitRoles.length > 0) return explicitRoles;
  if (!pathname) return null;
  if (pathname.startsWith('/admin/billing')) return ['SUPER_ADMIN'];
  if (pathname.startsWith('/admin')) return ['SUPER_ADMIN', 'HOSPITAL_ADMIN'];
  if (pathname.startsWith('/doctor')) return ['DOCTOR', 'SUPER_ADMIN'];
  return null;
}

function getDefaultPortalForRole(role?: string): string {
  if (role === 'SUPER_ADMIN' || role === 'HOSPITAL_ADMIN') {
    return '/admin/dashboard';
  }
  if (role === 'DOCTOR') return '/doctor/dashboard';
  return '/dashboard';
}

export function AppShell({
  children,
  userName,
  userEmail,
  onSignOut,
  allowedRoles,
}: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const { user, loading } = useAuth();

  const requiredRoles = getRequiredRolesForPath(pathname, allowedRoles);
  const isUnauthenticated = !loading && !user;
  const isForbidden =
    !loading &&
    Boolean(user) &&
    Boolean(requiredRoles) &&
    !requiredRoles!.includes(user!.role);

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          onMenuClick={() => setSidebarOpen(true)}
          userName={userName}
          userEmail={userEmail}
          onSignOut={onSignOut}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {isUnauthenticated ? (
            <div className="mx-auto max-w-md py-12">
              <Card className="border-slate-200/80 text-center">
                <CardContent className="space-y-4 p-8">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#2563EB]">
                    <Lock className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-[#0F172A]">
                      Sign In Required
                    </h2>
                    <p className="mt-1 text-sm text-[#64748B]">
                      Please sign in with your account to access this portal.
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <Link
                      href="/login"
                      className="rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/analyze"
                      className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-[#0F172A] hover:bg-slate-50"
                    >
                      Try Free Analyzer
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : isForbidden ? (
            <div className="mx-auto max-w-lg py-12">
              <Card className="border-amber-200/80 text-center">
                <CardContent className="space-y-4 p-8">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-[#D97706]">
                    <ShieldAlert className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-[#0F172A]">
                      Access Restricted for Your Role
                    </h2>
                    <p className="mt-1 text-sm text-[#64748B]">
                      Your account role is{' '}
                      <span className="font-mono font-semibold text-[#0F172A]">
                        {user?.role}
                      </span>
                      . This section requires{' '}
                      <span className="font-mono font-semibold text-[#0F172A]">
                        {requiredRoles?.join(' or ')}
                      </span>{' '}
                      permissions.
                    </p>
                  </div>
                  <div className="pt-2">
                    <Link
                      href={getDefaultPortalForRole(user?.role)}
                      className="inline-flex rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
                    >
                      Go to My Portal
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
