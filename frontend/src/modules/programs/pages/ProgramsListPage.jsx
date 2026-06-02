import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import PageContainer from "@/components/common/PageContainer";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import { ListPageSkeleton } from "@/components/common/PageSkeleton";
import TableToolbar from "@/components/tables/TableToolbar";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ProgramsTable from "@/modules/programs/components/ProgramsTable";
import {
  programStatuses,
  programStatusLabels,
} from "@/modules/programs/constants/programLabels";
import { usePrograms, useProgramFormOptions } from "@/modules/programs/hooks/usePrograms";

export default function ProgramsListPage() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [clientId, setClientId] = useState("");

  const filters = { page, limit: 10, search, status, clientId };
  const { data, isLoading, isError, error, refetch } = usePrograms(filters);
  const { data: formOptions } = useProgramFormOptions();

  const programs = data?.programs ?? [];
  const pagination = data?.pagination;
  const clients = formOptions?.clients ?? [];

  return (
    <PageContainer
      title="Programs"
      description="Central hub for training delivery and progress"
      actions={
        <Button asChild>
          <Link to={ROUTES.PROGRAM_CREATE}>
            <Plus className="h-4 w-4" />
            Create program
          </Link>
        </Button>
      }
    >
      <TableToolbar
        searchValue={searchInput}
        onSearchChange={setSearchInput}
        onSearchSubmit={() => {
          setPage(1);
          setSearch(searchInput.trim());
        }}
        searchPlaceholder="Search programs…"
        filters={
          <>
            <Select value={status || "all"} onValueChange={(v) => { setPage(1); setStatus(v === "all" ? "" : v); }}>
              <SelectTrigger className="w-full lg:w-[160px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {programStatuses.map((s) => (
                  <SelectItem key={s} value={s}>
                    {programStatusLabels[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={clientId || "all"} onValueChange={(v) => { setPage(1); setClientId(v === "all" ? "" : v); }}>
              <SelectTrigger className="w-full lg:w-[200px]">
                <SelectValue placeholder="Client" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All clients</SelectItem>
                {clients.map((c) => (
                  <SelectItem key={c._id} value={c._id}>
                    {c.clientName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </>
        }
      />

      {isLoading ? (
        <ListPageSkeleton />
      ) : isError ? (
        <ErrorState message={error?.message} onRetry={() => refetch()} />
      ) : programs.length === 0 ? (
        <EmptyState
          title="No programs found"
          description={search || status || clientId ? "Try adjusting your filters." : "Create your first program to get started."}
          action={
            <Button asChild>
              <Link to={ROUTES.PROGRAM_CREATE}>Create program</Link>
            </Button>
          }
        />
      ) : (
        <>
          <ProgramsTable programs={programs} />

          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} programs)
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
        </>
      )}
    </PageContainer>
  );
}
