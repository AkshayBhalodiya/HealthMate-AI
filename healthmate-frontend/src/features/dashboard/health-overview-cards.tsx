'use client';

import React from 'react';
import {
  Calendar,
  CheckCircle2,
  ClipboardList,
  FileText,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { PatientDashboardData } from '@/services/dashboard.service';

interface HealthOverviewCardsProps {
  overview: PatientDashboardData['overview'];
}

export function HealthOverviewCards({ overview }: HealthOverviewCardsProps) {
  const items = [
    {
      label: 'Uploaded Reports',
      value: overview.totalReports,
      icon: FileText,
      iconClass: 'bg-blue-50 text-[#2563EB]',
    },
    {
      label: 'Completed AI Analyses',
      value: overview.completedAnalyses,
      icon: CheckCircle2,
      iconClass: 'bg-green-50 text-[#16A34A]',
    },
    {
      label: 'Upcoming Appointments',
      value: overview.upcomingAppointments,
      icon: Calendar,
      iconClass: 'bg-amber-50 text-[#D97706]',
    },
    {
      label: 'Doctor Follow-Ups',
      value: overview.pendingFollowUps,
      icon: ClipboardList,
      iconClass: 'bg-slate-100 text-[#0F172A]',
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Card key={item.label}>
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-xs font-medium text-[#64748B]">
                  {item.label}
                </p>
                <p className="mt-1.5 text-2xl font-bold text-[#0F172A]">
                  {item.value}
                </p>
              </div>
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.iconClass}`}
              >
                <Icon className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
