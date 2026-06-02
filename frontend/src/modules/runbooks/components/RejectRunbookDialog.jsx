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

export default function RejectRunbookDialog({ open, onOpenChange, onConfirm, isLoading }) {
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
          <DialogTitle>Reject runbook</DialogTitle>
        </DialogHeader>
        <div className="space-y-2">
          <Label htmlFor="runbookRejectRemarks">Rejection remarks</Label>
          <Textarea
            id="runbookRejectRemarks"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            rows={4}
            placeholder="Reason for rejection…"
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
            Reject runbook
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
