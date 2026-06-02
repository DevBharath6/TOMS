import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, DoorOpen, Loader2, MapPin, Pencil, Users } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import RoomFormModal from "@/modules/rooms/components/RoomFormModal";
import {
  roomStatusLabels,
  roomStatusVariants,
  roomTypeLabels,
} from "@/modules/rooms/constants/roomLabels";
import { useRoom } from "@/modules/rooms/hooks/useRooms";

export default function RoomDetailsPage() {
  const { id } = useParams();
  const [editOpen, setEditOpen] = useState(false);
  const { data: room, isLoading, isError, error } = useRoom(id);

  if (isLoading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError || !room) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" asChild>
          <Link to={ROUTES.ROOMS}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to rooms
          </Link>
        </Button>
        <div className="rounded-md border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          {error?.message || "Room not found"}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link to={ROUTES.ROOMS} className="hover:text-foreground">
              Rooms
            </Link>
            <span>/</span>
            <span className="font-mono text-xs">{room.roomCode}</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{room.roomName}</h1>
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span>{roomTypeLabels[room.roomType]}</span>
            <Badge variant={roomStatusVariants[room.status] || "secondary"}>
              {roomStatusLabels[room.status]}
            </Badge>
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button variant="outline" asChild>
            <Link to={ROUTES.ROOMS}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Link>
          </Button>
          <Button onClick={() => setEditOpen(true)}>
            <Pencil className="mr-2 h-4 w-4" />
            Edit room
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="border-border/60 lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Room information</CardTitle>
            <CardDescription>Capacity, location, and notes</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="flex gap-3">
              <DoorOpen className="mt-0.5 h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Room code</p>
                <p className="font-mono text-sm">{room.roomCode}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Users className="mt-0.5 h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Capacity</p>
                <p className="text-sm">{room.capacity} participants</p>
              </div>
            </div>
            <div className="flex gap-3 sm:col-span-2">
              <MapPin className="mt-0.5 h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Location</p>
                <p className="text-sm">{room.location}</p>
              </div>
            </div>
            {room.description && (
              <div className="sm:col-span-2">
                <p className="text-xs text-muted-foreground">Description</p>
                <p className="mt-1 text-sm whitespace-pre-wrap">{room.description}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/60 border-dashed">
          <CardHeader>
            <CardTitle className="text-base">Availability</CardTitle>
            <CardDescription>Session scheduling uses this in Sprint 4</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>
              Rooms marked <span className="font-medium text-foreground">available</span> can be
              assigned to sessions. Maintenance and inactive rooms are excluded from scheduling.
            </p>
            <p className="text-xs">
              Usage history and session calendar will appear here in a future sprint.
            </p>
          </CardContent>
        </Card>
      </div>

      <RoomFormModal open={editOpen} onOpenChange={setEditOpen} mode="edit" room={room} />
    </div>
  );
}
