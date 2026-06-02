import { ROLE_LABELS } from "@/constants/roles";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import PermissionGuard from "@/components/common/PermissionGuard";
import { PERMISSIONS } from "@/constants/rbac";

function formatDate(value) {
  if (!value) return "Never";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleString();
}

export default function UserDetailsDrawer({
  user,
  open,
  onOpenChange,
  onEdit,
  onToggleStatus,
  onResetPassword,
  isStatusPending,
  isResetPending,
}) {
  if (!user) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>
            {user.firstName} {user.lastName}
          </SheetTitle>
          <SheetDescription>{user.email}</SheetDescription>
        </SheetHeader>

        <dl className="mt-6 space-y-4 text-sm">
          <div>
            <dt className="text-muted-foreground">Employee ID</dt>
            <dd className="font-mono font-medium">{user.employeeId || user.trainerEmployeeId || "—"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Role</dt>
            <dd>{ROLE_LABELS[user.role] || user.role}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Status</dt>
            <dd>
              <Badge variant={user.isActive ? "success" : "secondary"}>
                {user.isActive ? "Active" : "Inactive"}
              </Badge>
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Phone</dt>
            <dd>{user.phone || "—"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Last login</dt>
            <dd>{formatDate(user.lastLogin)}</dd>
          </div>
          {user.mustChangePassword && (
            <p className="rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs">
              Password change required on next login.
            </p>
          )}
        </dl>

        <div className="mt-8 flex flex-col gap-2">
          <PermissionGuard permission={PERMISSIONS.USERS_EDIT}>
            <Button variant="outline" onClick={() => onEdit(user)}>
              Edit user
            </Button>
            <Button
              variant="outline"
              disabled={isResetPending}
              onClick={() => onResetPassword(user._id)}
            >
              Reset password
            </Button>
            <Button
              variant={user.isActive ? "destructive" : "default"}
              disabled={isStatusPending}
              onClick={() => onToggleStatus(user._id, !user.isActive)}
            >
              {user.isActive ? "Deactivate user" : "Activate user"}
            </Button>
          </PermissionGuard>
        </div>
      </SheetContent>
    </Sheet>
  );
}
