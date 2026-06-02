import { useState } from "react";
import { useForm } from "react-hook-form";
import { Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import PageContainer from "@/components/common/PageContainer";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/context/AuthContext";
import { changePassword } from "@/modules/auth/services/authService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { toast } from "@/lib/toast";

export default function ChangePasswordPage() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const form = useForm({
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const onSubmit = async (values) => {
    setError("");
    if (values.newPassword.length < 8) {
      setError("New password must be at least 8 characters");
      return;
    }
    if (values.newPassword !== values.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setIsLoading(true);
    try {
      await changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      const updated = await import("@/modules/auth/services/authService").then((m) =>
        m.getCurrentUser()
      );
      setUser(updated);
      toast.success("Password updated");
      navigate(ROUTES.DASHBOARD, { replace: true });
    } catch (err) {
      setError(err.message || "Failed to change password");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <PageContainer title="Change password" description="You must set a new password before continuing">
      <Card className="max-w-md">
        <CardHeader>
          <CardTitle>Set a new password</CardTitle>
          <CardDescription>Your administrator issued a temporary password. Choose a new one to continue.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
            <div className="space-y-2">
              <Label>Current password</Label>
              <Input type="password" {...form.register("currentPassword")} disabled={isLoading} />
            </div>
            <div className="space-y-2">
              <Label>New password</Label>
              <Input type="password" {...form.register("newPassword")} disabled={isLoading} />
            </div>
            <div className="space-y-2">
              <Label>Confirm new password</Label>
              <Input type="password" {...form.register("confirmPassword")} disabled={isLoading} />
            </div>
            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Update password
            </Button>
          </form>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
