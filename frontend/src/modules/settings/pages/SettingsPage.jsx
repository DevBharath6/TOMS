import { useEffect } from "react";
import { useForm } from "react-hook-form";
import PageContainer from "@/components/common/PageContainer";
import DraftRecoveryBanner from "@/components/common/DraftRecoveryBanner";
import ErrorState from "@/components/common/ErrorState";
import LoadingState from "@/components/common/LoadingState";
import UnsavedChangesDialog from "@/components/common/UnsavedChangesDialog";
import FormActions from "@/components/forms/FormActions";
import FormSection from "@/components/forms/FormSection";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useFormDraft } from "@/hooks/useFormDraft";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import ImageUpload from "@/components/common/ImageUpload";
import {
  useOrganizationSettings,
  useRemoveOrganizationLogo,
  useRemovePortalBanner,
  useUpdateSettings,
  useUploadOrganizationLogo,
  useUploadPortalBanner,
} from "@/modules/settings/hooks/useSettings";

const DRAFT_KEY = "settings-organization";

const defaultValues = {
  organizationName: "",
  primaryThemeColor: "#2563eb",
  timezone: "Asia/Kolkata",
  defaultSessionDurationMinutes: 60,
  calendarDefaultView: "timeGridWeek",
  sessionReminderHours: 24,
  passwordMinLength: 8,
  sessionTimeoutMinutes: 480,
};

