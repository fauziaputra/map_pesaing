import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Peta Interaktif Solo Raya",
};

export default function MapHomePage() {
  return (
    <main className="flex flex-1 flex-col p-8">
      <h1 id="main-heading" tabIndex={-1} className="text-2xl font-semibold">
        Peta Kompetitor UBSI Surakarta
      </h1>
    </main>
  );
}
