import { useState } from "react";
import { ListPageSkeleton } from "@/components/common/PageSkeleton";
import EmptyState from "@/components/common/EmptyState";
import { ROLES } from "@/constants/roles";
import { useAuth } from "@/context/AuthContext";
import PageContainer from "@/components/common/PageContainer";
import { Button } from "@/components/ui/button";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import LeaveStatsCards from "@/modules/leaves/components/LeaveStatsCards";
import LeaveStatusBadge from "@/modules/leaves/components/LeaveStatusBadge";
import LeaveRequestForm from "@/modules/leaves/components/LeaveRequestForm";
import RejectLeaveDialog from "@/modules/leaves/components/RejectLeaveDialog";
import {
  formatLeaveDate,
  leaveStatusLabels,
  leaveStatuses,
  leaveTypeLabels,
  leaveTypes,
} from "@/modules/leaves/constants/leaveLabels";
import {
  useApproveLeave,
  useCreateLeave,
  useLeaveRequests,
  useLeaveStats,
  useRejectLeave,
} from "@/modules/leaves/hooks/useLeaves";

export default function LeavesListPage() {
  const { user } = useAuth();
  const isApprover = user?.role === ROLES.SUPER_ADMIN || user?.role === ROLES.OPERATIONS;
  const canCreate = isApprover || user?.role === ROLES.TRAINER;

  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [leaveType, setLeaveType] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [rejectId, setRejectId] = useState(null);

  const { data: stats, isLoading: statsLoading } = useLeaveStats();
  const { data, isLoading } = useLeaveRequests({ page, limit: 20, status, leaveType });
  const createMutation = useCreateLeave();
  const approveMutation = useApproveLeave();
  const rejectMutation = useRejectLeave();

  const leaves = data?.leaveRequests ?? [];
  const pagination = data?.pagination;

  const handleCreate = async (values) => {
    await createMutation.mutateAsync(values);
    setCreateOpen(false);
  };

  const handleRejectConfirm = (remarks) => {
    if (!rejectId) return;
    rejectMutation.mutate(
      { id: rejectId, remarks },
      { onSuccess: () => setRejectId(null) }
    );
  };

  const title = user?.role === ROLES.TRAINER ? "My leaves" : "Leave requests";

  return (
    <PageContainer
      title={title}
      description="Request leave and manage approvals — WFH shows as scheduling warning only"
      actions={
        canCreate ? (
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button>Request leave</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>New leave request</DialogTitle>
              </DialogHeader>
              <LeaveRequestForm
                onSubmit={handleCreate}
                isLoading={createMutation.isPending}
                enabled={createOpen}
              />
            </DialogContent>
          </Dialog>
        ) : null
      }
    >
      <LeaveStatsCards stats={stats} isLoading={statsLoading} />

      <div className="mb-4 flex flex-wrap gap-3">
        <Select value={status || "all"} onValueChange={(v) => { setPage(1); setStatus(v === "all" ? "" : v); }}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {leaveStatuses.map((s) => (
              <SelectItem key={s} value={s}>{leaveStatusLabels[s]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={leaveType || "all"} onValueChange={(v) => { setPage(1); setLeaveType(v === "all" ? "" : v); }}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            {leaveTypes.map((t) => (
              <SelectItem key={t} value={t}>{leaveTypeLabels[t]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <ListPageSkeleton rows={5} />
      ) : leaves.length === 0 ? (
        <EmptyState title="No leave requests" description="Adjust filters or submit a new request." />
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Trainer</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>From</TableHead>
                <TableHead>To</TableHead>
                <TableHead>Days</TableHead>
                <TableHead>Status</TableHead>
                {isApprover && <TableHead>Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {leaves.map((leave) => {
                  const trainer = leave.trainerId;
                  const name = trainer?.userId
                    ? `${trainer.userId.firstName} ${trainer.userId.lastName}`
                    : "—";
                  return (
                    <TableRow key={leave._id}>
                      <TableCell>{name}</TableCell>
                      <TableCell>{leaveTypeLabels[leave.leaveType]}</TableCell>
                      <TableCell>{formatLeaveDate(leave.fromDate)}</TableCell>
                      <TableCell>{formatLeaveDate(leave.toDate)}</TableCell>
                      <TableCell>{leave.totalDays}</TableCell>
                      <TableCell>
                        <LeaveStatusBadge status={leave.status} />
                      </TableCell>
                      {isApprover && (
                        <TableCell>
                          {leave.status === "pending" && (
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                onClick={() => approveMutation.mutate(leave._id)}
                                disabled={approveMutation.isPending}
                              >
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setRejectId(leave._id)}
                              >
                                Reject
                              </Button>
                            </div>
                          )}
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })}
            </TableBody>
          </Table>
        </div>
      )}

      <RejectLeaveDialog
        open={Boolean(rejectId)}
        onOpenChange={(open) => !open && setRejectId(null)}
        onConfirm={handleRejectConfirm}
        isLoading={rejectMutation.isPending}
      />

      {pagination && pagination.totalPages > 1 && (
        <div className="mt-4 flex justify-between">
          <p className="text-sm text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Previous
            </Button>
            <Button variant="outline" size="sm" disabled={page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)}>
              Next
            </Button>
          </div>
        </div>
      )}
    </PageContainer>
  );
}
