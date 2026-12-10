import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: PageProps<"/kampus/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: `Analitik ${slug}`,
  };
}

export default async function CampusDetailPage({
  params,
}: PageProps<"/kampus/[slug]">) {
  const { slug } = await params;

  return (
    <main className="flex flex-1 flex-col p-8">
      <h1 id="main-heading" tabIndex={-1} className="text-2xl font-semibold">
        Detail Analitik Kampus: {slug}
      </h1>
    </main>
  );
}
