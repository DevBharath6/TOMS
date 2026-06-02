import { useState } from "react";
import { Plus } from "lucide-react";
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
import ClientsTable from "@/modules/clients/components/ClientsTable";
import ClientFormModal from "@/modules/clients/components/ClientFormModal";
import { useClients, useDeleteClient } from "@/modules/clients/hooks/useClients";

export default function ClientsListPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [status, setStatus] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [editClient, setEditClient] = useState(null);

  const filters = { page, limit: 10, search, status };
  const { data, isLoading, isError, error, refetch } = useClients(filters);
  const deleteMutation = useDeleteClient();

  const clients = data?.clients ?? [];
  const pagination = data?.pagination;

  const handleStatusChange = (value) => {
    setPage(1);
    setStatus(value === "all" ? "" : value);
  };

  const handleDelete = (client) => {
    if (!window.confirm(`Delete client "${client.clientName}"? This cannot be undone.`)) {
      return;
    }
    deleteMutation.mutate(client._id);
  };

  return (
    <PageContainer
      title="Clients"
      description="Manage client accounts and coordinators"
      actions={
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          Create client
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
        searchPlaceholder="Search clients…"
        filters={
          <Select value={status || "all"} onValueChange={handleStatusChange}>
            <SelectTrigger className="w-full sm:w-[160px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        }
      />

      {isLoading ? (
        <ListPageSkeleton />
      ) : isError ? (
        <ErrorState message={error?.message} onRetry={() => refetch()} />
      ) : clients.length === 0 ? (
        <EmptyState
          title="No clients found"
          description="Create a client to link programs and coordinators."
          action={<Button onClick={() => setCreateOpen(true)}>Create client</Button>}
        />
      ) : (
        <>
          <ClientsTable
            clients={clients}
            onEdit={setEditClient}
            onDelete={handleDelete}
            isDeleting={deleteMutation.isPending}
          />

          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} clients)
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

      <ClientFormModal open={createOpen} onOpenChange={setCreateOpen} mode="create" />

      <ClientFormModal
        open={Boolean(editClient)}
        onOpenChange={(open) => !open && setEditClient(null)}
        mode="edit"
        client={editClient}
      />
    </PageContainer>
  );
}
