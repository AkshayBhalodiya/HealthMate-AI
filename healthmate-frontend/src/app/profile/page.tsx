'use client';

import React, { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/components/providers/auth-provider';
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
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { authService, PatientProfileData } from '@/services/auth.service';

export default function ProfilePage() {
  const { user, signOut } = useAuth();
  const [profile, setProfile] = useState<PatientProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState<'en' | 'hi' | 'gu'>('en');
  const [allergiesText, setAllergiesText] = useState('');
  const [medicationsText, setMedicationsText] = useState('');

  useEffect(() => {
    authService
      .getProfile()
      .then((data) => {
        setProfile(data);
        if (data.dateOfBirth) setDateOfBirth(data.dateOfBirth.slice(0, 10));
        if (data.gender) setGender(data.gender);
        if (data.heightCm) setHeightCm(String(data.heightCm));
        if (data.weightKg) setWeightKg(String(data.weightKg));
        setPreferredLanguage(data.preferredLanguage || 'en');
        setAllergiesText((data.allergies || []).join(', '));
        setMedicationsText((data.currentMedications || []).join(', '));
      })
      .catch(() => {
        setProfile(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);
    try {
      const updated = await authService.updateProfile({
        dateOfBirth: dateOfBirth || undefined,
        gender: gender || undefined,
        heightCm: heightCm ? Number(heightCm) : undefined,
        weightKg: weightKg ? Number(weightKg) : undefined,
        preferredLanguage,
        allergies: allergiesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        currentMedications: medicationsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setProfile(updated);
      setStatusMessage('Health profile updated successfully.');
    } catch {
      setStatusMessage('Sign in first to save your health profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell
      userName={user?.fullName}
      userEmail={user?.email}
      onSignOut={signOut}
    >
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A]">
              Personal Health Profile
            </h1>
            <p className="text-sm text-[#64748B]">
              Used to personalize AI report explanations and language preferences.
            </p>
          </div>
          {profile && (
            <Badge variant="primary">
              {profile.profileCompletionPercent}% Complete
            </Badge>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Health Details</CardTitle>
            <CardDescription>
              Only share information relevant to your medical records.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-1/2" />
              </div>
            ) : (
              <form onSubmit={handleSave} className="space-y-4">
                {statusMessage && (
                  <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs text-[#2563EB]">
                    {statusMessage}
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="dob">Date of Birth</Label>
                    <Input
                      id="dob"
                      type="date"
                      value={dateOfBirth}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="gender">Gender (Optional)</Label>
                    <Input
                      id="gender"
                      placeholder="Female / Male / Other"
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="height">Height (cm)</Label>
                    <Input
                      id="height"
                      type="number"
                      placeholder="168"
                      value={heightCm}
                      onChange={(e) => setHeightCm(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="weight">Weight (kg)</Label>
                    <Input
                      id="weight"
                      type="number"
                      placeholder="64"
                      value={weightKg}
                      onChange={(e) => setWeightKg(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="prefLang">Preferred Language</Label>
                  <select
                    id="prefLang"
                    value={preferredLanguage}
                    onChange={(e) =>
                      setPreferredLanguage(e.target.value as 'en' | 'hi' | 'gu')
                    }
                    className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  >
                    <option value="en">English</option>
                    <option value="hi">Hindi (हिन्दी)</option>
                    <option value="gu">Gujarati (ગુજરાતી)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="allergies">Allergies (comma-separated)</Label>
                  <Input
                    id="allergies"
                    placeholder="e.g., Penicillin, Peanuts"
                    value={allergiesText}
                    onChange={(e) => setAllergiesText(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="medications">
                    Current Medications (comma-separated)
                  </Label>
                  <Input
                    id="medications"
                    placeholder="e.g., Vitamin D3"
                    value={medicationsText}
                    onChange={(e) => setMedicationsText(e.target.value)}
                  />
                </div>

                <Button type="submit" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Health Profile'}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
