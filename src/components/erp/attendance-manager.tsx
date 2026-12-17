"use client";

import React, { useEffect, useState } from "react";
import { Check, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Section {
  id: string;
  name: string;
  classLevel: { name: string };
}

interface Student {
  id: string;
  admissionNo: string;
  user: { fullName: string };
}

type AttStatus = "PRESENT" | "ABSENT" | "LATE" | "HALF_DAY";

export function AttendanceManager({ sections }: { sections: Section[] }) {
  const [sectionId, setSectionId] = useState(sections[0]?.id ?? "");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [students, setStudents] = useState<Student[]>([]);
  const [statuses, setStatuses] = useState<Record<string, AttStatus>>({});
  const [msg, setMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!sectionId) return;
    const load = async () => {
      const [stRes, attRes] = await Promise.all([
        fetch(`/api/v1/students?sectionId=${sectionId}&limit=50`),
        fetch(`/api/v1/attendance?sectionId=${sectionId}&date=${date}`),
      ]);
      const stData = stRes.ok ? await stRes.json() : { students: [] };
      const attData = attRes.ok ? await attRes.json() : { records: [] };

      const list: Student[] = stData.students ?? [];
      setStudents(list);

      const map: Record<string, AttStatus> = {};
      for (const s of list) {
        map[s.id] = "PRESENT";
      }
      for (const r of attData.records ?? []) {
        if (r.studentId) {
          map[r.studentId] = r.status;
        }
      }
      setStatuses(map);
    };
    load();
  }, [sectionId, date]);

  const handleSave = async () => {
    if (!students.length) return;
    setSaving(true);
    setMsg(null);
    const res = await fetch("/api/v1/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date,
        sectionId,
        source: "MANUAL",
        records: students.map((s) => ({
          studentId: s.id,
          status: statuses[s.id] ?? "PRESENT",
        })),
      }),
    });
    setSaving(false);
    if (res.ok) {
      setMsg(`Saved attendance for ${students.length} student(s) on ${date}.`);
    } else {
      setMsg("Failed to save attendance.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Class Attendance</h2>
          <p className="text-sm text-slate-500">
            Mark daily class-wise attendance with real-time PostgreSQL persistence.
          </p>
        </div>
        <Button onClick={handleSave} disabled={saving || students.length === 0}>
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Attendance"}
        </Button>
      </div>

      {msg && (
        <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 text-sm flex items-center gap-2">
          <Check className="h-4 w-4" />
          {msg}
        </div>
      )}

      <Card>
        <CardHeader className="flex flex-wrap flex-row items-center gap-4">
          <select
            className="h-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 text-sm"
            value={sectionId}
            onChange={(e) => setSectionId(e.target.value)}
          >
            {sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.classLevel.name} - Section {s.name}
              </option>
            ))}
          </select>
          <Input
            type="date"
            className="w-auto"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <Badge variant="secondary">{students.length} Students</Badge>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {students.map((st) => {
              const current = statuses[st.id] ?? "PRESENT";
              return (
                <div
                  key={st.id}
                  className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg border border-slate-200 dark:border-slate-800"
                >
                  <div>
                    <p className="font-medium text-sm">{st.user.fullName}</p>
                    <p className="text-xs text-slate-500 font-mono">{st.admissionNo}</p>
                  </div>
                  <div className="flex gap-1.5">
                    {(["PRESENT", "ABSENT", "LATE", "HALF_DAY"] as AttStatus[]).map(
                      (status) => (
                        <Button
                          key={status}
                          size="sm"
                          variant={current === status ? "default" : "outline"}
                          onClick={() =>
                            setStatuses((prev) => ({ ...prev, [st.id]: status }))
                          }
                        >
                          {status}
                        </Button>
                      )
                    )}
                  </div>
                </div>
              );
            })}
            {students.length === 0 && (
              <p className="text-sm text-slate-500 py-6 text-center">
                No students enrolled in this section.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
