import { useState } from "react";
import { Link } from "react-router-dom";
import { Download, Plus } from "lucide-react";
import EmptyState from "@/components/common/EmptyState";
import { ListPageSkeleton } from "@/components/common/PageSkeleton";
import { ROUTES } from "@/constants/routes";
import PageContainer from "@/components/common/PageContainer";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import RunbooksTable from "@/modules/runbooks/components/RunbooksTable";
import {
  runbookStatuses,
  runbookStatusLabels,
} from "@/modules/runbooks/constants/runbookLabels";
import { useRunbooks } from "@/modules/runbooks/hooks/useRunbooks";
import { downloadRunbookTemplate } from "@/modules/runbooks/services/runbookService";
import { usePrograms } from "@/modules/programs/hooks/usePrograms";

export default function RunbooksListPage() {
  const [page, setPage] = useState(1);
  const [programId, setProgramId] = useState("");
  const [status, setStatus] = useState("");

  const { data, isLoading } = useRunbooks({ page, limit: 20, programId, status });
  const { data: programsData } = usePrograms({ page: 1, limit: 200 });

  const runbooks = data?.runbooks ?? [];
  const pagination = data?.pagination;

  return (
    <PageContainer
      title="Runbooks"
      description="Excel-based training content plans — import, review, and approve by version"
      actions={
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => downloadRunbookTemplate()}>
            <Download className="mr-2 h-4 w-4" />
            Template
          </Button>
          <Button asChild>
            <Link to={ROUTES.RUNBOOK_IMPORT}>
              <Plus className="mr-2 h-4 w-4" />
              Import runbook
            </Link>
          </Button>
        </div>
      }
    >
      <div className="mb-4 flex flex-wrap gap-3">
        <Select value={programId || "all"} onValueChange={(v) => { setPage(1); setProgramId(v === "all" ? "" : v); }}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Program" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All programs</SelectItem>
            {(programsData?.programs ?? []).map((p) => (
              <SelectItem key={p._id} value={p._id}>{p.programName}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={status || "all"} onValueChange={(v) => { setPage(1); setStatus(v === "all" ? "" : v); }}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {runbookStatuses.map((s) => (
              <SelectItem key={s} value={s}>{runbookStatusLabels[s]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <ListPageSkeleton />
      ) : runbooks.length === 0 ? (
        <EmptyState
          title="No runbooks found"
          description="Import a runbook from Excel to get started."
          action={
            <Button asChild>
              <Link to={ROUTES.RUNBOOK_IMPORT}>Import runbook</Link>
            </Button>
          }
        />
      ) : (
        <>
          <RunbooksTable runbooks={runbooks} />
          {pagination && pagination.totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between">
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
        </>
      )}
    </PageContainer>
  );
}
