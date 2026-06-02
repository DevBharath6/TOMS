import { useState } from "react";
import { GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";
import { useOrganizationBranding } from "@/context/OrganizationBrandingContext";

export default function BrandingMark({ size = "md", showName = true, className }) {
  const { organizationName, logoUrl, isLoading } = useOrganizationBranding();
  const [logoFailed, setLogoFailed] = useState(false);

  const boxClass = size === "sm" ? "h-7 w-7" : "h-8 w-8";
  const iconClass = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";
  const titleClass = size === "sm" ? "text-xs" : "text-sm";
  const showLogo = Boolean(logoUrl) && !logoFailed;

  return (
    <div className={cn("flex min-w-0 items-center gap-2", className)}>
      <div
        className={cn(
          "flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-primary text-primary-foreground",
          boxClass
        )}
      >
        {showLogo ? (
          <img
            src={logoUrl}
            alt=""
            className="h-full w-full object-contain bg-background p-0.5"
            onError={() => setLogoFailed(true)}
          />
        ) : (
          <GraduationCap className={iconClass} />
        )}
      </div>
      {showName && (
        <span
          className={cn(
            "truncate font-semibold leading-none tracking-tight",
            titleClass,
            isLoading && "animate-pulse text-muted-foreground"
          )}
        >
          {organizationName}
        </span>
      )}
    </div>
  );
}
