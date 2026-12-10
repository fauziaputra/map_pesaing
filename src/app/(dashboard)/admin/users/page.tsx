import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin — Manajemen Pengguna",
};

export default function AdminUsersPage() {
  return (
    <main className="flex flex-1 flex-col p-8">
      <h1 id="main-heading" tabIndex={-1} className="text-2xl font-semibold">
        Manajemen Pengguna Internal
      </h1>
    </main>
  );
}
