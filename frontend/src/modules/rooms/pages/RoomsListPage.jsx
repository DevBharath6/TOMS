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
import RoomsTable from "@/modules/rooms/components/RoomsTable";
import RoomFormModal from "@/modules/rooms/components/RoomFormModal";
import {
  roomStatuses,
  roomStatusLabels,
  roomTypes,
  roomTypeLabels,
} from "@/modules/rooms/constants/roomLabels";
import { useDeleteRoom, useRooms } from "@/modules/rooms/hooks/useRooms";

export default function RoomsListPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [status, setStatus] = useState("");
  const [roomType, setRoomType] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [editRoom, setEditRoom] = useState(null);

  const filters = { page, limit: 10, search, status, roomType };
  const { data, isLoading, isError, error, refetch } = useRooms(filters);
  const deleteMutation = useDeleteRoom();

  const rooms = data?.rooms ?? [];
  const pagination = data?.pagination;

  const handleStatusChange = (value) => {
    setPage(1);
    setStatus(value === "all" ? "" : value);
  };

  const handleRoomTypeChange = (value) => {
    setPage(1);
    setRoomType(value === "all" ? "" : value);
  };

  const handleDelete = (room) => {
    if (!window.confirm(`Delete room "${room.roomName}"? This cannot be undone.`)) {
      return;
    }
    deleteMutation.mutate(room._id);
  };

  return (
    <PageContainer
      title="Rooms"
      description="Manage physical and virtual training spaces"
      actions={
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          Create room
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
        searchPlaceholder="Search by name, code, location…"
        filters={
        <div className="flex flex-col gap-2 sm:flex-row">
          <Select value={roomType || "all"} onValueChange={handleRoomTypeChange}>
            <SelectTrigger className="w-full sm:w-[160px]">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              {roomTypes.map((type) => (
                <SelectItem key={type} value={type}>
                  {roomTypeLabels[type]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={status || "all"} onValueChange={handleStatusChange}>
            <SelectTrigger className="w-full sm:w-[160px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {roomStatuses.map((s) => (
                <SelectItem key={s} value={s}>
                  {roomStatusLabels[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        }
      />

      {isLoading ? (
        <ListPageSkeleton />
      ) : isError ? (
        <ErrorState message={error?.message} onRetry={() => refetch()} />
      ) : rooms.length === 0 ? (
        <EmptyState
          title="No rooms found"
          description="Create a room for physical or virtual delivery."
          action={<Button onClick={() => setCreateOpen(true)}>Create room</Button>}
        />
      ) : (
        <>
          <RoomsTable
            rooms={rooms}
            onEdit={setEditRoom}
            onDelete={handleDelete}
            isDeleting={deleteMutation.isPending}
          />

          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} rooms)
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

      <RoomFormModal open={createOpen} onOpenChange={setCreateOpen} mode="create" />

      <RoomFormModal
        open={Boolean(editRoom)}
        onOpenChange={(open) => !open && setEditRoom(null)}
        mode="edit"
        room={editRoom}
      />
    </PageContainer>
  );
}
