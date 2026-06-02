import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchSettings, updateSettings } from "@/modules/settings/services/settingsService";
import { brandingKeys } from "@/context/OrganizationBrandingContext";
import { toast } from "@/lib/toast";

export const settingsKeys = {
  all: ["settings"],
  organization: () => [...settingsKeys.all, "organization"],
};

export function useOrganizationSettings() {
  return useQuery({
    queryKey: settingsKeys.organization(),
    queryFn: fetchSettings,
  });
}

export function useUpdateSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: settingsKeys.organization() });
      queryClient.invalidateQueries({ queryKey: brandingKeys.branding() });
      toast.success("Settings saved");
    },
    onError: (err) => {
      toast.error(err.message || "Failed to save settings");
    },
  });
}
