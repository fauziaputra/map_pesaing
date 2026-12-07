export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  // TODO(Fase 1): Verifikasi role === 'admin' di server via DAL (requireAdmin)
  // dan redirect viewer ke '/' dengan pemberitahuan non-intrusif.
  return <div className="flex flex-1 flex-col">{children}</div>;
}
