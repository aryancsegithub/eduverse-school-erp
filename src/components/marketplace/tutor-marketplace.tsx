"use client";

import React, { useEffect, useState } from "react";
import { Star, MapPin, CalendarCheck, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function TutorMarketplace({ isTutorView = false }: { isTutorView?: boolean }) {
  const [tutors, setTutors] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [city, setCity] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  const load = async () => {
    const res = await fetch(`/api/v1/marketplace?city=${encodeURIComponent(city)}`);
    if (res.ok) {
      const data = await res.json();
      setTutors(data.tutors ?? []);
      setBookings(data.bookings ?? []);
    }
  };

  useEffect(() => {
    load();
  }, [city]);

  const bookTutor = async (tutor: any) => {
    const res = await fetch("/api/v1/marketplace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tutorId: tutor.id,
        studentName: "Aarav Verma",
        subject: (tutor.subjects as string[])?.[0] ?? "Mathematics",
        scheduledAt: new Date(Date.now() + 2 * 86400000).toISOString(),
        durationMins: 60,
      }),
    });
    if (res.ok) {
      setMsg(`Booked 1-hour session with ${tutor.user.fullName}!`);
      load();
    }
  };

  const updateBooking = async (bookingId: string, status: string) => {
    const res = await fetch("/api/v1/marketplace", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId, status }),
    });
    if (res.ok) {
      setMsg(`Booking ${status.toLowerCase()}.`);
      load();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">
            {isTutorView ? "My Tutor Bookings" : "AI Home Tutor Marketplace"}
          </h2>
          <p className="text-sm text-slate-500">
            Verified home & online tutors integrated with your school ecosystem.
          </p>
        </div>
        {!isTutorView && (
          <Input
            className="max-w-xs"
            placeholder="Filter by city (e.g. Gurugram)..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
        )}
      </div>

      {msg && (
        <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 text-sm flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          {msg}
        </div>
      )}

      {!isTutorView && (
        <div className="grid md:grid-cols-2 gap-4">
          {tutors.map((t) => (
            <Card key={t.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{t.user.fullName}</CardTitle>
                  <Badge variant={t.isVerified ? "success" : "secondary"}>
                    {t.isVerified ? "Verified" : "Unverified"}
                  </Badge>
                </div>
                <CardDescription className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" /> {t.city}
                  </span>
                  <span className="flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 text-amber-500" /> {t.ratingAvg} ({t.reviewCount})
                  </span>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <p>{t.bio}</p>
                <div className="flex items-center justify-between pt-2">
                  <span className="font-bold text-base">₹{t.hourlyRate}/hr</span>
                  <Button size="sm" onClick={() => bookTutor(t)}>
                    <CalendarCheck className="h-4 w-4" />
                    Book Trial Session
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Scheduled Sessions ({bookings.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {bookings.length === 0 ? (
            <p className="text-slate-500">No tutor sessions booked yet.</p>
          ) : (
            bookings.map((b) => (
              <div
                key={b.id}
                className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg border border-slate-200 dark:border-slate-800"
              >
                <div>
                  <strong>{b.subject}</strong> · {b.studentName} with {b.tutor?.user?.fullName}
                  <div className="text-xs text-slate-500">
                    {new Date(b.scheduledAt).toLocaleString()} · ₹{b.amount}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={b.status === "CONFIRMED" ? "success" : "secondary"}>
                    {b.status}
                  </Badge>
                  {isTutorView && b.status === "PENDING" && (
                    <Button
                      size="sm"
                      onClick={() => updateBooking(b.id, "CONFIRMED")}
                    >
                      Confirm
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
