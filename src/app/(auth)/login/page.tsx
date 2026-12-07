import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Masuk",
};

export default function LoginPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center p-8">
      <h1 className="text-2xl font-semibold">Masuk ke Dashboard</h1>
    </main>
  );
}
