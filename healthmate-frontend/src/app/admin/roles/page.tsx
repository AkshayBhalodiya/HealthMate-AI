'use client';

import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const ROLE_MATRIX = [
  {
    role: 'SUPER_ADMIN',
    permissions:
      'Manage platform, hospitals, doctors, patients, subscriptions, roles, and audit logs.',
  },
  {
    role: 'HOSPITAL_ADMIN',
    permissions:
      'Manage assigned hospital, departments, staff, appointments, and laboratory operations.',
  },
  {
    role: 'DOCTOR',
    permissions:
      'Access assigned patients, review reports, annotate AI analyses, manage appointments, and issue prescriptions.',
  },
  {
    role: 'PATIENT',
    permissions:
      'Manage profile, upload reports, view own AI analyses, chat with AI assistant, share records, and manage consents.',
  },
];

export default function AdminRolesPage() {
  const { user, signOut } = useAuth();

  return (
    <AppShell
      userName={user?.fullName}
      userEmail={user?.email}
      onSignOut={signOut}
    >
      <div className="mx-auto max-w-4xl space-y-6">
        <h1 className="text-2xl font-bold text-[#0F172A]">
          Roles &amp; Permissions (RBAC)
        </h1>
        <div className="space-y-3">
          {ROLE_MATRIX.map((item) => (
            <Card key={item.role}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-mono text-[#2563EB]">
                  {item.role}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-[#64748B]">
                {item.permissions}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
