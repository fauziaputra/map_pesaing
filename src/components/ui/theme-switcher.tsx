"use client";

import { useId, useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import {
  applyThemePreference,
  readStoredTheme,
  syncThemeMeta,
  THEME_CHANGE_EVENT,
  THEME_STORAGE_KEY,
  type ThemePreference,
} from "@/lib/theme";

function subscribeThemePreference(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY || event.key === null) {
      syncThemeMeta(readStoredTheme());
      onStoreChange();
    }
  };

  const handleThemeChange = () => {
    onStoreChange();
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(THEME_CHANGE_EVENT, handleThemeChange);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(THEME_CHANGE_EVENT, handleThemeChange);
  };
}

function getThemePreferenceSnapshot(): ThemePreference {
  return readStoredTheme();
}

function getThemePreferenceServerSnapshot(): ThemePreference {
  return "system";
}

function subscribeSystemDark(onStoreChange: () => void): () => void {
  if (typeof window === "undefined" || !window.matchMedia) {
    return () => {};
  }

  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
  // Hanya memperbarui label UI "Saat ini Terang/Gelap"; DILARANG menghapus localStorage.
  const handleChange = () => {
    onStoreChange();
  };

  mediaQuery.addEventListener("change", handleChange);
  return () => {
    mediaQuery.removeEventListener("change", handleChange);
  };
}

function getSystemDarkSnapshot(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) {
    return false;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function getSystemDarkServerSnapshot(): boolean {
  return false;
}

export function ThemeSwitcher() {
  const baseId = useId();
  const groupName = `theme-preference-${baseId}`;

  const preference = useSyncExternalStore(
    subscribeThemePreference,
    getThemePreferenceSnapshot,
    getThemePreferenceServerSnapshot,
  );

  const systemIsDark = useSyncExternalStore(
    subscribeSystemDark,
    getSystemDarkSnapshot,
    getSystemDarkServerSnapshot,
  );

  const options: Array<{
    value: ThemePreference;
    label: string;
    icon: typeof Monitor;
  }> = [
    {
      value: "system",
      label: `Sistem (Saat ini ${systemIsDark ? "Gelap" : "Terang"})`,
      icon: Monitor,
    },
    {
      value: "light",
      label: "Terang",
      icon: Sun,
    },
    {
      value: "dark",
      label: "Gelap",
      icon: Moon,
    },
  ];

  return (
    <fieldset className="m-0 border-0 p-0">
      <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--color-muted)]">
        Tema Tampilan
      </legend>
      <div className="flex flex-col gap-1">
        {options.map(({ value, label, icon: Icon }) => {
          const inputId = `${baseId}-${value}`;
          const isChecked = preference === value;

          return (
            <div
              key={value}
              className="flex items-center gap-2.5 rounded-md px-2 py-1.5 transition-colors hover:bg-[var(--color-surface-subtle)]"
              style={
                isChecked
                  ? { backgroundColor: "var(--color-brand-tint)" }
                  : undefined
              }
            >
              <input
                id={inputId}
                type="radio"
                name={groupName}
                value={value}
                checked={isChecked}
                onChange={() => applyThemePreference(value)}
                className="h-4 w-4 shrink-0 cursor-pointer"
              />
              <label
                htmlFor={inputId}
                className="flex flex-1 cursor-pointer items-center gap-2 text-sm font-medium text-[var(--color-text)]"
              >
                <Icon
                  className="h-4 w-4 shrink-0 text-[var(--color-muted)]"
                  aria-hidden="true"
                />
                <span>{label}</span>
              </label>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
