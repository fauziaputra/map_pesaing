import { requireAdmin } from "@/lib/dal/auth";

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  await requireAdmin();

  return <div className="flex flex-1 flex-col">{children}</div>;
}
