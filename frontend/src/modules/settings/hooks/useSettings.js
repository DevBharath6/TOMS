import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchSettings,
  removeOrganizationLogo,
  removePortalBanner,
  updateSettings,
  uploadOrganizationLogo,
  uploadPortalBanner,
} from "@/modules/settings/services/settingsService";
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

function useSettingsMediaMutation(mutationFn, successMessage) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: settingsKeys.organization() });
      queryClient.invalidateQueries({ queryKey: brandingKeys.branding() });
      toast.success(successMessage);
    },
    onError: (err) => {
      toast.error(err.message || "Operation failed");
    },
  });
}

export function useUploadOrganizationLogo() {
  return useSettingsMediaMutation(uploadOrganizationLogo, "Logo updated");
}

export function useRemoveOrganizationLogo() {
  return useSettingsMediaMutation(removeOrganizationLogo, "Logo removed");
}

export function useUploadPortalBanner() {
  return useSettingsMediaMutation(uploadPortalBanner, "Portal banner updated");
}

export function useRemovePortalBanner() {
  return useSettingsMediaMutation(removePortalBanner, "Portal banner removed");
}
