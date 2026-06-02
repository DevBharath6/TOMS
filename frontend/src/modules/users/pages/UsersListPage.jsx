import { useState } from "react";
import { Plus } from "lucide-react";
import PageContainer from "@/components/common/PageContainer";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import { ListPageSkeleton } from "@/components/common/PageSkeleton";
import TableToolbar from "@/components/tables/TableToolbar";
import PermissionGuard from "@/components/common/PermissionGuard";
import { PERMISSIONS } from "@/constants/rbac";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ROLE_LABELS } from "@/constants/roles";
import UserFormModal from "@/modules/users/components/UserFormModal";
import UserDetailsDrawer from "@/modules/users/components/UserDetailsDrawer";
import {
  useResetUserPassword,
  useSetUserStatus,
  useUsers,
} from "@/modules/users/hooks/useUsers";

const statusVariant = (active) => (active ? "success" : "secondary");

export default function UsersListPage() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [detailUser, setDetailUser] = useState(null);
  const [tempPassword, setTempPassword] = useState(null);

  const { data, isLoading, isError, error, refetch } = useUsers({
    page,
    limit: 15,
    search,
    role,
    status,
  });
  const statusMutation = useSetUserStatus();
  const resetMutation = useResetUserPassword();

  const users = data?.users ?? [];
  const pagination = data?.pagination;

  const handleCreated = (result) => {
    setCreateOpen(false);
    if (result?.temporaryPassword) {
      setTempPassword({
        email: result.user?.email,
        password: result.temporaryPassword,
      });
    }
  };

  return (
    <PageContainer
      title="Users"
      description="Manage login accounts for Operations, Trainers, and Sales"
      actions={
        <PermissionGuard permission={PERMISSIONS.USERS_CREATE}>
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Create user
          </Button>
        </PermissionGuard>
      }
    >
      {tempPassword && (
        <div className="mb-4 rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-sm">
          <p className="font-medium">Temporary password (share securely)</p>
          <p className="mt-1">
            {tempPassword.email} —{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
              {tempPassword.password}
            </code>
          </p>
          <p className="mt-2 text-muted-foreground">
            User must change password on first login.
          </p>
          <Button size="sm" variant="outline" className="mt-2" onClick={() => setTempPassword(null)}>
            Dismiss
          </Button>
        </div>
      )}

      <TableToolbar
        searchValue={searchInput}
        onSearchChange={setSearchInput}
        onSearchSubmit={() => {
          setPage(1);
          setSearch(searchInput.trim());
        }}
        searchPlaceholder="Search users…"
        filters={
          <>
            <Select value={role || "all"} onValueChange={(v) => { setPage(1); setRole(v === "all" ? "" : v); }}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All roles</SelectItem>
                {["operations", "trainer", "sales"].map((r) => (
                  <SelectItem key={r} value={r}>{ROLE_LABELS[r]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={status || "all"} onValueChange={(v) => { setPage(1); setStatus(v === "all" ? "" : v); }}>
              <SelectTrigger className="w-[130px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </>
        }
      />

      {isLoading ? (
        <ListPageSkeleton />
      ) : isError ? (
        <ErrorState message={error?.message} onRetry={refetch} />
      ) : users.length === 0 ? (
        <EmptyState title="No users found" description="Create accounts for your team." />
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user._id}>
                  <TableCell className="font-mono text-xs">{user.employeeId || user.trainerEmployeeId || "—"}</TableCell>
                  <TableCell>{`${user.firstName} ${user.lastName}`}</TableCell>
                  <TableCell className="text-sm">{user.email}</TableCell>
                  <TableCell>{ROLE_LABELS[user.role] || user.role}</TableCell>
                  <TableCell>
                    <Badge variant={statusVariant(user.isActive)}>
                      {user.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button size="sm" variant="ghost" onClick={() => setDetailUser(user)}>
                        View
                      </Button>
                      <PermissionGuard permission={PERMISSIONS.USERS_EDIT}>
                        <Button size="sm" variant="ghost" onClick={() => setEditUser(user)}>
                          Edit
                        </Button>
                      </PermissionGuard>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="mt-4 flex justify-between">
          <p className="text-sm text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      <UserFormModal open={createOpen} onOpenChange={setCreateOpen} mode="create" onSuccess={handleCreated} />
      <UserFormModal
        open={Boolean(editUser)}
        onOpenChange={(open) => !open && setEditUser(null)}
        mode="edit"
        user={editUser}
      />
      <UserDetailsDrawer
        user={detailUser}
        open={Boolean(detailUser)}
        onOpenChange={(open) => !open && setDetailUser(null)}
        onEdit={setEditUser}
        onToggleStatus={(id, isActive) => statusMutation.mutate({ id, isActive })}
        onResetPassword={(id) =>
          resetMutation.mutate(id, {
            onSuccess: (data) =>
              setTempPassword({
                email: data.user?.email,
                password: data.temporaryPassword,
              }),
          })
        }
        isStatusPending={statusMutation.isPending}
        isResetPending={resetMutation.isPending}
      />
    </PageContainer>
  );
}
