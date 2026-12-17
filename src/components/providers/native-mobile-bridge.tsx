"use client";

import React, { useEffect, useState } from "react";
import { WifiOff, RefreshCw } from "lucide-react";
import { useAppPreferences } from "@/components/providers/app-preferences-provider";

export function NativeMobileBridge() {
  const { resolvedTheme } = useAppPreferences();
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const updateOnline = () => setOffline(!navigator.onLine);
    updateOnline();
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);

    let cleanupNative = () => {};

    (async () => {
      try {
        const { Capacitor } = await import("@capacitor/core");
        if (!Capacitor.isNativePlatform()) return;

        const [{ App }, { Network }] = await Promise.all([
          import("@capacitor/app"),
          import("@capacitor/network"),
        ]);

        const netStatus = await Network.getStatus();
        setOffline(!netStatus.connected);

        const netHandle = await Network.addListener(
          "networkStatusChange",
          (status) => setOffline(!status.connected)
        );

        const backHandle = await App.addListener("backButton", ({ canGoBack }) => {
          if (canGoBack) {
            window.history.back();
          } else {
            App.exitApp();
          }
        });

        cleanupNative = () => {
          netHandle.remove();
          backHandle.remove();
        };
      } catch {
        // Non-native web environment
      }
    })();

    return () => {
      window.removeEventListener("online", updateOnline);
      window.removeEventListener("offline", updateOnline);
      cleanupNative();
    };
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const { Capacitor } = await import("@capacitor/core");
        if (!Capacitor.isNativePlatform()) return;
        const { StatusBar, Style } = await import("@capacitor/status-bar");
        await StatusBar.setStyle({
          style: resolvedTheme === "dark" ? Style.Dark : Style.Light,
        });
        await StatusBar.setBackgroundColor({
          color: resolvedTheme === "dark" ? "#060B16" : "#1769E8",
        });
      } catch {}
    })();
  }, [resolvedTheme]);

  if (!offline) return null;

  return (
    <div className="fixed top-0 inset-x-0 z-50 bg-red-600 text-white px-4 py-2 text-xs font-semibold flex items-center justify-between shadow-lg">
      <span className="flex items-center gap-2">
        <WifiOff className="h-4 w-4" />
        No internet connection. Some features require network access.
      </span>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/20 hover:bg-white/30 cursor-pointer"
      >
        <RefreshCw className="h-3 w-3" />
        Retry
      </button>
    </div>
  );
}
