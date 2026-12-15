'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import { adminService } from '@/services/admin.service';

export default function AdminDepartmentsPage() {
  const { user, signOut } = useAuth();
  const [hospitalId, setHospitalId] = useState('');
  const [name, setName] = useState('');
  const [code, setCode] = useState('');

  const { data: hospitals } = useQuery({
    queryKey: ['admin-hospitals'],
    queryFn: () => adminService.listHospitals(),
    enabled: Boolean(user),
  });

  const { data: departments, refetch } = useQuery({
    queryKey: ['admin-departments'],
    queryFn: () => adminService.listDepartments(),
    enabled: Boolean(user),
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hospitalId) return;
    await adminService.createDepartment({ hospitalId, name, code });
    setName('');
    setCode('');
    await refetch();
  };

  return (
    <AppShell
      userName={user?.fullName}
      userEmail={user?.email}
      onSignOut={signOut}
    >
      <div className="mx-auto max-w-5xl space-y-6">
        <h1 className="text-2xl font-bold text-[#0F172A]">Departments</h1>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Add Department</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="grid gap-3 sm:grid-cols-3">
              <select
                value={hospitalId}
                onChange={(e) => setHospitalId(e.target.value)}
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                required
              >
                <option value="">Select hospital...</option>
                {hospitals?.map((h) => (
                  <option key={h._id} value={h._id}>
                    {h.name}
                  </option>
                ))}
              </select>
              <Input
                placeholder="Department name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                placeholder="Code (e.g., PATH)"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
              />
              <div>
                <Button type="submit" disabled={!hospitalId}>
                  Add Department
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {!departments || departments.length === 0 ? (
          <EmptyState
            title="No departments yet"
            description="Create a department for a registered hospital."
          />
        ) : (
          <div className="space-y-3">
            {departments.map((d) => (
              <Card key={d._id}>
                <CardContent className="flex items-center justify-between p-4">
                  <span className="text-sm font-semibold text-[#0F172A]">
                    {d.name}
                  </span>
                  <span className="font-mono text-xs text-[#64748B]">
                    {d.code}
                  </span>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
