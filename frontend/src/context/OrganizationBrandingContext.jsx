import { createContext, useContext, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchBranding } from "@/modules/settings/services/settingsService";
import { applyPrimaryThemeColor } from "@/lib/themeColor";

const DEFAULT_BRANDING = {
  organizationName: "TOMS",
  logoUrl: "",
  primaryThemeColor: "#2563eb",
};

const OrganizationBrandingContext = createContext({
  ...DEFAULT_BRANDING,
  isLoading: true,
});

export const brandingKeys = {
  all: ["settings"],
  branding: () => ["settings", "branding"],
};

export function OrganizationBrandingProvider({ children }) {
  const { data, isLoading } = useQuery({
    queryKey: brandingKeys.branding(),
    queryFn: fetchBranding,
    staleTime: 1000 * 60 * 10,
    retry: 1,
  });

  const branding = useMemo(
    () => ({
      organizationName: data?.organizationName?.trim() || DEFAULT_BRANDING.organizationName,
      logoUrl: data?.logoUrl?.trim() || "",
      primaryThemeColor: data?.primaryThemeColor?.trim() || DEFAULT_BRANDING.primaryThemeColor,
      isLoading,
    }),
    [data, isLoading]
  );

  useEffect(() => {
    applyPrimaryThemeColor(branding.primaryThemeColor);
  }, [branding.primaryThemeColor]);

  return (
    <OrganizationBrandingContext.Provider value={branding}>
      {children}
    </OrganizationBrandingContext.Provider>
  );
}

export function useOrganizationBranding() {
  return useContext(OrganizationBrandingContext);
}
