"use client";

import { useEffect, useRef } from "react";

export interface SessionTimeoutGuardProps {
  sessionStartedAtMs: number;
  idleTimeoutMs: number;
  maxSessionAgeMs: number;
}

export const SESSION_ACTIVITY_STORAGE_KEY = "mp_session_activity_v1";
export const SESSION_LOGOUT_BROADCAST_KEY = "mp_session_logout_v1";

const ACTIVITY_WRITE_THROTTLE_MS = 15_000; // Throttle tulis localStorage tiap 15 dtk
const KEEP_ALIVE_INTERVAL_MS = 5 * 60 * 1000; // Ping server maksimal tiap 5 mnt HANYA saat aktif
const CHECK_INTERVAL_MS = 30_000; // Cek wall-clock tiap 30 dtk

interface StoredActivityRecord {
  sessionStartedAtMs: number;
  lastActivityMs: number;
}

function readStoredActivity(expectedStartedAtMs: number): number | null {
  try {
    const raw = localStorage.getItem(SESSION_ACTIVITY_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<StoredActivityRecord>;
    if (
      typeof parsed.sessionStartedAtMs === "number" &&
      typeof parsed.lastActivityMs === "number" &&
      Number.isFinite(parsed.lastActivityMs) &&
      parsed.sessionStartedAtMs === expectedStartedAtMs &&
      parsed.lastActivityMs >= expectedStartedAtMs
    ) {
      return parsed.lastActivityMs;
    }
    return null;
  } catch {
    return null;
  }
}

function writeStoredActivity(
  sessionStartedAtMs: number,
  lastActivityMs: number,
): void {
  try {
    const payload: StoredActivityRecord = {
      sessionStartedAtMs,
      lastActivityMs,
    };
    localStorage.setItem(SESSION_ACTIVITY_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Abaikan jika localStorage diblokir atau penuh
  }
}

export function broadcastLogoutToOtherTabs(): void {
  try {
    localStorage.setItem(SESSION_LOGOUT_BROADCAST_KEY, String(Date.now()));
  } catch {
    // Abaikan jika localStorage diblokir
  }
}

export function SessionTimeoutGuard({
  sessionStartedAtMs,
  idleTimeoutMs,
  maxSessionAgeMs,
}: SessionTimeoutGuardProps) {
  const isLoggingOutRef = useRef(false);
  const lastActivityRef = useRef<number>(0);
  const lastStorageWriteRef = useRef<number>(0);
  const lastKeepAliveRef = useRef<number>(0);
  const keepAliveInFlightRef = useRef(false);

  useEffect(() => {
    const initialNow = Date.now();
    const storedLastActivity = readStoredActivity(sessionStartedAtMs);
    const resolvedLastActivity =
      storedLastActivity !== null
        ? storedLastActivity
        : Math.max(initialNow, sessionStartedAtMs);

    lastActivityRef.current = resolvedLastActivity;
    lastStorageWriteRef.current = initialNow;
    lastKeepAliveRef.current = initialNow;

    if (storedLastActivity === null) {
      writeStoredActivity(sessionStartedAtMs, resolvedLastActivity);
    }

    const activityWriteThrottleMs = Math.min(
      ACTIVITY_WRITE_THROTTLE_MS,
      Math.max(1_000, Math.floor(idleTimeoutMs / 4)),
    );
    const keepAliveIntervalMs = Math.min(
      KEEP_ALIVE_INTERVAL_MS,
      Math.max(2_000, Math.floor(idleTimeoutMs / 3)),
    );
    const checkIntervalMs = Math.min(
      CHECK_INTERVAL_MS,
      Math.max(1_000, Math.floor(idleTimeoutMs / 4)),
    );

    const triggerAutoLogout = async (reason: "idle" | "max_age") => {
      if (isLoggingOutRef.current) {
        return;
      }
      isLoggingOutRef.current = true;

      try {
        await fetch("/api/auth/logout", {
          method: "POST",
          credentials: "same-origin",
        });
      } catch {
        // Tetap arahkan ke /login agar sesi lokal dibersihkan
      } finally {
        // Siarkan setelah logout server selesai agar tab lain tidak memantul balik dari /login
        broadcastLogoutToOtherTabs();
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign(`/login?reason=${reason}`);
      }
    };

    const checkExpiration = (): boolean => {
      if (isLoggingOutRef.current) {
        return true;
      }

      const now = Date.now();
      if (now - sessionStartedAtMs >= maxSessionAgeMs) {
        void triggerAutoLogout("max_age");
        return true;
      }

      if (now - lastActivityRef.current >= idleTimeoutMs) {
        void triggerAutoLogout("idle");
        return true;
      }

      return false;
    };

    const sendKeepAlive = () => {
      if (keepAliveInFlightRef.current || isLoggingOutRef.current) {
        return;
      }
      keepAliveInFlightRef.current = true;

      fetch("/api/auth/keep-alive", {
        method: "POST",
        credentials: "same-origin",
      })
        .then((res) => {
          if (res.status === 401 && !isLoggingOutRef.current) {
            isLoggingOutRef.current = true;
            broadcastLogoutToOtherTabs();
            // eslint-disable-next-line @next/next/no-location-assign-relative-destination
            window.location.assign("/login?reason=idle");
            return;
          }
          if (res.ok) {
            lastKeepAliveRef.current = Date.now();
          }
        })
        .catch(() => {
          // Kegagalan jaringan sementara diabaikan; akan dicoba lagi pada interaksi berikutnya
        })
        .finally(() => {
          keepAliveInFlightRef.current = false;
        });
    };

    const handleUserActivity = () => {
      // Cek kedaluwarsa terlebih dahulu agar klik pertama setelah > 60 menit diam tidak me-reset timer
      if (checkExpiration()) {
        return;
      }

      const now = Date.now();
      lastActivityRef.current = now;

      if (now - lastStorageWriteRef.current >= activityWriteThrottleMs) {
        lastStorageWriteRef.current = now;
        writeStoredActivity(sessionStartedAtMs, now);
      }

      if (now - lastKeepAliveRef.current >= keepAliveIntervalMs) {
        sendKeepAlive();
      }
    };

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === SESSION_LOGOUT_BROADCAST_KEY && event.newValue) {
        if (isLoggingOutRef.current) {
          return;
        }
        isLoggingOutRef.current = true;
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign("/login");
        return;
      }

      if (event.key === SESSION_ACTIVITY_STORAGE_KEY && event.newValue) {
        try {
          const parsed = JSON.parse(
            event.newValue,
          ) as Partial<StoredActivityRecord>;
          if (
            typeof parsed.sessionStartedAtMs === "number" &&
            typeof parsed.lastActivityMs === "number" &&
            Number.isFinite(parsed.lastActivityMs) &&
            parsed.sessionStartedAtMs === sessionStartedAtMs &&
            parsed.lastActivityMs > lastActivityRef.current
          ) {
            lastActivityRef.current = parsed.lastActivityMs;
          }
        } catch {
          // Abaikan payload storage yang tidak valid
        }
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        checkExpiration();
      }
    };

    const handleWindowFocus = () => {
      checkExpiration();
    };

    const activityEvents: Array<keyof WindowEventMap> = [
      "pointerdown",
      "keydown",
      "wheel",
      "touchstart",
      "scroll",
    ];

    activityEvents.forEach((eventName) => {
      window.addEventListener(eventName, handleUserActivity, { passive: true });
    });
    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("focus", handleWindowFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const intervalId = window.setInterval(checkExpiration, checkIntervalMs);

    return () => {
      activityEvents.forEach((eventName) => {
        window.removeEventListener(eventName, handleUserActivity);
      });
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("focus", handleWindowFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.clearInterval(intervalId);
    };
  }, [sessionStartedAtMs, idleTimeoutMs, maxSessionAgeMs]);

  return null;
}
