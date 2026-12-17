"use client";

import React, { useRef, useState } from "react";
import { Eraser, PenTool, Play, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function SmartClassroomBoard({
  sections,
  subjects,
}: {
  sections: { id: string; name: string; classLevel: { name: string } }[];
  subjects: { id: string; name: string }[];
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [color, setColor] = useState("#2563eb");
  const [title, setTitle] = useState("Live Interactive Class — Chapter Review");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [pollQ, setPollQ] = useState("");
  const [polls, setPolls] = useState<{ question: string; options: string[] }[]>([]);

  const startDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    setDrawing(true);
  };

  const moveDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const endDraw = () => setDrawing(false);

  const clearBoard = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
  };

  const startLiveSession = async () => {
    if (!sections[0] || !subjects[0]) return;
    const res = await fetch("/api/v1/smart-classroom", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sectionId: sections[0].id,
        subjectId: subjects[0].id,
        title,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setSessionId(data.session.id);
    }
  };

  const addPoll = async () => {
    if (!pollQ.trim()) return;
    const options = ["Understood", "Need another example", "Have a question"];
    if (sessionId) {
      await fetch("/api/v1/smart-classroom", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "POLL", sessionId, question: pollQ, options }),
      });
    }
    setPolls((prev) => [...prev, { question: pollQ, options }]);
    setPollQ("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">AI Smart Classroom</h2>
          <p className="text-sm text-slate-500">
            Interactive digital whiteboard, live class sessions, and real-time student polls.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {sessionId ? (
            <Badge variant="success">LIVE SESSION ACTIVE</Badge>
          ) : (
            <Button onClick={startLiveSession}>
              <Play className="h-4 w-4" />
              Start Live Session
            </Button>
          )}
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-wrap flex-row items-center justify-between gap-3">
          <Input
            className="max-w-md"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <div className="flex items-center gap-2">
            {["#2563eb", "#dc2626", "#059669", "#0f172a"].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className="h-7 w-7 rounded-full border-2 cursor-pointer"
                style={{
                  backgroundColor: c,
                  borderColor: color === c ? "#f59e0b" : "transparent",
                }}
                aria-label={`Select color ${c}`}
              />
            ))}
            <Button size="sm" variant="outline" onClick={clearBoard}>
              <Eraser className="h-4 w-4" />
              Clear
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white overflow-hidden">
            <canvas
              ref={canvasRef}
              width={900}
              height={400}
              onPointerDown={startDraw}
              onPointerMove={moveDraw}
              onPointerUp={endDraw}
              onPointerLeave={endDraw}
              className="w-full h-[360px] touch-none cursor-crosshair"
            />
          </div>
          <p className="text-xs text-slate-400 mt-2 flex items-center gap-1">
            <PenTool className="h-3.5 w-3.5" />
            Draw directly on the smart board using mouse, touch, or stylus.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Live Classroom Polls</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2">
            <Input
              placeholder="Ask a quick comprehension poll..."
              value={pollQ}
              onChange={(e) => setPollQ(e.target.value)}
            />
            <Button onClick={addPoll}>
              <Plus className="h-4 w-4" />
              Launch Poll
            </Button>
          </div>
          {polls.map((p, idx) => (
            <div key={idx} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 text-sm">
              <p className="font-semibold">{p.question}</p>
              <div className="flex flex-wrap gap-2 mt-2">
                {p.options.map((o) => (
                  <Badge key={o} variant="outline">{o}</Badge>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
