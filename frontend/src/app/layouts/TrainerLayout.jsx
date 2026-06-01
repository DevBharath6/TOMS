import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Header } from "@/components/layout";

/**
 * Simplified layout for trainer-facing routes (future sprints).
 */
export default function TrainerLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-muted/30">
      <Header title="My workspace" onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
      <main className="flex-1 overflow-auto p-4 md:p-6">
        <Outlet />
      </main>
    </div>
  );
}
