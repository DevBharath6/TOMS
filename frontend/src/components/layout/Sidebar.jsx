import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import { usePermissions } from "@/hooks/usePermissions";
import { ROLE_LABELS } from "@/constants/roles";
import { Separator } from "@/components/ui/separator";
import BrandingMark from "@/components/layout/BrandingMark";
import { useOrganizationBranding } from "@/context/OrganizationBrandingContext";

export default function Sidebar({ onNavigate }) {
  const { navigation, role } = usePermissions();
  const { organizationName } = useOrganizationBranding();

  return (
    <aside className="flex h-full w-64 flex-col border-r border-border/60 bg-card">
      <div className="flex h-14 items-center border-b border-border/60 px-4">
        <div className="min-w-0 flex-1">
          <BrandingMark />
          <span className="mt-0.5 block truncate pl-10 text-[10px] text-muted-foreground">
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
        {organizationName}
      </p>
    </aside>
  );
}
