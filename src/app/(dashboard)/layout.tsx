import { Suspense } from "react";
import { AppHeader } from "@/components/ui/app-header";
import { DashboardNoticeBanner } from "@/components/ui/dashboard-notice-banner";
import { requireSession } from "@/lib/dal/auth";

export default async function DashboardLayout({ children }: LayoutProps<"/">) {
  const { profile } = await requireSession();

  return (
    <div className="flex min-h-dvh flex-1 flex-col">
      <AppHeader
        profile={{
          full_name: profile.full_name,
          email: profile.email,
          role: profile.role,
        }}
      />
      <Suspense fallback={null}>
        <DashboardNoticeBanner />
      </Suspense>
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  );
}

