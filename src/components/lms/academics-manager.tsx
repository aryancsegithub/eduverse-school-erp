"use client";

import React, { useEffect, useState } from "react";
import { Plus, Award, BookOpen, Calendar, FileSpreadsheet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Props {
  sections: { id: string; name: string; classLevel: { id: string; name: string } }[];
  subjects: { id: string; name: string; classLevelId: string }[];
  classes: { id: string; name: string }[];
  defaultTab?: "assignments" | "exams" | "timetable";
}

export function AcademicsManager({
  sections,
  subjects,
  classes,
  defaultTab = "assignments",
}: Props) {
  const [tab, setTab] = useState<"assignments" | "exams" | "timetable">(defaultTab);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [exams, setExams] = useState<any[]>([]);
  const [slots, setSlots] = useState<any[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  const [hwForm, setHwForm] = useState({
    sectionId: sections[0]?.id ?? "",
    subjectId: subjects[0]?.id ?? "",
    title: "",
    description: "",
    dueDate: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
    maxMarks: 20,
  });

  const [examForm, setExamForm] = useState({
    name: "",
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    classLevelId: classes[0]?.id ?? "",
    subjectId: subjects[0]?.id ?? "",
  });

  const loadAll = async () => {
    const [aRes, eRes, tRes] = await Promise.all([
      fetch("/api/v1/assignments"),
      fetch("/api/v1/exams"),
      fetch("/api/v1/timetable"),
    ]);
    if (aRes.ok) setAssignments((await aRes.json()).assignments ?? []);
    if (eRes.ok) setExams((await eRes.json()).examinations ?? []);
    if (tRes.ok) setSlots((await tRes.json()).slots ?? []);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const createHomework = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/v1/assignments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(hwForm),
    });
    if (res.ok) {
      setHwForm({ ...hwForm, title: "", description: "" });
      setMsg("Homework published to section.");
      loadAll();
    }
  };

  const gradeSubmission = async (submissionId: string, marksObtained: number) => {
    const res = await fetch("/api/v1/assignments/submissions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ submissionId, marksObtained, feedback: "Good work!" }),
    });
    if (res.ok) {
      setMsg("Submission graded and learning points awarded.");
      loadAll();
    }
  };

  const createExam = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/v1/exams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: examForm.name,
        startDate: examForm.startDate,
        endDate: examForm.endDate,
        schedules: [
          {
            classLevelId: examForm.classLevelId,
            subjectId: examForm.subjectId,
            examDate: examForm.startDate,
            maxMarks: 100,
            passingMarks: 35,
          },
        ],
      }),
    });
    if (res.ok) {
      setExamForm({ ...examForm, name: "" });
      setMsg("Examination scheduled.");
      loadAll();
    }
  };

  const generateReportCards = async (examinationId: string) => {
    const res = await fetch("/api/v1/exams/report-cards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ examinationId, publish: true }),
    });
    const data = await res.json();
    if (res.ok) {
      setMsg(`Generated & published ${data.count} report card(s).`);
      loadAll();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Academics, LMS & Examinations</h2>
          <p className="text-sm text-slate-500">
            Manage homework, grade student submissions, schedule exams, and publish report cards.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={tab === "assignments" ? "default" : "outline"}
            onClick={() => setTab("assignments")}
          >
            <BookOpen className="h-4 w-4" />
            Homework
          </Button>
          <Button
            variant={tab === "exams" ? "default" : "outline"}
            onClick={() => setTab("exams")}
          >
            <FileSpreadsheet className="h-4 w-4" />
            Examinations
          </Button>
          <Button
            variant={tab === "timetable" ? "default" : "outline"}
            onClick={() => setTab("timetable")}
          >
            <Calendar className="h-4 w-4" />
            Timetable
          </Button>
        </div>
      </div>

      {msg && (
        <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-800 dark:text-blue-200 text-sm">
          {msg}
        </div>
      )}

      {tab === "assignments" && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Create Homework / Assignment</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={createHomework} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <Input
                  placeholder="Title (e.g., Algebra Practice)"
                  required
                  value={hwForm.title}
                  onChange={(e) => setHwForm({ ...hwForm, title: e.target.value })}
                />
                <select
                  className="h-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 text-sm"
                  value={hwForm.sectionId}
                  onChange={(e) => setHwForm({ ...hwForm, sectionId: e.target.value })}
                >
                  {sections.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.classLevel.name} - {s.name}
                    </option>
                  ))}
                </select>
                <select
                  className="h-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 text-sm"
                  value={hwForm.subjectId}
                  onChange={(e) => setHwForm({ ...hwForm, subjectId: e.target.value })}
                >
                  {subjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name}
                    </option>
                  ))}
                </select>
                <Input
                  type="date"
                  value={hwForm.dueDate}
                  onChange={(e) => setHwForm({ ...hwForm, dueDate: e.target.value })}
                />
                <Input
                  className="sm:col-span-2"
                  placeholder="Instructions / Description"
                  required
                  value={hwForm.description}
                  onChange={(e) => setHwForm({ ...hwForm, description: e.target.value })}
                />
                <Button type="submit">
                  <Plus className="h-4 w-4" />
                  Publish Homework
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-4">
            {assignments.map((a) => (
              <Card key={a.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">{a.title}</CardTitle>
                    <Badge>{a.subject.name}</Badge>
                  </div>
                  <p className="text-xs text-slate-500">
                    {a.section.classLevel.name} - {a.section.name} · Max Marks: {a.maxMarks} · Submissions:{" "}
                    {a.submissions?.length ?? 0}
                  </p>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-sm text-slate-600 dark:text-slate-300">{a.description}</p>
                  {a.submissions?.map((sub: any) => (
                    <div
                      key={sub.id}
                      className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 text-sm"
                    >
                      <div>
                        <strong>{sub.student?.user?.fullName}</strong>: {sub.content}
                      </div>
                      {sub.marksObtained != null ? (
                        <Badge variant="success">
                          Graded: {sub.marksObtained}/{a.maxMarks}
                        </Badge>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => gradeSubmission(sub.id, Math.round(a.maxMarks * 0.9))}
                        >
                          Grade ({Math.round(a.maxMarks * 0.9)}/{a.maxMarks})
                        </Button>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === "exams" && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Schedule New Examination</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={createExam} className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <Input
                  placeholder="Exam Name (e.g., Mid-Term 2026)"
                  required
                  value={examForm.name}
                  onChange={(e) => setExamForm({ ...examForm, name: e.target.value })}
                />
                <Input
                  type="date"
                  value={examForm.startDate}
                  onChange={(e) => setExamForm({ ...examForm, startDate: e.target.value })}
                />
                <Input
                  type="date"
                  value={examForm.endDate}
                  onChange={(e) => setExamForm({ ...examForm, endDate: e.target.value })}
                />
                <select
                  className="h-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 text-sm"
                  value={examForm.subjectId}
                  onChange={(e) => setExamForm({ ...examForm, subjectId: e.target.value })}
                >
                  {subjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name}
                    </option>
                  ))}
                </select>
                <Button type="submit">Create Exam</Button>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-3">
            {exams.map((ex) => (
              <Card key={ex.id}>
                <CardContent className="p-5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold">{ex.name}</p>
                    <p className="text-xs text-slate-500">
                      {new Date(ex.startDate).toLocaleDateString()} –{" "}
                      {new Date(ex.endDate).toLocaleDateString()} ·{" "}
                      {ex.schedules?.length ?? 0} scheduled paper(s)
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={ex.isPublished ? "success" : "secondary"}>
                      {ex.isPublished ? "Published" : "Draft"}
                    </Badge>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => generateReportCards(ex.id)}
                    >
                      <Award className="h-3.5 w-3.5" />
                      Publish Report Cards
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === "timetable" && (
        <Card>
          <CardHeader>
            <CardTitle>Weekly Timetable ({slots.length} slots)</CardTitle>
          </CardHeader>
          <CardContent>
            {slots.length === 0 ? (
              <p className="text-sm text-slate-500">
                No timetable slots configured yet. Use `/api/v1/timetable` to add class periods.
              </p>
            ) : (
              <div className="space-y-2 text-sm">
                {slots.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 dark:border-slate-800"
                  >
                    <span>
                      Day {s.dayOfWeek} · {s.startTime}–{s.endTime} ·{" "}
                      <strong>{s.subject.name}</strong> ({s.section.classLevel.name} {s.section.name})
                    </span>
                    <span className="text-slate-500">{s.teacher.user.fullName}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
