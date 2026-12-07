import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-2xl font-semibold">Halaman Tidak Ditemukan</h1>
      <p className="text-sm opacity-75">
        Halaman yang Anda cari tidak tersedia atau telah dipindahkan.
      </p>
      <Link href="/" className="underline underline-offset-4">
        Kembali ke Peta Kompetitor
      </Link>
    </main>
  );
}