export default function SettingsPage() {
  const { data: settings, isLoading, isError, error, refetch } = useOrganizationSettings();
  const updateMutation = useUpdateSettings();
  const uploadLogoMutation = useUploadOrganizationLogo();
  const removeLogoMutation = useRemoveOrganizationLogo();
  const uploadBannerMutation = useUploadPortalBanner();
  const removeBannerMutation = useRemovePortalBanner();

  const form = useForm({ defaultValues });
  const { register, handleSubmit, reset, formState, watch, setValue } = form;
  const isDirty = formState.isDirty;

  const {
    hasDraft,
    draftSavedAt,
    persistDraft,
    clearDraft,
    acceptDraft,
    dismissDraft,
  } = useFormDraft(DRAFT_KEY, { enabled: !isLoading });

  const { isBlocked, confirmLeave, cancelLeave } = useUnsavedChangesGuard(isDirty);

  useEffect(() => {
    if (!settings) return;
    reset({
      organizationName: settings.organizationName ?? "",
      primaryThemeColor: settings.primaryThemeColor ?? "#2563eb",
      timezone: settings.timezone ?? "Asia/Kolkata",
      defaultSessionDurationMinutes: settings.defaultSessionDurationMinutes ?? 60,
      calendarDefaultView: settings.calendarDefaultView ?? "timeGridWeek",
      sessionReminderHours: settings.sessionReminderHours ?? 24,
      passwordMinLength: settings.passwordMinLength ?? 8,
      sessionTimeoutMinutes: settings.sessionTimeoutMinutes ?? 480,
    });
  }, [settings, reset]);

  useEffect(() => {
    if (!isDirty) return undefined;
    const sub = watch((values) => persistDraft(values));
    return () => sub.unsubscribe();
  }, [watch, persistDraft, isDirty]);

  const onSubmit = async (values) => {
    await updateMutation.mutateAsync(values);
    clearDraft();
    reset(values);
  };

  const restoreDraft = () => {
    const values = acceptDraft();
    if (values) reset(values, { keepDefaultValues: false });
  };

  if (isLoading) return <LoadingState message="Loading settings…" />;
  if (isError) {
    return (
      <PageContainer title="Settings" description="Organization configuration">
        <ErrorState message={error?.message} onRetry={refetch} />
      </PageContainer>
    );
  }

  const calendarView = watch("calendarDefaultView");

  return (
    <PageContainer title="Settings" description="Organization, system, notifications, and security">
      {hasDraft && (
        <DraftRecoveryBanner
          savedAt={draftSavedAt}
          onRestore={restoreDraft}
          onDismiss={dismissDraft}
        />
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="max-w-2xl space-y-8">
        <FormSection
          title="General"
          description="Organization identity and regional defaults"
        >
          <div className="space-y-2">
            <Label htmlFor="organizationName">Organization name</Label>
            <Input id="organizationName" {...register("organizationName")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="timezone">Timezone</Label>
            <Input id="timezone" {...register("timezone")} />
          </div>
        </FormSection>

        <FormSection
          title="Branding"
          description="Logo, student portal banner, and theme applied across the application"
        >
          <div className="space-y-2">
            <Label>Organization logo</Label>
            <ImageUpload
              imageUrl={settings?.logoUrl}
              alt="Organization logo"
              uploadLabel="Upload logo"
              onUpload={(file) => uploadLogoMutation.mutateAsync(file)}
              onRemove={() => removeLogoMutation.mutateAsync()}
              isUploading={uploadLogoMutation.isPending}
              isRemoving={removeLogoMutation.isPending}
              previewClassName="h-16 max-w-[200px] rounded-md border object-contain bg-background p-1"
            />
          </div>
          <div className="space-y-2">
            <Label>Student portal banner</Label>
            <ImageUpload
              imageUrl={settings?.portalBannerUrl}
              alt="Student portal banner"
              uploadLabel="Upload banner"
              description="Wide banner for the future student portal (JPEG, PNG, WebP, or GIF — max 5 MB)"
              onUpload={(file) => uploadBannerMutation.mutateAsync(file)}
              onRemove={() => removeBannerMutation.mutateAsync()}
              isUploading={uploadBannerMutation.isPending}
              isRemoving={removeBannerMutation.isPending}
              previewClassName="h-20 w-full max-w-md rounded-md border object-cover"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="primaryThemeColor">Primary theme color</Label>
            <div className="flex gap-2">
              <Input id="primaryThemeColor" {...register("primaryThemeColor")} />
              <input
                type="color"
                className="h-10 w-12 cursor-pointer rounded border"
                value={watch("primaryThemeColor") || "#2563eb"}
                onChange={(e) =>
                  setValue("primaryThemeColor", e.target.value, { shouldDirty: true })
                }
              />
            </div>
          </div>
        </FormSection>

        <FormSection title="System" description="Scheduling and calendar defaults">
          <div className="space-y-2">
            <Label htmlFor="defaultSessionDurationMinutes">Default session duration (minutes)</Label>
            <Input
              id="defaultSessionDurationMinutes"
              type="number"
              min={15}
              max={480}
              {...register("defaultSessionDurationMinutes", { valueAsNumber: true })}
            />
          </div>
          <div className="space-y-2">
            <Label>Calendar default view</Label>
            <Select
              value={calendarView}
              onValueChange={(v) => setValue("calendarDefaultView", v, { shouldDirty: true })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select view" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="timeGridWeek">Week</SelectItem>
                <SelectItem value="timeGridDay">Day</SelectItem>
                <SelectItem value="dayGridMonth">Month</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </FormSection>

        <FormSection title="Notifications" description="Session reminder timing">
          <div className="space-y-2">
            <Label htmlFor="sessionReminderHours">Session reminder (hours before)</Label>
            <Input
              id="sessionReminderHours"
              type="number"
              min={0}
              max={72}
              {...register("sessionReminderHours", { valueAsNumber: true })}
            />
          </div>
        </FormSection>

        <FormSection title="Security" description="Password policy and session timeout">
          <div className="space-y-2">
            <Label htmlFor="passwordMinLength">Minimum password length</Label>
            <Input
              id="passwordMinLength"
              type="number"
              min={8}
              max={32}
              {...register("passwordMinLength", { valueAsNumber: true })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="sessionTimeoutMinutes">Session timeout (minutes)</Label>
            <Input
              id="sessionTimeoutMinutes"
              type="number"
              min={15}
              max={480}
              {...register("sessionTimeoutMinutes", { valueAsNumber: true })}
            />
          </div>
        </FormSection>

        <FormActions>
          <Button type="submit" disabled={updateMutation.isPending}>
            {updateMutation.isPending ? "Saving…" : "Save settings"}
          </Button>
        </FormActions>
      </form>

      <UnsavedChangesDialog
        open={isBlocked}
        onStay={cancelLeave}
        onLeave={confirmLeave}
      />
    </PageContainer>
  );
}
