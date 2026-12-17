"use client";

import React, { useEffect, useState } from "react";
import { Send, CheckCircle2, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function StudentAcademics({ studentId }: { studentId: string }) {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [reportCards, setReportCards] = useState<any[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<string | null>(null);

  const load = async () => {
    const [aRes, rRes] = await Promise.all([
      fetch("/api/v1/assignments"),
      fetch("/api/v1/exams/report-cards"),
    ]);
    if (aRes.ok) setAssignments((await aRes.json()).assignments ?? []);
    if (rRes.ok) setReportCards((await rRes.json()).reportCards ?? []);
  };

  useEffect(() => {
    load();
  }, []);

  const submitHomework = async (assignmentId: string) => {
    const content = answers[assignmentId];
    if (!content?.trim()) return;
    const res = await fetch("/api/v1/assignments/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assignmentId, content }),
    });
    if (res.ok) {
      setMsg("Homework submitted successfully!");
      load();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">My Homework, Exams & Report Cards</h2>
        <p className="text-sm text-slate-500">
          Submit assignments online and view published examination report cards.
        </p>
      </div>

      {msg && (
        <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 text-sm flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          {msg}
        </div>
      )}

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Homework & Assignments</h3>
        {assignments.map((a) => {
          const mySub = a.submissions?.find((s: any) => s.studentId === studentId);
          return (
            <Card key={a.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{a.title}</CardTitle>
                  <Badge>{a.subject.name}</Badge>
                </div>
                <p className="text-xs text-slate-500">
                  Due: {new Date(a.dueDate).toLocaleDateString()} · Max Marks: {a.maxMarks}
                </p>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-slate-600 dark:text-slate-300">{a.description}</p>
                {mySub ? (
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 text-sm flex items-center justify-between">
                    <span>
                      <strong>Submitted:</strong> {mySub.content}
                    </span>
                    <Badge variant={mySub.marksObtained != null ? "success" : "secondary"}>
                      {mySub.marksObtained != null
                        ? `Marks: ${mySub.marksObtained}/${a.maxMarks}`
                        : "Pending Review"}
                    </Badge>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Input
                      placeholder="Write your answer or solution summary..."
                      value={answers[a.id] ?? ""}
                      onChange={(e) =>
                        setAnswers((prev) => ({ ...prev, [a.id]: e.target.value }))
                      }
                    />
                    <Button onClick={() => submitHomework(a.id)}>
                      <Send className="h-4 w-4" />
                      Submit
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="space-y-3">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Award className="h-5 w-5 text-blue-600" />
          Published Report Cards
        </h3>
        {reportCards.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-sm text-slate-500">
              No report cards published yet for the current term.
            </CardContent>
          </Card>
        ) : (
          reportCards.map((rc) => (
            <Card key={rc.id}>
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="font-semibold">{rc.examination.name}</p>
                  <p className="text-sm text-slate-500">
                    Total: {rc.totalMarks}/{rc.maxMarks} ({rc.percentage}%)
                  </p>
                </div>
                <Badge variant="success" className="text-base px-3 py-1">
                  Grade {rc.grade}
                </Badge>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
