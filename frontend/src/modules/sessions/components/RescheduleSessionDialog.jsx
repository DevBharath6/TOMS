import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const toDateInput = (date) => {
  if (!date) return "";
  return new Date(date).toISOString().split("T")[0];
};

export default function RescheduleSessionDialog({
  open,
  onOpenChange,
  session,
  onConfirm,
  isLoading,
}) {
  const [sessionDate, setSessionDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [rescheduleReason, setRescheduleReason] = useState("");

  useEffect(() => {
    if (!session || !open) return;
    setSessionDate(toDateInput(session.sessionDate));
    setStartTime(session.startTime || "");
    setEndTime(session.endTime || "");
    setRescheduleReason("");
  }, [session, open]);

  const handleSubmit = () => {
    if (!rescheduleReason.trim()) return;
    onConfirm({
      programId: session.programId?._id ?? session.programId,
      trainerId: session.trainerId?._id ?? session.trainerId,
      secondaryTrainerIds: (session.secondaryTrainerIds || []).map((t) => t._id || t),
      roomId: session.roomId?._id ?? session.roomId ?? "",
      deliveryMode: session.deliveryMode,
      sessionDate,
      startTime,
      endTime,
      rescheduleReason: rescheduleReason.trim(),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Reschedule session</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="reschedule-date">Date</Label>
            <Input
              id="reschedule-date"
              type="date"
              value={sessionDate}
              onChange={(e) => setSessionDate(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="reschedule-start">Start</Label>
              <Input
                id="reschedule-start"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reschedule-end">End</Label>
              <Input
                id="reschedule-end"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="reschedule-reason">Reason</Label>
            <Textarea
              id="reschedule-reason"
              rows={3}
              value={rescheduleReason}
              onChange={(e) => setRescheduleReason(e.target.value)}
              placeholder="Required"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!rescheduleReason.trim() || isLoading}
          >
            {isLoading ? "Rescheduling…" : "Reschedule"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
