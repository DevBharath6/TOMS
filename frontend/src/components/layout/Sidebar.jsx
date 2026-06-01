import { NavLink } from "react-router-dom";
import { GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePermissions } from "@/hooks/usePermissions";
import { ROLE_LABELS } from "@/constants/roles";
import { Separator } from "@/components/ui/separator";

export default function Sidebar({ onNavigate }) {
  const { navigation, role } = usePermissions();

  return (
    <aside className="flex h-full w-64 flex-col border-r border-border/60 bg-card">
      <div className="flex h-14 items-center gap-2 border-b border-border/60 px-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <GraduationCap className="h-4 w-4" />
        </div>
        <div className="flex min-w-0 flex-col">
          <span className="text-sm font-semibold leading-none tracking-tight">TOMS</span>
          <span className="truncate text-[10px] text-muted-foreground">
            {role ? ROLE_LABELS[role] : "Operations"}
          </span>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        <p className="px-3 pb-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Menu
        </p>
        {navigation.length === 0 ? (
          <p className="px-3 text-sm text-muted-foreground">No menu items available.</p>
        ) : (
          navigation.map(({ key, label, path, icon: Icon, end }) => (
            <NavLink
              key={key}
              to={path}
              end={end}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{label}</span>
            </NavLink>
          ))
        )}
      </nav>

      <Separator className="opacity-60" />
      <p className="p-4 text-xs leading-relaxed text-muted-foreground">
        Training Operations Management System
      </p>
    </aside>
  );
}
