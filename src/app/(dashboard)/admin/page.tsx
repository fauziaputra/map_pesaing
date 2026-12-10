import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin — Data Kampus & Analitik",
};

export default function AdminDashboardPage() {
  return (
    <main className="flex flex-1 flex-col p-8">
      <h1 id="main-heading" tabIndex={-1} className="text-2xl font-semibold">
        Panel Admin Markom Analytic
      </h1>
    </main>
  );
}
