"use client";

import React, { useState } from "react";
import { FlaskConical, Plus, Send, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Experiment {
  id: string;
  slug: string;
  title: string;
  subject: string;
  classLevel: string;
  simulationType: string;
}

export function VirtualLabsStudio({ experiments }: { experiments: Experiment[] }) {
  const [selected, setSelected] = useState<Experiment | null>(experiments[0] ?? null);
  const [voltage, setVoltage] = useState(6);
  const [resistance, setResistance] = useState(10);
  const [naohDrops, setNaohDrops] = useState(10);
  const [lightLevel, setLightLevel] = useState(60);
  const [observations, setObservations] = useState<Record<string, string | number>[]>([]);
  const [reportText, setReportText] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  const currentAmps = Number((voltage / resistance).toFixed(2));
  const phValue = Number(Math.min(13.5, 1.5 + naohDrops * 0.45).toFixed(1));
  const o2Bubbles = Math.round((lightLevel * 0.45) / 1);

  const recordObservation = () => {
    if (!selected) return;
    if (selected.simulationType === "OHMS_LAW") {
      setObservations((prev) => [
        ...prev,
        { Voltage_V: voltage, Resistance_Ohm: resistance, Current_A: currentAmps },
      ]);
    } else if (selected.simulationType === "TITRATION") {
      setObservations((prev) => [
        ...prev,
        { NaOH_ml: naohDrops, pH: phValue, Indicator: phValue >= 8.2 ? "Pink" : "Colorless" },
      ]);
    } else {
      setObservations((prev) => [
        ...prev,
        { Light_Pct: lightLevel, O2_Bubbles_Per_Min: o2Bubbles },
      ]);
    }
  };

  const submitReport = async () => {
    if (!selected || observations.length === 0) return;
    const res = await fetch("/api/v1/labs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        experimentId: selected.id,
        observations,
        reportText:
          reportText ||
          `Completed ${selected.title} with ${observations.length} recorded observations.`,
      }),
    });
    if (res.ok) {
      setMsg("Lab observation report submitted to teacher for grading!");
      setObservations([]);
      setReportText("");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <FlaskConical className="h-6 w-6 text-blue-600" />
          AI Virtual Science Laboratories
        </h2>
        <p className="text-sm text-slate-500">
          Interactive NCERT-aligned Physics, Chemistry, and Biology simulations with live parameter controls.
        </p>
      </div>

      {msg && (
        <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 text-sm flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          {msg}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {experiments.map((exp) => (
          <Button
            key={exp.id}
            variant={selected?.id === exp.id ? "default" : "outline"}
            onClick={() => {
              setSelected(exp);
              setObservations([]);
            }}
          >
            {exp.subject}: {exp.title}
          </Button>
        ))}
      </div>

      {selected && (
        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{selected.title}</CardTitle>
                <Badge>{selected.subject}</Badge>
              </div>
              <CardDescription>{selected.classLevel} Interactive Simulation</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {selected.simulationType === "OHMS_LAW" && (
                <div className="space-y-4">
                  <div className="p-5 rounded-xl bg-slate-900 text-white font-mono text-sm space-y-2">
                    <div className="flex justify-between">
                      <span>Battery Voltage (V):</span>
                      <span className="text-amber-400">{voltage} V</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Resistor (R):</span>
                      <span className="text-sky-400">{resistance} Ω</span>
                    </div>
                    <div className="flex justify-between text-lg border-t border-slate-700 pt-2">
                      <span>Ammeter Reading (I = V/R):</span>
                      <span className="text-emerald-400 font-bold">{currentAmps} A</span>
                    </div>
                  </div>
                  <label className="block text-sm">
                    Voltage: {voltage}V
                    <input
                      type="range"
                      min={2}
                      max={12}
                      value={voltage}
                      onChange={(e) => setVoltage(Number(e.target.value))}
                      className="w-full"
                    />
                  </label>
                  <label className="block text-sm">
                    Resistance: {resistance}Ω
                    <input
                      type="range"
                      min={2}
                      max={30}
                      value={resistance}
                      onChange={(e) => setResistance(Number(e.target.value))}
                      className="w-full"
                    />
                  </label>
                </div>
              )}

              {selected.simulationType === "TITRATION" && (
                <div className="space-y-4">
                  <div
                    className="p-6 rounded-xl border text-center transition-colors"
                    style={{
                      backgroundColor: phValue >= 8.2 ? "#fce7f3" : "#f8fafc",
                      color: "#0f172a",
                    }}
                  >
                    <p className="text-sm font-medium">Phenolphthalein Flask</p>
                    <p className="text-3xl font-bold mt-1">pH {phValue}</p>
                    <p className="text-xs mt-1">
                      Color: {phValue >= 8.2 ? "Pink (Basic)" : "Colorless (Acidic/Neutral)"}
                    </p>
                  </div>
                  <label className="block text-sm">
                    NaOH Base Added: {naohDrops} ml
                    <input
                      type="range"
                      min={0}
                      max={25}
                      value={naohDrops}
                      onChange={(e) => setNaohDrops(Number(e.target.value))}
                      className="w-full"
                    />
                  </label>
                </div>
              )}

              {selected.simulationType === "PHOTOSYNTHESIS" && (
                <div className="space-y-4">
                  <div className="p-5 rounded-xl bg-emerald-950 text-emerald-100 text-center">
                    <p className="text-sm">Hydrilla Oxygen Evolution</p>
                    <p className="text-3xl font-bold mt-1">{o2Bubbles} bubbles/min</p>
                  </div>
                  <label className="block text-sm">
                    Light Intensity: {lightLevel}%
                    <input
                      type="range"
                      min={10}
                      max={100}
                      value={lightLevel}
                      onChange={(e) => setLightLevel(Number(e.target.value))}
                      className="w-full"
                    />
                  </label>
                </div>
              )}

              <Button onClick={recordObservation} className="w-full">
                <Plus className="h-4 w-4" />
                Record Observation
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Observation Table & Lab Report</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {observations.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Adjust parameters and click &ldquo;Record Observation&rdquo; to populate your lab table.
                </p>
              ) : (
                <div className="space-y-2 text-xs font-mono">
                  {observations.map((obs, idx) => (
                    <div key={idx} className="p-2 rounded bg-slate-100 dark:bg-slate-800">
                      #{idx + 1}: {JSON.stringify(obs)}
                    </div>
                  ))}
                </div>
              )}
              <textarea
                className="w-full h-24 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-sm"
                placeholder="Write your conclusion / lab inference..."
                value={reportText}
                onChange={(e) => setReportText(e.target.value)}
              />
              <Button
                onClick={submitReport}
                disabled={observations.length === 0}
                className="w-full"
              >
                <Send className="h-4 w-4" />
                Submit Lab Report
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
