import { NextResponse, type NextRequest } from "next/server";

interface SanitizedCspReport {
  disposition?: "enforce" | "report";
  documentUri?: string;
  violatedDirective?: string;
  blockedUri?: string;
  scriptSample?: string;
}

function sanitizeDisposition(raw: unknown): "enforce" | "report" | undefined {
  if (raw === "enforce" || raw === "report") return raw;
  return undefined;
}

function stripQueryAndFragment(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return `${parsed.origin}${parsed.pathname}`;
    }
    return parsed.protocol;
  } catch {
    const withoutFragment = trimmed.split("#")[0] ?? trimmed;
    const withoutQuery = withoutFragment.split("?")[0] ?? withoutFragment;
    return withoutQuery.slice(0, 200);
  }
}

function sanitizeString(raw: unknown, maxLength = 120): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  return trimmed ? trimmed.slice(0, maxLength) : undefined;
}

function extractReportEntries(payload: unknown): SanitizedCspReport[] {
  const entries: SanitizedCspReport[] = [];

  if (Array.isArray(payload)) {
    for (const item of payload) {
      if (!item || typeof item !== "object") continue;
      const record = item as Record<string, unknown>;
      const body =
        record.body && typeof record.body === "object"
          ? (record.body as Record<string, unknown>)
          : record;

      entries.push({
        disposition: sanitizeDisposition(body.disposition),
        documentUri: stripQueryAndFragment(
          body.documentURL ?? body["document-uri"] ?? record.url,
        ),
        violatedDirective: sanitizeString(
          body.effectiveDirective ??
            body.violatedDirective ??
            body["effective-directive"] ??
            body["violated-directive"],
        ),
        blockedUri: stripQueryAndFragment(
          body.blockedURL ?? body["blocked-uri"],
        ),
        scriptSample: sanitizeString(
          body.sample ?? body["script-sample"],
          80,
        ),
      });
    }
    return entries;
  }

  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    const body =
      record["csp-report"] && typeof record["csp-report"] === "object"
        ? (record["csp-report"] as Record<string, unknown>)
        : record;

    entries.push({
      disposition: sanitizeDisposition(body.disposition),
      documentUri: stripQueryAndFragment(
        body["document-uri"] ?? body.documentURL,
      ),
      violatedDirective: sanitizeString(
        body["violated-directive"] ??
          body["effective-directive"] ??
          body.effectiveDirective ??
          body.violatedDirective,
      ),
      blockedUri: stripQueryAndFragment(
        body["blocked-uri"] ?? body.blockedURL,
      ),
      scriptSample: sanitizeString(body["script-sample"] ?? body.sample, 80),
    });
  }

  return entries;
}

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    if (rawBody) {
      const parsed: unknown = JSON.parse(rawBody);
      const reports = extractReportEntries(parsed);

      for (const report of reports.slice(0, 10)) {
        if (
          report.documentUri ||
          report.violatedDirective ||
          report.blockedUri ||
          report.scriptSample
        ) {
          console.warn("[CSP Report]", JSON.stringify(report));
        }
      }
    }
  } catch {
    // Abaikan payload malformed agar endpoint laporan tidak pernah gagal dengan 500
  }

  return new NextResponse(null, {
    status: 204,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
