"use client";

import React, { useEffect, useState } from "react";
import { Plus, Upload, QrCode, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ClassLevel {
  id: string;
  name: string;
}

interface Section {
  id: string;
  name: string;
  classLevelId: string;
}

interface StudentRow {
  id: string;
  admissionNo: string;
  rollNo: string | null;
  status: string;
  qrCodeToken: string;
  user: { id: string; fullName: string; email: string };
  classLevel: { id: string; name: string };
  section: { id: string; name: string };
}

export function StudentsManager({
  classes,
  sections,
}: {
  classes: ClassLevel[];
  sections: Section[];
}) {
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [selectedIdCard, setSelectedIdCard] = useState<StudentRow | null>(null);
  const [csvText, setCsvText] = useState(
    "fullName,email,dob,gender,rollNo\nRohan Mehta,rohan.m@sunrise.eduverse.ai,2011-09-10,Male,14"
  );
  const [msg, setMsg] = useState<string | null>(null);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    dob: "2011-04-12",
    gender: "Male",
    classLevelId: classes[0]?.id ?? "",
    sectionId: sections[0]?.id ?? "",
    rollNo: "",
    emergencyContact: "",
  });

  const loadStudents = async () => {
    const res = await fetch(`/api/v1/students?search=${encodeURIComponent(search)}`);
    if (res.ok) {
      const data = await res.json();
      setStudents(data.students ?? []);
    }
  };

  useEffect(() => {
    loadStudents();
  }, [search]);

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/v1/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data?.error?.message ?? "Failed to register student");
      return;
    }
    setShowAdd(false);
    setMsg(`Student registered: ${data.student.admissionNo}`);
    loadStudents();
  };

  const handleCsvImport = async () => {
    setMsg(null);
    const lines = csvText.trim().split("\n").slice(1);
    const rows = lines
      .map((line) => line.split(",").map((s) => s.trim()))
      .filter((cols) => cols.length >= 4 && cols[0] && cols[1])
      .map((cols) => ({
        fullName: cols[0]!,
        email: cols[1]!,
        dob: cols[2]!,
        gender: cols[3] ?? "Other",
        rollNo: cols[4] || undefined,
      }));

    const res = await fetch("/api/v1/students/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        classLevelId: form.classLevelId,
        sectionId: form.sectionId,
        rows,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data?.error?.message ?? "Import failed");
      return;
    }
    setShowImport(false);
    setMsg(`Imported ${data.importedCount} student(s), skipped ${data.skippedCount}.`);
    loadStudents();
  };

  const issueCertificate = async (studentId: string) => {
    const res = await fetch("/api/v1/certificates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId, type: "BONAFIDE" }),
    });
    const data = await res.json();
    if (res.ok) {
      setMsg(
        `Issued Bonafide Certificate ${data.certificate.certificateNo} (Verify code: ${data.certificate.verificationCode})`
      );
    }
  };

  const filteredSections = sections.filter(
    (s) => s.classLevelId === form.classLevelId
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Student Information System (SIS)</h2>
          <p className="text-sm text-slate-500">
            Manage student profiles, CSV bulk imports, duplicate checks, digital IDs & QR certificates.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowImport((s) => !s)}>
            <Upload className="h-4 w-4" />
            CSV Import
          </Button>
          <Button onClick={() => setShowAdd((s) => !s)}>
            <Plus className="h-4 w-4" />
            Register Student
          </Button>
        </div>
      </div>

      {msg && (
        <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-800 dark:text-blue-200 text-sm">
          {msg}
        </div>
      )}

      {showAdd && (
        <Card>
          <CardHeader>
            <CardTitle>Register New Student</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddStudent} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <Input
                placeholder="Full Name"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
              <Input
                type="email"
                placeholder="Student Email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              <Input
                type="date"
                required
                value={form.dob}
                onChange={(e) => setForm({ ...form, dob: e.target.value })}
              />
              <select
                className="h-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 text-sm"
                value={form.classLevelId}
                onChange={(e) => setForm({ ...form, classLevelId: e.target.value })}
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select
                className="h-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 text-sm"
                value={form.sectionId}
                onChange={(e) => setForm({ ...form, sectionId: e.target.value })}
              >
                {(filteredSections.length ? filteredSections : sections).map((s) => (
                  <option key={s.id} value={s.id}>
                    Section {s.name}
                  </option>
                ))}
              </select>
              <Input
                placeholder="Roll No (optional)"
                value={form.rollNo}
                onChange={(e) => setForm({ ...form, rollNo: e.target.value })}
              />
              <div className="sm:col-span-3 flex gap-2">
                <Button type="submit">Save Student</Button>
                <Button type="button" variant="outline" onClick={() => setShowAdd(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {showImport && (
        <Card>
          <CardHeader>
            <CardTitle>Bulk CSV Student Import</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <textarea
              className="w-full h-28 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-xs font-mono"
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
            />
            <div className="flex gap-2">
              <Button onClick={handleCsvImport}>Run Import</Button>
              <Button variant="outline" onClick={() => setShowImport(false)}>
                Close
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {selectedIdCard && (
        <Card className="border-blue-500">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Digital Student ID Card</CardTitle>
            <Button size="sm" variant="ghost" onClick={() => setSelectedIdCard(null)}>
              Close
            </Button>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 text-sm">
              <p className="text-lg font-bold">{selectedIdCard.user.fullName}</p>
              <p>Admission No: <strong>{selectedIdCard.admissionNo}</strong></p>
              <p>Class: {selectedIdCard.classLevel.name} - {selectedIdCard.section.name}</p>
              <p className="text-xs text-slate-500 font-mono">QR Token: {selectedIdCard.qrCodeToken}</p>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex flex-col items-center">
              <QrCode className="h-14 w-14 text-blue-600" />
              <span className="text-[10px] font-mono mt-1">VERIFIED ID</span>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <CardTitle>Enrolled Students ({students.length})</CardTitle>
          <Input
            className="max-w-xs"
            placeholder="Search name or admission no..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-left text-slate-500">
                <th className="py-2 pr-4">Admission No</th>
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Class / Sec</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((st) => (
                <tr key={st.id} className="border-b border-slate-100 dark:border-slate-800/60">
                  <td className="py-2.5 pr-4 font-mono text-xs">{st.admissionNo}</td>
                  <td className="py-2.5 pr-4">
                    <div className="font-medium">{st.user.fullName}</div>
                    <div className="text-xs text-slate-500">{st.user.email}</div>
                  </td>
                  <td className="py-2.5 pr-4">
                    {st.classLevel.name} - {st.section.name}
                  </td>
                  <td className="py-2.5 pr-4">
                    <Badge variant="success">{st.status}</Badge>
                  </td>
                  <td className="py-2.5 flex gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedIdCard(st)}
                    >
                      <QrCode className="h-3.5 w-3.5" />
                      ID Card
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => issueCertificate(st.id)}
                    >
                      <Award className="h-3.5 w-3.5" />
                      Bonafide
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
