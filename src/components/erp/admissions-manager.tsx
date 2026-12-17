"use client";

import React, { useEffect, useState } from "react";
import { Plus, CheckCircle, XCircle, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ClassLevel {
  id: string;
  name: string;
}

interface AdmissionApp {
  id: string;
  applicationNo: string;
  applicantName: string;
  dob: string;
  gender: string;
  guardianName: string;
  guardianPhone: string;
  guardianEmail: string;
  status: string;
  targetClass: ClassLevel;
}

export function AdmissionsManager({ classes }: { classes: ClassLevel[] }) {
  const [apps, setApps] = useState<AdmissionApp[]>([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const [form, setForm] = useState({
    applicantName: "",
    dob: "2012-06-15",
    gender: "Male",
    guardianName: "",
    guardianPhone: "",
    guardianEmail: "",
    targetClassId: classes[0]?.id ?? "",
  });

  const loadApps = async () => {
    const res = await fetch(`/api/v1/admissions?search=${encodeURIComponent(search)}`);
    if (res.ok) {
      const data = await res.json();
      setApps(data.applications ?? []);
    }
  };

  useEffect(() => {
    loadApps();
  }, [search]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    const res = await fetch("/api/v1/admissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setMsg(data?.error?.message ?? "Failed to submit application");
      return;
    }
    setShowForm(false);
    setForm({
      ...form,
      applicantName: "",
      guardianName: "",
      guardianPhone: "",
      guardianEmail: "",
    });
    setMsg(`Created application ${data.application.applicationNo}`);
    loadApps();
  };

  const updateStatus = async (id: string, status: string) => {
    setLoading(true);
    setMsg(null);
    const res = await fetch(`/api/v1/admissions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setMsg(data?.error?.message ?? "Action failed");
      return;
    }
    if (status === "ENROLLED" && data.student) {
      setMsg(`Enrolled! Generated Admission No: ${data.student.admissionNo}`);
    }
    loadApps();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Admissions Management</h2>
          <p className="text-sm text-slate-500">
            Track enquiries, review applications, and enroll approved students into classes.
          </p>
        </div>
        <Button onClick={() => setShowForm((s) => !s)}>
          <Plus className="h-4 w-4" />
          New Application
        </Button>
      </div>

      {msg && (
        <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-800 dark:text-blue-200 text-sm">
          {msg}
        </div>
      )}

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Submit Admission Application</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <Input
                placeholder="Applicant Full Name"
                required
                value={form.applicantName}
                onChange={(e) => setForm({ ...form, applicantName: e.target.value })}
              />
              <Input
                type="date"
                required
                value={form.dob}
                onChange={(e) => setForm({ ...form, dob: e.target.value })}
              />
              <select
                className="h-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 text-sm"
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
              <Input
                placeholder="Guardian Name"
                required
                value={form.guardianName}
                onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
              />
              <Input
                placeholder="Guardian Phone"
                required
                value={form.guardianPhone}
                onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })}
              />
              <Input
                type="email"
                placeholder="Guardian Email"
                required
                value={form.guardianEmail}
                onChange={(e) => setForm({ ...form, guardianEmail: e.target.value })}
              />
              <select
                className="h-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 text-sm"
                value={form.targetClassId}
                onChange={(e) => setForm({ ...form, targetClassId: e.target.value })}
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <div className="sm:col-span-2 flex gap-2">
                <Button type="submit" disabled={loading}>
                  Submit Application
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <CardTitle>Applications ({apps.length})</CardTitle>
          <Input
            className="max-w-xs"
            placeholder="Search name, app no, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-left text-slate-500">
                <th className="py-2 pr-4">App No</th>
                <th className="py-2 pr-4">Applicant</th>
                <th className="py-2 pr-4">Target Class</th>
                <th className="py-2 pr-4">Guardian</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {apps.map((app) => (
                <tr key={app.id} className="border-b border-slate-100 dark:border-slate-800/60">
                  <td className="py-2.5 pr-4 font-mono text-xs">{app.applicationNo}</td>
                  <td className="py-2.5 pr-4 font-medium">{app.applicantName}</td>
                  <td className="py-2.5 pr-4">{app.targetClass.name}</td>
                  <td className="py-2.5 pr-4">
                    <div>{app.guardianName}</div>
                    <div className="text-xs text-slate-500">{app.guardianPhone}</div>
                  </td>
                  <td className="py-2.5 pr-4">
                    <Badge
                      variant={
                        app.status === "ENROLLED" || app.status === "APPROVED"
                          ? "success"
                          : app.status === "REJECTED"
                          ? "warning"
                          : "secondary"
                      }
                    >
                      {app.status}
                    </Badge>
                  </td>
                  <td className="py-2.5 flex flex-wrap gap-1.5">
                    {app.status !== "ENROLLED" && (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={loading}
                          onClick={() => updateStatus(app.id, "APPROVED")}
                        >
                          <CheckCircle className="h-3.5 w-3.5" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          disabled={loading}
                          onClick={() => updateStatus(app.id, "ENROLLED")}
                        >
                          <UserPlus className="h-3.5 w-3.5" />
                          Enroll
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={loading}
                          onClick={() => updateStatus(app.id, "REJECTED")}
                        >
                          <XCircle className="h-3.5 w-3.5 text-red-500" />
                        </Button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
              {apps.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No admission applications found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
