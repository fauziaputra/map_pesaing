export default function DashboardLayout({ children }: LayoutProps<"/">) {
  // TODO(Fase 1): Verifikasi sesi di server via DAL, tambahkan single persistent header (<12% viewport),
  // skip link ke <h1 tabindex="-1">, dan theme popover.
  return <div className="flex flex-1 flex-col">{children}</div>;
}
