import { useEffect, useState } from "react";
import UnsavedChangesDialog from "@/components/common/UnsavedChangesDialog";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import {
  createRoomDefaults,
  createRoomSchema,
  updateRoomDefaults,
  updateRoomSchema,
} from "@/modules/rooms/validations/roomSchema";
import {
  roomStatuses,
  roomStatusLabels,
  roomTypes,
  roomTypeLabels,
} from "@/modules/rooms/constants/roomLabels";
import { useCreateRoom, useUpdateRoom } from "@/modules/rooms/hooks/useRooms";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function RoomFormModal({ open, onOpenChange, mode = "create", room = null }) {
  const isEdit = mode === "edit";
  const createMutation = useCreateRoom();
  const updateMutation = useUpdateRoom();
  const isLoading = createMutation.isPending || updateMutation.isPending;

  const form = useForm({
    resolver: zodResolver(isEdit ? updateRoomSchema : createRoomSchema),
    defaultValues: isEdit ? updateRoomDefaults : createRoomDefaults,
  });

  const roomType = form.watch("roomType");
  const [pendingClose, setPendingClose] = useState(false);
  const isDirty = open && form.formState.isDirty;
  const { isBlocked, confirmLeave, cancelLeave } = useUnsavedChangesGuard(isDirty);

  const handleOpenChange = (next) => {
    if (!next && isDirty) {
      setPendingClose(true);
      return;
    }
    onOpenChange(next);
  };

  const confirmClose = () => {
    setPendingClose(false);
    form.reset(isEdit ? updateRoomDefaults : createRoomDefaults);
    onOpenChange(false);
    cancelLeave();
  };

  useEffect(() => {
    if (!open) return;

    if (isEdit && room) {
      form.reset({
        roomName: room.roomName || "",
        roomType: room.roomType || "physical",
        capacity: room.capacity ?? 20,
        location: room.location || "",
        status: room.status || "available",
        description: room.description || "",
      });
    } else {
      form.reset(createRoomDefaults);
    }
  }, [open, isEdit, room, form]);

  const onSubmit = (values) => {
    const payload = {
      roomName: values.roomName,
      roomType: values.roomType,
      capacity: values.capacity,
      location: values.location,
      status: values.status,
      description: values.description || "",
    };

    const onSuccess = () => {
      form.reset(isEdit ? updateRoomDefaults : createRoomDefaults);
      onOpenChange(false);
    };

    if (isEdit) {
      updateMutation.mutate({ id: room._id, payload }, { onSuccess });
    } else {
      createMutation.mutate(payload, { onSuccess });
    }
  };

  const mutationError = createMutation.error || updateMutation.error;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit room" : "Create room"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? `Update ${room?.roomCode} — room code cannot be changed.`
              : "Add a physical or virtual training space. A room code is assigned automatically."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {mutationError && (
              <div className="rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {mutationError.message}
              </div>
            )}

            {isEdit && room?.roomCode && (
              <div className="rounded-md border bg-muted/40 px-3 py-2">
                <p className="text-xs text-muted-foreground">Room code</p>
                <p className="font-mono text-sm font-medium">{room.roomCode}</p>
              </div>
            )}

            <FormField
              control={form.control}
              name="roomName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Room name</FormLabel>
                  <FormControl>
                    <Input placeholder="Conference Room A" disabled={isLoading} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="roomType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Room type</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={isLoading}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {roomTypes.map((type) => (
                          <SelectItem key={type} value={type}>
                            {roomTypeLabels[type]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="capacity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Capacity</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1}
                        step={1}
                        disabled={isLoading}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={
                        roomType === "virtual"
                          ? "e.g. Microsoft Teams, Zoom"
                          : "e.g. Floor 2, Hyderabad campus"
                      }
                      disabled={isLoading}
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    {roomType === "virtual"
                      ? "Meeting platform or virtual room label"
                      : "Building, floor, or campus"}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value} disabled={isLoading}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {roomStatuses.map((status) => (
                        <SelectItem key={status} value={status}>
                          {roomStatusLabels[status]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Equipment, access notes, booking rules..."
                      className="resize-none"
                      disabled={isLoading}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                {isEdit ? "Save changes" : "Create room"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>

      <UnsavedChangesDialog
        open={isBlocked || pendingClose}
        onStay={() => {
          setPendingClose(false);
          cancelLeave();
        }}
        onLeave={() => {
          if (pendingClose) {
            confirmClose();
          } else {
            confirmLeave();
          }
        }}
      />
    </Dialog>
  );
}
