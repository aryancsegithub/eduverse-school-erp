"use client";

import React, { useRef, useState } from "react";
import { Baby, Volume2, Eraser, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const ITEMS = [
  { key: "A", label: "A — Apple", lang: "en-US" },
  { key: "B", label: "B — Ball", lang: "en-US" },
  { key: "1", label: "1 — One", lang: "en-US" },
  { key: "2", label: "2 — Two", lang: "en-US" },
  { key: "अ", label: "अ — अनार (Anaar)", lang: "hi-IN" },
  { key: "क", label: "क — कमल (Kamal)", lang: "hi-IN" },
];

export function KidsStudio() {
  const [selected, setSelected] = useState(ITEMS[0]!);
  const [drawing, setDrawing] = useState(false);
  const [stars, setStars] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const speak = (text: string, lang: string) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang;
      utter.rate = 0.85;
      window.speechSynthesis.speak(utter);
    }
  };

  const clearCanvas = () => {
    const c = canvasRef.current;
    c?.getContext("2d")?.clearRect(0, 0, c.width, c.height);
  };

  const completeActivity = async () => {
    setStars((s) => s + 1);
    await fetch("/api/v1/kids/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        activityType: "TRACING",
        itemKey: selected.key,
        score: 100,
      }),
    });
    speak("Great job!", "en-US");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Baby className="h-6 w-6 text-pink-500" />
            AI Kids Studio (Ages 3–8)
          </h2>
          <p className="text-sm text-slate-500">
            Child-safe English & Hindi alphabet/number tracing, phonics voice narration & offline-ready canvas.
          </p>
        </div>
        <Badge variant="success">★ {stars} Stars Earned Today</Badge>
      </div>

      <div className="flex flex-wrap gap-2">
        {ITEMS.map((item) => (
          <Button
            key={item.key}
            variant={selected.key === item.key ? "default" : "outline"}
            onClick={() => {
              setSelected(item);
              clearCanvas();
              speak(item.label, item.lang);
            }}
          >
            {item.label}
          </Button>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-3xl">{selected.key}</CardTitle>
            <CardDescription>{selected.label}</CardDescription>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => speak(selected.label, selected.lang)}
            >
              <Volume2 className="h-4 w-4" />
              Listen
            </Button>
            <Button variant="outline" onClick={clearCanvas}>
              <Eraser className="h-4 w-4" />
              Clear
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative rounded-xl border-2 border-dashed border-blue-300 bg-amber-50/40 overflow-hidden">
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none text-[160px] font-bold text-slate-200">
              {selected.key}
            </div>
            <canvas
              ref={canvasRef}
              width={600}
              height={280}
              onPointerDown={(e) => {
                const c = canvasRef.current;
                const ctx = c?.getContext("2d");
                if (!c || !ctx) return;
                const r = c.getBoundingClientRect();
                ctx.strokeStyle = "#ec4899";
                ctx.lineWidth = 10;
                ctx.lineCap = "round";
                ctx.beginPath();
                ctx.moveTo(e.clientX - r.left, e.clientY - r.top);
                setDrawing(true);
              }}
              onPointerMove={(e) => {
                if (!drawing) return;
                const c = canvasRef.current;
                const ctx = c?.getContext("2d");
                if (!c || !ctx) return;
                const r = c.getBoundingClientRect();
                ctx.lineTo(e.clientX - r.left, e.clientY - r.top);
                ctx.stroke();
              }}
              onPointerUp={() => setDrawing(false)}
              className="relative z-10 w-full h-[260px] touch-none cursor-pointer"
            />
          </div>
          <Button onClick={completeActivity} className="w-full">
            <CheckCircle2 className="h-4 w-4" />
            I Finished Tracing!
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
