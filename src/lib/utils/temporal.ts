type TemporalApi = typeof import("temporal-polyfill").Temporal;

export const JAKARTA_TIME_ZONE = "Asia/Jakarta";

let cachedTemporalPromise: Promise<TemporalApi> | null = null;

const timestampFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: JAKARTA_TIME_ZONE,
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

const longDateTimeFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: JAKARTA_TIME_ZONE,
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

const plainDateFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: JAKARTA_TIME_ZONE,
  day: "numeric",
  month: "short",
  year: "numeric",
});

function getTemporalApi(): Promise<TemporalApi> {
  const nativeTemporal = (globalThis as { Temporal?: TemporalApi }).Temporal;
  if (typeof nativeTemporal !== "undefined") {
    return Promise.resolve(nativeTemporal);
  }

  if (!cachedTemporalPromise) {
    cachedTemporalPromise = import("temporal-polyfill").then(
      (mod) => mod.Temporal,
    );
  }

  return cachedTemporalPromise;
}

/**
 * Normalisasi ringan string timestamp PostgreSQL (mis. "2026-12-26 05:30:00+00")
 * menjadi format ISO 8601 ketat yang diterima Temporal.Instant.from().
 */
function normalizeIsoInstant(raw: string): string {
  const trimmed = raw.trim();
  const withT = trimmed.replace(/^(\d{4}-\d{2}-\d{2})\s+/, "$1T");
  return withT.replace(/([+-]\d{2})$/, "$1:00");
}

/**
 * Memformat timestamp fisik (timestamptz / ISO string) ke zona waktu IANA Asia/Jakarta.
 * Contoh output: "26 Des 2026, 13.05 WIB"
 */
export async function formatJakartaTimestamp(
  isoString: string | null | undefined,
): Promise<string> {
  if (!isoString || !isoString.trim()) {
    return "-";
  }

  try {
    const Temporal = await getTemporalApi();
    const instant = Temporal.Instant.from(normalizeIsoInstant(isoString));
    const zoned = instant.toZonedDateTimeISO(JAKARTA_TIME_ZONE);
    return `${timestampFormatter.format(zoned.epochMilliseconds)} WIB`;
  } catch {
    return "-";
  }
}

/**
 * Memformat waktu saat ini di zona waktu IANA Asia/Jakarta (untuk kop cetak PDF).
 * Contoh output: "26 Desember 2026, 13.05 WIB"
 */
export async function formatJakartaDateNow(): Promise<string> {
  const Temporal = await getTemporalApi();
  const zoned = Temporal.Now.zonedDateTimeISO(JAKARTA_TIME_ZONE);
  return `${longDateTimeFormatter.format(zoned.epochMilliseconds)} WIB`;
}

/**
 * Memformat tanggal kalender tanpa zona waktu (YYYY-MM-DD) memakai Temporal.PlainDate
 * agar tidak pernah bergeser 1 hari antar zona waktu browser.
 * Contoh output: "26 Des 2026"
 */
export async function formatPlainDateId(
  dateString: string | null | undefined,
): Promise<string> {
  if (!dateString || !dateString.trim()) {
    return "-";
  }

  try {
    const Temporal = await getTemporalApi();
    const plainDate = Temporal.PlainDate.from(dateString.trim());
    const zoned = plainDate.toZonedDateTime({
      timeZone: JAKARTA_TIME_ZONE,
    });
    return plainDateFormatter.format(zoned.epochMilliseconds);
  } catch {
    return "-";
  }
}
