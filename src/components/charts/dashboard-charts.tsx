"use client";

import React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export function AttendanceTrendChart({
  data,
}: {
  data: { label: string; present: number; absent: number }[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Attendance Overview</CardTitle>
        <CardDescription>Recorded daily student attendance distribution</CardDescription>
      </CardHeader>
      <CardContent className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="label" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Area
              type="monotone"
              dataKey="present"
              stroke="#2563eb"
              fill="#3b82f6"
              fillOpacity={0.2}
              name="Present"
            />
            <Area
              type="monotone"
              dataKey="absent"
              stroke="#f59e0b"
              fill="#f59e0b"
              fillOpacity={0.15}
              name="Absent"
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export function FinanceCollectionChart({
  data,
}: {
  data: { label: string; billed: number; collected: number }[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Fee Billing vs Collection</CardTitle>
        <CardDescription>Live INR totals from FeeInvoice records</CardDescription>
      </CardHeader>
      <CardContent className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="label" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey="billed" fill="#94a3b8" radius={[6, 6, 0, 0]} name="Billed (₹)" />
            <Bar dataKey="collected" fill="#10b981" radius={[6, 6, 0, 0]} name="Collected (₹)" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
