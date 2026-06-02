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
import TrainersTable from "@/modules/trainers/components/TrainersTable";
import {
  trainerTypes,
  availabilityStatuses,
  trainerTypeLabels,
  availabilityStatusLabels,
} from "@/modules/trainers/validations/trainerSchema";
import { useTrainers } from "@/modules/trainers/hooks/useTrainers";

export default function TrainersListPage() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [trainerType, setTrainerType] = useState("");
  const [availabilityStatus, setAvailabilityStatus] = useState("");

  const filters = { page, limit: 10, search, trainerType, availabilityStatus };
  const { data, isLoading, isError, error, refetch } = useTrainers(filters);

  const trainers = data?.trainers ?? [];
  const pagination = data?.pagination;

  return (
    <PageContainer
      title="Trainers"
      description="Manage trainer profiles, skills, and availability"
      actions={
        <Button asChild>
          <Link to={ROUTES.TRAINER_CREATE}>
            <Plus className="h-4 w-4" />
            Create trainer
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
        searchPlaceholder="Search by name, email, skills…"
        filters={
          <>
        <Select
          value={trainerType || "all"}
          onValueChange={(value) => {
            setPage(1);
            setTrainerType(value === "all" ? "" : value);
          }}
        >
          <SelectTrigger className="w-full lg:w-[180px]">
            <SelectValue placeholder="Trainer type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            {trainerTypes.map((type) => (
              <SelectItem key={type} value={type}>
                {trainerTypeLabels[type]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={availabilityStatus || "all"}
          onValueChange={(value) => {
            setPage(1);
            setAvailabilityStatus(value === "all" ? "" : value);
          }}
        >
          <SelectTrigger className="w-full lg:w-[200px]">
            <SelectValue placeholder="Availability" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All availability</SelectItem>
            {availabilityStatuses.map((status) => (
              <SelectItem key={status} value={status}>
                {availabilityStatusLabels[status]}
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
      ) : trainers.length === 0 ? (
        <EmptyState
          title="No trainers found"
          description="Create a trainer profile to assign programs and sessions."
          action={
            <Button asChild>
              <Link to={ROUTES.TRAINER_CREATE}>Create trainer</Link>
            </Button>
          }
        />
      ) : (
        <>
          <TrainersTable trainers={trainers} />

          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total}{" "}
                trainers)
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
