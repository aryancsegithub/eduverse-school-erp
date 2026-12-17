"use client";

import React, { useEffect, useState } from "react";
import {
  User,
  Palette,
  Globe,
  Bell,
  Shield,
  Accessibility,
  CheckCircle2,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  useAppPreferences,
  ThemeMode,
  FontSizeMode,
  LocaleMode,
} from "@/components/providers/app-preferences-provider";

interface SessionItem {
  id: string;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
}

export function SettingsManager() {
  const {
    theme,
    fontSize,
    reducedMotion,
    locale,
    setTheme,
    setFontSize,
    setReducedMotion,
    setLocale,
  } = useAppPreferences();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [notifPrefs, setNotifPrefs] = useState({
    attendance: true,
    homework: true,
    exams: true,
    fees: true,
  });
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/v1/user/preferences")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data?.user) return;
        setFullName(data.user.fullName ?? "");
        setPhone(data.user.phone ?? "");
        const prefs = (data.user.preferences ?? {}) as Record<string, any>;
        if (prefs.notifications) {
          setNotifPrefs({ ...notifPrefs, ...prefs.notifications });
        }
      });

    fetch("/api/v1/user/sessions")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) {
          setSessions(data.sessions ?? []);
          setCurrentSessionId(data.currentSessionId ?? "");
        }
      });
  }, []);

  const saveProfileAndNotifications = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setError(null);
    const res = await fetch("/api/v1/user/preferences", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName,
        phone,
        preferences: { notifications: notifPrefs },
      }),
    });
    if (res.ok) {
      setMsg("Profile and notification preferences saved.");
    } else {
      setError("Failed to update preferences.");
    }
  };

  const updatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setError(null);
    const res = await fetch("/api/v1/user/preferences", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    if (res.ok) {
      setMsg("Password updated successfully.");
      setCurrentPassword("");
      setNewPassword("");
    } else {
      setError(data?.error?.message ?? "Password update failed.");
    }
  };

  const revokeSession = async (sessionId: string) => {
    const res = await fetch("/api/v1/user/sessions", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId }),
    });
    if (res.ok) {
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Personalized Settings</h2>
        <p className="text-sm text-slate-500">
          Manage your profile, theme, language, accessibility, notifications, and security sessions.
        </p>
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 text-sm flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          {msg}
        </div>
      )}
      {error && (
        <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 text-sm">
          {error}
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Profile */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <User className="h-4 w-4 text-[#1769E8]" />
              Profile Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={saveProfileAndNotifications} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold">Full Name</label>
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold">Phone</label>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 ..."
                />
              </div>
              <Button type="submit" size="sm">Save Profile</Button>
            </form>
          </CardContent>
        </Card>

        {/* Appearance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Palette className="h-4 w-4 text-[#8425EA]" />
              Appearance &amp; Theme
            </CardTitle>
            <CardDescription>Persists across sessions and devices</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              {(["light", "dark", "system"] as ThemeMode[]).map((t) => (
                <Button
                  key={t}
                  type="button"
                  variant={theme === t ? "default" : "outline"}
                  onClick={() => setTheme(t)}
                  className="capitalize"
                >
                  {t}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Language & Accessibility */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Accessibility className="h-4 w-4 text-[#00B52E]" />
              Language &amp; Accessibility
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-xs font-semibold mb-2 flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5" /> Language
              </p>
              <div className="grid grid-cols-2 gap-2">
                {([
                  { code: "en", label: "English" },
                  { code: "hi", label: "हिन्दी (Hindi)" },
                ] as { code: LocaleMode; label: string }[]).map((l) => (
                  <Button
                    key={l.code}
                    type="button"
                    variant={locale === l.code ? "default" : "outline"}
                    onClick={() => setLocale(l.code)}
                  >
                    {l.label}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold mb-2">Text Size</p>
              <div className="grid grid-cols-3 gap-2">
                {(["small", "normal", "large"] as FontSizeMode[]).map((sz) => (
                  <Button
                    key={sz}
                    type="button"
                    variant={fontSize === sz ? "default" : "outline"}
                    onClick={() => setFontSize(sz)}
                    className="capitalize"
                  >
                    {sz}
                  </Button>
                ))}
              </div>
            </div>

            <label className="flex items-center justify-between text-sm pt-1 cursor-pointer">
              <span>Reduced Motion</span>
              <input
                type="checkbox"
                checked={reducedMotion}
                onChange={(e) => setReducedMotion(e.target.checked)}
                className="h-4 w-4"
              />
            </label>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Bell className="h-4 w-4 text-[#FF7000]" />
              Notification Preferences
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {(["attendance", "homework", "exams", "fees"] as const).map((k) => (
              <label key={k} className="flex items-center justify-between cursor-pointer">
                <span className="capitalize">{k} Alerts</span>
                <input
                  type="checkbox"
                  checked={notifPrefs[k]}
                  onChange={(e) =>
                    setNotifPrefs((prev) => ({ ...prev, [k]: e.target.checked }))
                  }
                  className="h-4 w-4"
                />
              </label>
            ))}
            <Button size="sm" variant="outline" onClick={saveProfileAndNotifications}>
              Save Notification Settings
            </Button>
          </CardContent>
        </Card>

        {/* Security & Password */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Shield className="h-4 w-4 text-[#1769E8]" />
              Security &amp; Password
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={updatePassword} className="space-y-3">
              <Input
                type="password"
                placeholder="Current Password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
              <Input
                type="password"
                placeholder="New Password (min 8 chars)"
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <Button type="submit" size="sm">Update Password</Button>
            </form>
          </CardContent>
        </Card>

        {/* Active Sessions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Active Sessions ({sessions.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            {sessions.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 dark:border-slate-800"
              >
                <div className="min-w-0 pr-2">
                  <p className="font-semibold truncate">
                    {s.id === currentSessionId ? "Current Session" : "Active Device"}
                  </p>
                  <p className="text-slate-500 truncate">{s.userAgent ?? "Web Browser"}</p>
                </div>
                {s.id !== currentSessionId && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => revokeSession(s.id)}
                    aria-label="Revoke session"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-red-500" />
                  </Button>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
