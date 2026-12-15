'use client';

import React, { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { doctorService } from '@/services/doctor.service';

export default function DoctorProfilePage() {
  const { user, signOut } = useAuth();
  const [specialization, setSpecialization] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [qualifications, setQualifications] = useState('');
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    doctorService
      .getMyProfile()
      .then((doc) => {
        if (doc) {
          setSpecialization(doc.specialization);
          setLicenseNumber(doc.licenseNumber);
          setQualifications((doc.qualifications || []).join(', '));
        }
      })
      .catch(() => undefined);
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMsg(null);
    await doctorService.updateMyProfile({
      specialization,
      licenseNumber,
      qualifications: qualifications
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setSavedMsg('Doctor profile saved.');
  };

  return (
    <AppShell
      userName={user?.fullName}
      userEmail={user?.email}
      onSignOut={signOut}
    >
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-2xl font-bold text-[#0F172A]">Doctor Profile</h1>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Credentials &amp; Practice</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              {savedMsg && (
                <div className="rounded-xl bg-green-50 px-3.5 py-2 text-xs text-[#16A34A]">
                  {savedMsg}
                </div>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="spec">Specialization</Label>
                <Input
                  id="spec"
                  placeholder="Internal Medicine"
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lic">Medical License Number</Label>
                <Input
                  id="lic"
                  placeholder="MCI-2026-99887"
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="qual">Qualifications (comma-separated)</Label>
                <Input
                  id="qual"
                  placeholder="MBBS, MD"
                  value={qualifications}
                  onChange={(e) => setQualifications(e.target.value)}
                />
              </div>
              <Button type="submit">Save Doctor Profile</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
