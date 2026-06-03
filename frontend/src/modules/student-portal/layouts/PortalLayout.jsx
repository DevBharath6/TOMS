import { Link, Outlet, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ROUTES } from "@/constants/routes";
import { fetchPublicBranding } from "@/services/publicApi";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const NAV = [
  { label: "Home", path: ROUTES.PORTAL_HOME },
  { label: "Programs", path: ROUTES.PORTAL_PROGRAMS },
  { label: "Schedule", path: ROUTES.PORTAL_SCHEDULE },
  { label: "Announcements", path: ROUTES.PORTAL_ANNOUNCEMENTS },
  { label: "Events", path: ROUTES.PORTAL_EVENTS },
  { label: "Resources", path: ROUTES.PORTAL_RESOURCES },
  { label: "Contact", path: ROUTES.PORTAL_CONTACT },
];

export default function PortalLayout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { data: branding } = useQuery({
    queryKey: ["public", "branding"],
    queryFn: fetchPublicBranding,
  });

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4">
          <Link to={ROUTES.PORTAL_HOME} className="flex min-w-0 items-center gap-3">
            {branding?.logoUrl ? (
              <img src={branding.logoUrl} alt="" className="h-8 w-auto max-w-[120px] object-contain" />
            ) : (
              <span className="font-semibold">{branding?.organizationName || "TOMS"}</span>
            )}
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {NAV.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  pathname === item.path
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setOpen(!open)}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
        {open && (
          <nav className="border-t px-4 py-2 md:hidden">
            {NAV.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setOpen(false)}
                className="block rounded-md px-3 py-2 text-sm font-medium"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t bg-muted/30 py-8">
        <div className="mx-auto max-w-6xl px-4 text-center text-sm text-muted-foreground">
          {branding?.logoUrl && (
            <img
              src={branding.logoUrl}
              alt=""
              className="mx-auto mb-3 h-8 object-contain opacity-80"
            />
          )}
          <p>{branding?.organizationName || "Training Operations"}</p>
          <p className="mt-1 text-xs">Student portal · Powered by TOMS</p>
        </div>
      </footer>
    </div>
  );
}
