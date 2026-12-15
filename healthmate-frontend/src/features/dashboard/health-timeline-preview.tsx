'use client';

import React from 'react';
import Link from 'next/link';
import { Activity } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { DashboardTimelinePoint } from '@/services/dashboard.service';

interface HealthTimelinePreviewProps {
  points: DashboardTimelinePoint[];
}

export function HealthTimelinePreview({ points }: HealthTimelinePreviewProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Health Timeline</CardTitle>
          <CardDescription>
            Chronological laboratory trends across your reports
          </CardDescription>
        </div>
        <Link
          href="/health-timeline"
          className="text-xs font-semibold text-[#2563EB] hover:underline"
        >
          Full timeline
        </Link>
      </CardHeader>
      <CardContent>
        {points.length === 0 ? (
          <EmptyState
            icon={<Activity className="h-6 w-6" />}
            title="No lab trends available yet"
            description="Once your uploaded reports are analyzed, key laboratory parameters will appear here."
          />
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={points}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#2563EB"
                  strokeWidth={2}
                  dot={{ r: 4, fill: '#2563EB' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
