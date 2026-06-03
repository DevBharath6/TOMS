import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Sidebar, Header } from "@/components/layout";
import CommandPalette from "@/components/common/CommandPalette";
import { PAGE_META } from "@/app/router/protectedRouteConfig";
import { ROUTES } from "@/constants/routes";

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const meta =
    PAGE_META[pathname] ||
    (pathname.startsWith(`${ROUTES.CLIENTS}/`)
      ? { title: "Client details", description: "Client profile" }
      : pathname.startsWith(`${ROUTES.PROGRAMS}/`)
        ? pathname.endsWith("/edit")
          ? { title: "Edit program", description: "Update program" }
          : { title: "Program details", description: "Program hub" }
        : { title: "TOMS", description: "" });

  return (
    <div className="flex min-h-screen bg-muted/30">
      <CommandPalette />
      <div
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-200 md:hidden ${
          sidebarOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden={!sidebarOpen}
      />

      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-200 ease-out md:static md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Sidebar onNavigate={() => setSidebarOpen(false)} />
      </div>

      <div className="flex min-h-screen flex-1 flex-col md:min-w-0">
        <Header
          title={meta.title}
          description={meta.description}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="flex-1 overflow-auto p-4 md:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
