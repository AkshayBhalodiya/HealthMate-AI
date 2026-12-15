'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import { adminService } from '@/services/admin.service';

export default function AdminHospitalsPage() {
  const { user, signOut } = useAuth();
  const [name, setName] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [city, setCity] = useState('');

  const { data, refetch } = useQuery({
    queryKey: ['admin-hospitals'],
    queryFn: () => adminService.listHospitals(),
    enabled: Boolean(user),
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await adminService.createHospital({ name, registrationNumber, city });
    setName('');
    setRegistrationNumber('');
    setCity('');
    await refetch();
  };

  return (
    <AppShell
      userName={user?.fullName}
      userEmail={user?.email}
      onSignOut={signOut}
    >
      <div className="mx-auto max-w-5xl space-y-6">
        <h1 className="text-2xl font-bold text-[#0F172A]">Hospitals</h1>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Register Hospital</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="grid gap-3 sm:grid-cols-3">
              <Input
                placeholder="Hospital name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                placeholder="Registration number"
                value={registrationNumber}
                onChange={(e) => setRegistrationNumber(e.target.value)}
                required
              />
              <Input
                placeholder="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
              <div>
                <Button type="submit">Add Hospital</Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {!data || data.length === 0 ? (
          <EmptyState
            title="No hospitals registered"
            description="Register a hospital above to manage departments and staff."
          />
        ) : (
          <div className="space-y-3">
            {data.map((h) => (
              <Card key={h._id}>
                <CardContent className="flex items-center justify-between p-4">
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">
                      {h.name}
                    </p>
                    <p className="text-xs text-[#64748B]">
                      Reg: {h.registrationNumber} {h.city ? `• ${h.city}` : ''}
                    </p>
                  </div>
                  <Badge variant={h.isActive ? 'success' : 'danger'}>
                    {h.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
