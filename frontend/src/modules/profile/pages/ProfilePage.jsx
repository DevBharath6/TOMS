import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";
import PageContainer from "@/components/common/PageContainer";
import ErrorState from "@/components/common/ErrorState";
import LoadingState from "@/components/common/LoadingState";
import UserAvatar from "@/components/common/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ROUTES } from "@/constants/routes";
import { ROLE_LABELS } from "@/constants/roles";
import { resolveUserRoles } from "@/constants/rbac";
import { useAuth } from "@/context/AuthContext";
import {
  useProfile,
  useRemoveProfileAvatar,
  useUpdateProfile,
  useUploadProfileAvatar,
} from "@/modules/profile/hooks/useProfile";
import { getCurrentUser } from "@/modules/auth/services/authService";

function InfoRow({ label, value }) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium sm:text-right">{value ?? "—"}</dd>
    </div>
  );
}

export default function ProfilePage() {
  const { setUser } = useAuth();
  const fileInputRef = useRef(null);
  const { data, isLoading, isError, error, refetch } = useProfile();
  const updateMutation = useUpdateProfile();
  const uploadMutation = useUploadProfileAvatar();
  const removeMutation = useRemoveProfileAvatar();

  const user = data?.user;
  const linkedTrainer = data?.linkedTrainer;

  const form = useForm({
    defaultValues: { firstName: "", lastName: "", phone: "" },
  });

  useEffect(() => {
    if (!user) return;
    form.reset({
      firstName: user.firstName ?? "",
      lastName: user.lastName ?? "",
      phone: user.phone ?? "",
    });
  }, [user, form]);

  const syncAuthUser = async () => {
    try {
      const fresh = await getCurrentUser();
      setUser(fresh);
    } catch {
      /* ignore */
    }
  };

  const onSavePersonal = async (values) => {
    try {
      await updateMutation.mutateAsync(values);
      await syncAuthUser();
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err.message || "Update failed");
    }
  };

  const onAvatarSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await uploadMutation.mutateAsync(file);
      await syncAuthUser();
      toast.success("Avatar updated");
    } catch (err) {
      toast.error(err.message || "Upload failed");
    } finally {
      e.target.value = "";
    }
  };

  const onRemoveAvatar = async () => {
    try {
      await removeMutation.mutateAsync();
      await syncAuthUser();
      toast.success("Avatar removed");
    } catch (err) {
      toast.error(err.message || "Remove failed");
    }
  };

  if (isLoading) return <LoadingState message="Loading profile…" />;
  if (isError || !user) {
    return (
      <PageContainer title="My Profile">
        <ErrorState message={error?.message} onRetry={refetch} />
      </PageContainer>
    );
  }

  return (
    <PageContainer title="My Profile" description="Personal details and account settings">
      <div className="mx-auto max-w-3xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Photo</CardTitle>
            <CardDescription>Upload a profile picture (JPEG, PNG, WebP, or GIF, max 5 MB)</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <UserAvatar user={user} className="h-20 w-20" fallbackClassName="text-lg" />
            <div className="flex flex-wrap gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={onAvatarSelected}
              />
              <Button
                type="button"
                variant="outline"
                disabled={uploadMutation.isPending}
                onClick={() => fileInputRef.current?.click()}
              >
                {uploadMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Uploading…
                  </>
                ) : (
                  "Upload avatar"
                )}
              </Button>
              {user.avatarUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  disabled={removeMutation.isPending}
                  onClick={onRemoveAvatar}
                >
                  Remove
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Personal information</CardTitle>
            <CardDescription>Name and phone — email and role are managed by administrators</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(onSavePersonal)} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First name</Label>
                  <Input id="firstName" {...form.register("firstName")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last name</Label>
                  <Input id="lastName" {...form.register("lastName")} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" {...form.register("phone")} />
              </div>
              <Button type="submit" disabled={updateMutation.isPending}>
                {updateMutation.isPending ? "Saving…" : "Save changes"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Account details</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-3">
              <InfoRow label="Employee ID" value={user.employeeId || "—"} />
              <InfoRow label="Email" value={user.email} />
              <div className="flex flex-col gap-2 sm:flex-row sm:justify-between sm:gap-4">
                <dt className="text-sm text-muted-foreground">Roles</dt>
                <dd className="flex flex-wrap justify-start gap-1 sm:justify-end">
                  {resolveUserRoles(user).map((role) => (
                    <Badge key={role} variant="outline">
                      {ROLE_LABELS[role] || role}
                    </Badge>
                  ))}
                </dd>
              </div>
              <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-4">
                <dt className="text-sm text-muted-foreground">Status</dt>
                <dd>
                  <Badge variant={user.isActive ? "success" : "secondary"}>
                    {user.isActive ? "Active" : "Inactive"}
                  </Badge>
                </dd>
              </div>
              <InfoRow
                label="Last login"
                value={user.lastLogin ? new Date(user.lastLogin).toLocaleString() : "Never"}
              />
              {user.mustChangePassword && (
                <p className="text-xs text-amber-700 dark:text-amber-400">
                  You must change your password before continuing some actions.
                </p>
              )}
            </dl>
          </CardContent>
        </Card>

        {linkedTrainer && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Linked trainer profile</CardTitle>
              <CardDescription>Your trainer record used for scheduling and programs</CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="space-y-3">
                <InfoRow label="Trainer ID" value={linkedTrainer.employeeId} />
                <InfoRow label="Type" value={linkedTrainer.trainerType} />
                <InfoRow label="Availability" value={linkedTrainer.availabilityStatus} />
              </dl>
              <Button variant="outline" className="mt-4" asChild>
                <Link to={ROUTES.TRAINER_DETAIL.replace(":id", linkedTrainer._id)}>
                  View trainer profile
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Security</CardTitle>
          </CardHeader>
          <CardContent>
            <Button variant="outline" asChild>
              <Link to={ROUTES.CHANGE_PASSWORD}>
                <KeyRound className="mr-2 h-4 w-4" />
                Change password
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-dashed">
          <CardHeader>
            <CardTitle className="text-base">Login history</CardTitle>
            <CardDescription>Session and sign-in audit trail</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Login history will be available in a future release. Your last login time is shown
            under Account details.
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
