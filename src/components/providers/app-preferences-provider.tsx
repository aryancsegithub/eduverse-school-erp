"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type ThemeMode = "light" | "dark" | "system";
export type FontSizeMode = "small" | "normal" | "large";
export type LocaleMode = "en" | "hi";

interface AppPreferencesContextValue {
  theme: ThemeMode;
  resolvedTheme: "light" | "dark";
  fontSize: FontSizeMode;
  reducedMotion: boolean;
  locale: LocaleMode;
  setTheme: (theme: ThemeMode, persistRemote?: boolean) => void;
  setFontSize: (size: FontSizeMode, persistRemote?: boolean) => void;
  setReducedMotion: (val: boolean, persistRemote?: boolean) => void;
  setLocale: (loc: LocaleMode, persistRemote?: boolean) => void;
}

const AppPreferencesContext = createContext<AppPreferencesContextValue>({
  theme: "system",
  resolvedTheme: "light",
  fontSize: "normal",
  reducedMotion: false,
  locale: "en",
  setTheme: () => {},
  setFontSize: () => {},
  setReducedMotion: () => {},
  setLocale: () => {},
});

export function useAppPreferences() {
  return useContext(AppPreferencesContext);
}

function applyThemeToDom(theme: ThemeMode): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const resolved = theme === "system" ? (prefersDark ? "dark" : "light") : theme;
  document.documentElement.classList.toggle("dark", resolved === "dark");
  return resolved;
}

function applyFontSizeToDom(size: FontSizeMode) {
  if (typeof window === "undefined") return;
  document.documentElement.dataset.fontSize = size;
}

function applyReducedMotionToDom(val: boolean) {
  if (typeof window === "undefined") return;
  document.documentElement.classList.toggle("reduce-motion", val);
}

export function AppPreferencesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [theme, setThemeState] = useState<ThemeMode>("light");
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("light");
  const [fontSize, setFontSizeState] = useState<FontSizeMode>("normal");
  const [reducedMotion, setReducedMotionState] = useState(false);
  const [locale, setLocaleState] = useState<LocaleMode>("en");

  useEffect(() => {
    const savedTheme = (localStorage.getItem("eduverse_theme") as ThemeMode) || "light";
    const savedFont = (localStorage.getItem("eduverse_font_size") as FontSizeMode) || "normal";
    const savedMotion = localStorage.getItem("eduverse_reduced_motion") === "true";
    const savedLocale = (localStorage.getItem("eduverse_locale") as LocaleMode) || "en";

    setThemeState(savedTheme);
    setResolvedTheme(applyThemeToDom(savedTheme));
    setFontSizeState(savedFont);
    applyFontSizeToDom(savedFont);
    setReducedMotionState(savedMotion);
    applyReducedMotionToDom(savedMotion);
    setLocaleState(savedLocale);

    // Sync from authenticated user profile if logged in
    fetch("/api/v1/user/preferences")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data?.user) return;
        const prefs = (data.user.preferences ?? {}) as Record<string, unknown>;
        if (prefs.theme === "light" || prefs.theme === "dark" || prefs.theme === "system") {
          setThemeState(prefs.theme);
          localStorage.setItem("eduverse_theme", prefs.theme);
          setResolvedTheme(applyThemeToDom(prefs.theme));
        }
        if (prefs.fontSize === "small" || prefs.fontSize === "normal" || prefs.fontSize === "large") {
          setFontSizeState(prefs.fontSize);
          localStorage.setItem("eduverse_font_size", prefs.fontSize);
          applyFontSizeToDom(prefs.fontSize);
        }
        if (typeof prefs.reducedMotion === "boolean") {
          setReducedMotionState(prefs.reducedMotion);
          localStorage.setItem("eduverse_reduced_motion", String(prefs.reducedMotion));
          applyReducedMotionToDom(prefs.reducedMotion);
        }
        if (data.user.locale === "en" || data.user.locale === "hi") {
          setLocaleState(data.user.locale);
          localStorage.setItem("eduverse_locale", data.user.locale);
        }
      })
      .catch(() => {});
  }, []);

  const persistRemotePrefs = (payload: Record<string, unknown>) => {
    fetch("/api/v1/user/preferences", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).catch(() => {});
  };

  const setTheme = (next: ThemeMode, persistRemote = true) => {
    setThemeState(next);
    localStorage.setItem("eduverse_theme", next);
    setResolvedTheme(applyThemeToDom(next));
    if (persistRemote) persistRemotePrefs({ preferences: { theme: next } });
  };

  const setFontSize = (next: FontSizeMode, persistRemote = true) => {
    setFontSizeState(next);
    localStorage.setItem("eduverse_font_size", next);
    applyFontSizeToDom(next);
    if (persistRemote) persistRemotePrefs({ preferences: { fontSize: next } });
  };

  const setReducedMotion = (next: boolean, persistRemote = true) => {
    setReducedMotionState(next);
    localStorage.setItem("eduverse_reduced_motion", String(next));
    applyReducedMotionToDom(next);
    if (persistRemote) persistRemotePrefs({ preferences: { reducedMotion: next } });
  };

  const setLocale = (next: LocaleMode, persistRemote = true) => {
    setLocaleState(next);
    localStorage.setItem("eduverse_locale", next);
    if (persistRemote) persistRemotePrefs({ locale: next });
  };

  return (
    <AppPreferencesContext.Provider
      value={{
        theme,
        resolvedTheme,
        fontSize,
        reducedMotion,
        locale,
        setTheme,
        setFontSize,
        setReducedMotion,
        setLocale,
      }}
    >
      {children}
    </AppPreferencesContext.Provider>
  );
}
