"use client";

import React, { useEffect, useState } from "react";
import { Calendar as CalendarIcon, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface CalItem {
  id: string;
  title: string;
  category: string;
  date: string;
  color: string;
}

export function UnifiedCalendarClient() {
  const [items, setItems] = useState<CalItem[]>([]);
  const [view, setView] = useState<"month" | "week" | "day">("month");
  const [filter, setFilter] = useState<string>("ALL");

  useEffect(() => {
    fetch("/api/v1/calendar")
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => setItems(d.items ?? []));
  }, []);

  const filtered = items.filter((i) => filter === "ALL" || i.category === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <CalendarIcon className="h-6 w-6 text-[#1769E8]" />
            Unified School Calendar
          </h2>
          <p className="text-sm text-slate-500">
            Examinations, assignments, school events, PTM appointments, and fee deadlines.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["month", "week", "day"] as const).map((v) => (
            <Button
              key={v}
              size="sm"
              variant={view === v ? "default" : "outline"}
              onClick={() => setView(v)}
              className="capitalize"
            >
              {v}
            </Button>
          ))}
          <Button size="sm" variant="outline" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Print
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {["ALL", "EXAM", "ASSIGNMENT", "EVENT", "PTM", "FEE_DEADLINE"].map((cat) => (
          <Button
            key={cat}
            size="sm"
            variant={filter === cat ? "default" : "secondary"}
            onClick={() => setFilter(cat)}
          >
            {cat.replace("_", " ")}
          </Button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Upcoming Schedule ({filtered.length} items · {view.toUpperCase()} view)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {filtered.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              No scheduled items in this filter.
            </p>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="h-3 w-3 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <div>
                    <p className="font-semibold text-sm">{item.title}</p>
                    <p className="text-xs text-slate-500">
                      {new Date(item.date).toLocaleString()}
                    </p>
                  </div>
                </div>
                <Badge variant="outline">{item.category.replace("_", " ")}</Badge>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
