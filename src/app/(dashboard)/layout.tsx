import { Suspense } from "react";
import { AppHeader } from "@/components/ui/app-header";
import { DashboardNoticeBanner } from "@/components/ui/dashboard-notice-banner";
import { SessionTimeoutGuard } from "@/components/ui/session-timeout-guard";
import { requireSession } from "@/lib/dal/auth";
import { getSessionTimeoutConfig } from "@/lib/security/session-timeout";

export default async function DashboardLayout({ children }: LayoutProps<"/">) {
  const { profile, sessionMeta } = await requireSession();
  const { idleTimeoutSec, maxSessionAgeSec } = getSessionTimeoutConfig();

  return (
    <div className="flex min-h-dvh flex-1 flex-col">
      <SessionTimeoutGuard
        sessionStartedAtMs={sessionMeta.startedAt * 1000}
        idleTimeoutMs={idleTimeoutSec * 1000}
        maxSessionAgeMs={maxSessionAgeSec * 1000}
      />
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

