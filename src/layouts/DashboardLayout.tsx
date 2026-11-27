// src/layouts/DashboardLayout.tsx
//
// The single layout for every signed-in role (Admin, Center, Agent,
// Sub-Agent). It picks the sidebar menu from config/navigation.ts based on
// the logged-in user's role. Use it as a route element (renders <Outlet />)
// or pass children directly.
import type { ReactNode } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { TopBar } from "@/components/layout/TopBar";
import { AppFooter } from "@/components/AppFooter";
import { useAuth } from "@/contexts/AuthContext";
import { ROLE_NAV } from "@/config/navigation";

export default function DashboardLayout({ children }: { children?: ReactNode }) {
  const { user } = useAuth();
  const nav = user ? ROLE_NAV[user.role] : undefined;

  if (!user) return <Navigate to="/login" replace />;
  if (!nav) return <Navigate to="/unauthorized" replace />;

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-muted/30">
        <AppSidebar nav={nav} />
        <SidebarInset className="flex min-h-screen min-w-0 flex-1 flex-col">
          <TopBar profilePath={nav.profilePath} />
          <main className="min-w-0 flex-1 overflow-x-hidden p-4 sm:p-6">
            {children ?? <Outlet />}
          </main>
          <AppFooter />
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
