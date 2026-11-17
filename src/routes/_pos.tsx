import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import { useEffect } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyState } from "@/components/pos/EmptyState";
import { Logo } from "@/components/pos/Logo";
import { Button } from "@/components/ui/button";
import { navForRole, ROLE_HOME, ROLE_LABEL } from "@/lib/nav";
import { usePos } from "@/store/pos-store";

export const Route = createFileRoute("/_pos")({
  component: PosLayout,
});

function PosLayout() {
  const { state, hydrated } = usePos();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (hydrated && !state.session) navigate({ to: "/" });
  }, [hydrated, state.session, navigate]);

  if (!hydrated || !state.session) {
    return (
      <div className="grid min-h-screen place-items-center">
        <div className="animate-pulse">
          <Logo />
        </div>
      </div>
    );
  }

  const allowed = navForRole(state.session.role).some((i) => pathname.startsWith(i.to));

  return (
    <AppShell>
      {allowed ? (
        <Outlet />
      ) : (
        <EmptyState
          icon={Lock}
          title="This area is for other staff"
          description={`You're signed in as ${ROLE_LABEL[state.session.role]}. Head back to your own workspace.`}
          action={
            <Button asChild variant="premium">
              <Link to={ROLE_HOME[state.session.role]}>Go to my dashboard</Link>
            </Button>
          }
        />
      )}
    </AppShell>
  );
}
