export type ThemePreference = "system" | "light" | "dark";
export type EffectiveTheme = "light" | "dark";

export const THEME_STORAGE_KEY = "color-scheme";
export const THEME_CHANGE_EVENT = "ubsi:theme-change";

export interface ThemeChangeEventDetail {
  preference: ThemePreference;
}

export function parseStoredTheme(raw: string | null): ThemePreference {
  if (raw === "light" || raw === "dark") {
    return raw;
  }
  return "system";
}

export function toColorSchemeMetaContent(
  pref: ThemePreference,
): "light" | "dark" | "light dark" {
  return pref === "system" ? "light dark" : pref;
}

export function readStoredTheme(): ThemePreference {
  if (typeof window === "undefined") {
    return "system";
  }

  try {
    return parseStoredTheme(window.localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return "system";
  }
}

export function syncThemeMeta(pref: ThemePreference): void {
  if (typeof document === "undefined") {
    return;
  }

  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="color-scheme"]',
  );
  if (meta) {
    meta.setAttribute("content", toColorSchemeMetaContent(pref));
  }
}

export function applyThemePreference(
  pref: ThemePreference,
  options: { persist?: boolean } = {},
): void {
  const { persist = true } = options;

  // Terapkan tema ke dokumen terlebih dahulu agar tetap bekerja walau storage diblokir
  syncThemeMeta(pref);

  if (persist && typeof window !== "undefined") {
    try {
      if (pref === "system") {
        window.localStorage.removeItem(THEME_STORAGE_KEY);
      } else {
        window.localStorage.setItem(THEME_STORAGE_KEY, pref);
      }
    } catch {
      // Abaikan jika localStorage tidak tersedia atau diblokir oleh kebijakan privasi browser
    }
  }

  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent<ThemeChangeEventDetail>(THEME_CHANGE_EVENT, {
        detail: { preference: pref },
      }),
    );
  }
}

export function getEffectiveTheme(
  pref: ThemePreference,
  systemIsDark: boolean,
): EffectiveTheme {
  if (pref === "light" || pref === "dark") {
    return pref;
  }
  return systemIsDark ? "dark" : "light";
}
