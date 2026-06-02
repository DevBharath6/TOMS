import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { usePermissions } from "@/hooks/usePermissions";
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
import SessionsTable from "@/modules/sessions/components/SessionsTable";
import {
  sessionStatuses,
  sessionStatusLabels,
} from "@/modules/sessions/constants/sessionLabels";
import { useSessions } from "@/modules/sessions/hooks/useSessions";

export default function SessionsListPage({ title = "Sessions", description, mySessions = false }) {
  const navigate = useNavigate();
  const { canAccess } = usePermissions();
  const canCreate = canAccess(ROUTES.SESSION_CREATE);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [status, setStatus] = useState("");

  const filters = { page, limit: 10, search, status };
  const { data, isLoading, isError, error, refetch } = useSessions(filters);

  const sessions = data?.sessions ?? [];
  const pagination = data?.pagination;

  return (
    <PageContainer
      title={mySessions ? "My sessions" : title}
      description={
        description ||
        (mySessions
          ? "Your scheduled and completed delivery (IST)"
          : "Training delivery schedule — Asia/Kolkata")
      }
      actions={
        canCreate && !mySessions ? (
          <Button asChild>
            <Link to={ROUTES.SESSION_CREATE}>
              <Plus className="h-4 w-4" />
              Schedule session
            </Link>
          </Button>
        ) : null
      }
    >
      <TableToolbar
        searchValue={searchInput}
        onSearchChange={setSearchInput}
        onSearchSubmit={() => {
          setPage(1);
          setSearch(searchInput.trim());
        }}
        searchPlaceholder="Search sessions…"
        filters={
          <Select
            value={status || "all"}
            onValueChange={(v) => {
              setPage(1);
              setStatus(v === "all" ? "" : v);
            }}
          >
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {sessionStatuses.map((s) => (
                <SelectItem key={s} value={s}>
                  {sessionStatusLabels[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />

      {isLoading ? (
        <ListPageSkeleton />
      ) : isError ? (
        <ErrorState message={error?.message} onRetry={() => refetch()} />
      ) : sessions.length === 0 ? (
        <EmptyState
          title="No sessions found"
          description="Adjust filters or schedule a new session."
          action={
            canCreate && !mySessions ? (
              <Button asChild>
                <Link to={ROUTES.SESSION_CREATE}>Schedule session</Link>
              </Button>
            ) : null
          }
        />
      ) : (
        <>
          <SessionsTable
            sessions={sessions}
            showProgram={!mySessions}
            onEdit={
              canCreate
                ? (session) => navigate(ROUTES.SESSION_EDIT.replace(":id", session._id))
                : null
            }
          />
          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Page {pagination.page} of {pagination.totalPages}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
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
