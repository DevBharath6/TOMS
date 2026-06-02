import { Link } from "react-router-dom";
import { Eye, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { ROLES } from "@/constants/roles";
import { useAuth } from "@/context/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  roomStatusLabels,
  roomStatusVariants,
  roomTypeLabels,
} from "@/modules/rooms/constants/roomLabels";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function RoomsTable({ rooms, onEdit, onDelete, isDeleting }) {
  const { user } = useAuth();
  const canDelete = user?.role === ROLES.SUPER_ADMIN;

  if (!rooms?.length) {
    return (
      <div className="rounded-lg border border-dashed bg-card p-12 text-center">
        <p className="text-sm font-medium">No rooms found</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Try adjusting your filters or create a new room.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Code</TableHead>
            <TableHead>Room</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Capacity</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-[70px] text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rooms.map((room) => (
            <TableRow key={room._id}>
              <TableCell className="font-mono text-xs text-muted-foreground">
                {room.roomCode}
              </TableCell>
              <TableCell>
                <Link
                  to={ROUTES.ROOM_DETAIL.replace(":id", room._id)}
                  className="font-medium hover:underline"
                >
                  {room.roomName}
                </Link>
              </TableCell>
              <TableCell className="capitalize">{roomTypeLabels[room.roomType]}</TableCell>
              <TableCell>{room.capacity}</TableCell>
              <TableCell className="max-w-[180px] truncate">{room.location}</TableCell>
              <TableCell>
                <Badge variant={roomStatusVariants[room.status] || "secondary"}>
                  {roomStatusLabels[room.status] || room.status}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="h-4 w-4" />
                      <span className="sr-only">Actions</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild>
                      <Link to={ROUTES.ROOM_DETAIL.replace(":id", room._id)}>
                        <Eye className="mr-2 h-4 w-4" />
                        View details
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onEdit(room)}>
                      <Pencil className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>
                    {canDelete && (
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onClick={() => onDelete(room)}
                        disabled={isDeleting}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
