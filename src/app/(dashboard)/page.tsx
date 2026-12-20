import type { Metadata } from "next";
import { preconnect } from "react-dom";
import { AlertTriangle } from "lucide-react";
import { SoloRayaMapLoader } from "@/components/map/solo-raya-map-loader";
import { getMapCampuses } from "@/lib/dal/campuses";

export const metadata: Metadata = {
  title: "Peta Interaktif Solo Raya",
};

export default async function MapHomePage() {
  preconnect("https://a.basemaps.cartocdn.com");
  preconnect("https://b.basemaps.cartocdn.com");

  const result = await getMapCampuses();

  if (!result.ok) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center p-6 sm:p-8">
        <h1 id="main-heading" tabIndex={-1} className="visually-hidden">
          Peta Interaktif Kompetitor UBSI Surakarta Wilayah Solo Raya
        </h1>
        <div
          role="alert"
          className="surface-card flex max-w-lg flex-col items-center gap-3 rounded-xl border border-[var(--color-danger)] bg-[var(--color-danger-tint)] p-6 text-center text-[var(--color-text)]"
        >
          <AlertTriangle
            className="h-8 w-8 shrink-0 text-[var(--color-danger)]"
            aria-hidden="true"
          />
          <h2 className="text-lg font-semibold text-[var(--color-text)]">
            Data peta belum dapat dimuat
          </h2>
          <p className="text-sm text-[var(--color-text)]">
            {result.errorMessage}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="map-widget-container relative h-[calc(100dvh-3.5rem)] w-full overflow-hidden">
      <h1 id="main-heading" tabIndex={-1} className="visually-hidden">
        Peta Interaktif Kompetitor UBSI Surakarta Wilayah Solo Raya
      </h1>
      <h2 className="visually-hidden">Sebaran Kampus Solo Raya</h2>
      <SoloRayaMapLoader campuses={result.campuses} />
    </main>
  );
}
