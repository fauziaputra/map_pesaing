import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Perbandingan Head-to-Head",
};

export default function ComparePage() {
  return (
    <main className="flex flex-1 flex-col p-8">
      <h1 id="main-heading" tabIndex={-1} className="text-2xl font-semibold">
        Perbandingan Kampus Head-to-Head
      </h1>
    </main>
  );
}
