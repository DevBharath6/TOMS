import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function RejectLeaveDialog({ open, onOpenChange, onConfirm, isLoading }) {
  const [remarks, setRemarks] = useState("");

  const handleConfirm = () => {
    if (!remarks.trim()) return;
    onConfirm(remarks.trim());
    setRemarks("");
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setRemarks("");
        onOpenChange(next);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reject leave request</DialogTitle>
        </DialogHeader>
        <div className="space-y-2">
          <Label htmlFor="rejectionRemarks">Rejection remarks</Label>
          <Textarea
            id="rejectionRemarks"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Reason for rejection…"
            rows={4}
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            disabled={!remarks.trim() || isLoading}
            onClick={handleConfirm}
          >
            Reject
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
