'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  CheckCircle2,
  KeyRound,
  Search,
  ShieldCheck,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { adminService } from '@/services/admin.service';

const ROLE_RIGHTS_HINT: Record<string, string> = {
  SUPER_ADMIN: 'Full platform, users, roles, billing & audit logs',
  HOSPITAL_ADMIN: 'Hospital, staff, labs & patient operations',
  DOCTOR: 'Assigned patients, clinical notes & prescriptions',
  PATIENT: 'Own reports, AI summaries, chat & sharing',
};

export default function AdminUsersPage() {
  const { user, signOut } = useAuth();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-users', roleFilter, statusFilter, search],
    queryFn: () =>
      adminService.listUsers({
        role: roleFilter || undefined,
        status: statusFilter || undefined,
        search: search.trim() || undefined,
        limit: 50,
      }),
    enabled: Boolean(user),
  });

  const handleUpdate = async (
    id: string,
    payload: { role?: string; status?: string },
  ) => {
    setFeedback(null);
    setUpdatingId(id);
    try {
      await adminService.updateUserRoleStatus(id, payload);
      setFeedback({
        type: 'success',
        text: 'User role/status updated and recorded in audit logs.',
      });
      await refetch();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Could not update user.';
      setFeedback({ type: 'error', text: msg });
    } finally {
      setUpdatingId(null);
    }
  };

  const items = data?.items || [];
  const activeCount = items.filter((u) => u.status === 'active').length;
  const suspendedCount = items.filter((u) => u.status === 'suspended').length;
  const staffCount = items.filter((u) => u.role !== 'PATIENT').length;

  return (
    <AppShell
      userName={user?.fullName}
      userEmail={user?.email}
      onSignOut={signOut}
      allowedRoles={['SUPER_ADMIN', 'HOSPITAL_ADMIN']}
    >
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A]">
              User Management &amp; Access Control
            </h1>
            <p className="text-sm text-[#64748B]">
              View accounts, filter by role or status, and manage user rights.
              {!isSuperAdmin &&
                ' (Only SUPER_ADMIN can modify roles or suspend accounts.)'}
            </p>
          </div>
          <Link
            href="/admin/roles"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] shadow-2xs hover:bg-slate-50"
          >
            <KeyRound className="h-4 w-4 text-[#2563EB]" />
            View Roles &amp; Rights Matrix
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <Card>
            <CardContent className="flex items-center justify-between p-4">
              <div>
                <p className="text-xs text-[#64748B]">Showing Users</p>
                <p className="mt-1 text-2xl font-bold text-[#0F172A]">
                  {data?.meta?.total ?? items.length}
                </p>
              </div>
              <Users className="h-5 w-5 text-[#2563EB]" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center justify-between p-4">
              <div>
                <p className="text-xs text-[#64748B]">Active Accounts</p>
                <p className="mt-1 text-2xl font-bold text-[#16A34A]">
                  {activeCount}
                </p>
              </div>
              <UserCheck className="h-5 w-5 text-[#16A34A]" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center justify-between p-4">
              <div>
                <p className="text-xs text-[#64748B]">Suspended</p>
                <p className="mt-1 text-2xl font-bold text-[#DC2626]">
                  {suspendedCount}
                </p>
              </div>
              <UserX className="h-5 w-5 text-[#DC2626]" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center justify-between p-4">
              <div>
                <p className="text-xs text-[#64748B]">Doctors &amp; Admins</p>
                <p className="mt-1 text-2xl font-bold text-[#2563EB]">
                  {staffCount}
                </p>
              </div>
              <ShieldCheck className="h-5 w-5 text-[#2563EB]" />
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-[#0F172A]">
              Filter Users
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-3">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name or email..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-[#0F172A] outline-none focus:border-[#2563EB]"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-[#0F172A] outline-none focus:border-[#2563EB]"
            >
              <option value="">All Roles</option>
              <option value="PATIENT">PATIENT</option>
              <option value="DOCTOR">DOCTOR</option>
              <option value="HOSPITAL_ADMIN">HOSPITAL_ADMIN</option>
              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-[#0F172A] outline-none focus:border-[#2563EB]"
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="pending_verification">Pending Verification</option>
              <option value="suspended">Suspended</option>
            </select>
          </CardContent>
        </Card>

        {feedback && (
          <div
            className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-medium ${
              feedback.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-[#16A34A]'
                : 'border-red-200 bg-red-50 text-[#DC2626]'
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback.text}</span>
          </div>
        )}

        {isLoading ? (
          <Card>
            <CardContent className="p-6 text-sm text-[#64748B]">
              Loading users...
            </CardContent>
          </Card>
        ) : items.length === 0 ? (
          <EmptyState
            title="No matching users found"
            description="Try clearing your search or role filters."
          />
        ) : (
          <Card>
            <CardContent className="overflow-x-auto p-0">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs text-[#64748B]">
                    <th className="px-5 py-3 font-semibold">User</th>
                    <th className="px-4 py-3 font-semibold">Role</th>
                    <th className="px-4 py-3 font-semibold">Rights Scope</th>
                    <th className="px-4 py-3 font-semibold">Account Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((u) => {
                    const isSelf = u._id === user?.id;
                    const disabled = !isSuperAdmin || isSelf || updatingId === u._id;
                    return (
                      <tr key={u._id} className="hover:bg-slate-50/60">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-[#0F172A]">
                              {u.fullName}
                            </span>
                            {isSelf && <Badge variant="primary">You</Badge>}
                          </div>
                          <span className="text-xs text-[#64748B]">
                            {u.email}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <select
                            value={u.role}
                            disabled={disabled}
                            onChange={(e) =>
                              handleUpdate(u._id, { role: e.target.value })
                            }
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F172A] disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-[#64748B]"
                          >
                            <option value="PATIENT">PATIENT</option>
                            <option value="DOCTOR">DOCTOR</option>
                            <option value="HOSPITAL_ADMIN">HOSPITAL_ADMIN</option>
                            <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                          </select>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[#475569]">
                          {ROLE_RIGHTS_HINT[u.role] || 'Standard access'}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <select
                              value={u.status}
                              disabled={disabled}
                              onChange={(e) =>
                                handleUpdate(u._id, { status: e.target.value })
                              }
                              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#0F172A] disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-[#64748B]"
                            >
                              <option value="active">active</option>
                              <option value="pending_verification">
                                pending_verification
                              </option>
                              <option value="suspended">suspended</option>
                            </select>
                            <Badge
                              variant={
                                u.status === 'active'
                                  ? 'success'
                                  : u.status === 'suspended'
                                    ? 'danger'
                                    : 'warning'
                              }
                            >
                              {u.status}
                            </Badge>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
