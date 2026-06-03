import { useState } from "react";
import { toast } from "sonner";
import ConfirmActionDialog from "@/components/common/ConfirmActionDialog";
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  normalizeProgramStatusLabel,
} from "@/modules/programs/constants/programLabels";
import {
  useActivateProgram,
  useArchiveProgram,
  useCompleteProgram,
  useHoldProgram,
  useRestoreProgram,
} from "@/modules/programs/hooks/usePrograms";
import { fetchProgramLifecyclePreview } from "@/modules/programs/services/programService";

export default function ProgramLifecycleMenu({ programId, status, onDone }) {
  const normalized = normalizeProgramStatusLabel(status);
  const [pending, setPending] = useState(null);
  const [warning, setWarning] = useState("");

  const activateMutation = useActivateProgram();
  const holdMutation = useHoldProgram();
  const completeMutation = useCompleteProgram();
  const archiveMutation = useArchiveProgram();
  const restoreMutation = useRestoreProgram();

  const isLoading =
    activateMutation.isPending ||
    holdMutation.isPending ||
    completeMutation.isPending ||
    archiveMutation.isPending ||
    restoreMutation.isPending;

  const run = async (action, reason, extra = {}) => {
    const mutations = {
      activate: activateMutation,
      hold: holdMutation,
      complete: completeMutation,
      archive: archiveMutation,
      restore: restoreMutation,
    };
    const m = mutations[action];
    try {
      await m.mutateAsync({ id: programId, body: { reason, ...extra } });
      const labels = {
        activate: "Program activated",
        hold: "Program placed on hold",
        complete: "Program completed",
        archive: "Program archived",
        restore: "Program restored",
      };
      toast.success(labels[action] || "Program updated");
      setPending(null);
      onDone?.();
    } catch (err) {
      if (err.status === 409 && err.data?.requiresConfirmation && action === "archive") {
        setWarning(
          `This program has ${err.data.futureScheduledSessions} future scheduled session(s). Confirm to archive anyway.`
        );
        setPending({ action: "archive", needsConfirm: true });
        return;
      }
      toast.error(err.message || "Action failed");
    }
  };

  const openAction = async (action) => {
    if (action === "archive") {
      try {
        const preview = await fetchProgramLifecyclePreview(programId, "archive");
        if (preview.requiresConfirmation) {
          setWarning(
            `This program has ${preview.futureScheduledSessions} future scheduled session(s).`
          );
          setPending({ action: "archive", needsConfirm: true });
          return;
        }
      } catch (err) {
        toast.error(err.message || "Could not load preview");
        return;
      }
    }
    setWarning("");
    setPending({ action, needsConfirm: false });
  };

  const dialogCopy = {
    activate: {
      title: "Activate program",
      description: "Program will become active and available for scheduling.",
      confirmLabel: "Activate",
    },
    hold: {
      title: "Place program on hold",
      description: "Scheduling may be paused while on hold.",
      confirmLabel: "Place on hold",
    },
    complete: {
      title: "Complete program",
      description: "Mark the program as completed.",
      confirmLabel: "Complete",
    },
    archive: {
      title: "Archive program",
      description: "Archived programs are hidden from default lists.",
      confirmLabel: "Archive",
      variant: "destructive",
    },
    restore: {
      title: "Restore program",
      description: "Restore this program from archived state.",
      confirmLabel: "Restore",
    },
  };

  const copy = pending ? dialogCopy[pending.action] : null;

  return (
    <>
      {normalized === "draft" && (
        <DropdownMenuItem onClick={() => openAction("activate")}>Activate</DropdownMenuItem>
      )}
      {normalized === "on_hold" && (
        <DropdownMenuItem onClick={() => openAction("activate")}>Resume (activate)</DropdownMenuItem>
      )}
      {normalized === "active" && (
        <>
          <DropdownMenuItem onClick={() => openAction("hold")}>Place on hold</DropdownMenuItem>
          <DropdownMenuItem onClick={() => openAction("complete")}>Mark completed</DropdownMenuItem>
        </>
      )}
      {["active", "on_hold", "draft", "completed"].includes(normalized) && (
        <>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onClick={() => openAction("archive")}
          >
            Archive
          </DropdownMenuItem>
        </>
      )}
      {normalized === "archived" && (
        <DropdownMenuItem onClick={() => openAction("restore")}>Restore</DropdownMenuItem>
      )}

      {copy && (
        <ConfirmActionDialog
          open={Boolean(pending)}
          onOpenChange={(open) => !open && setPending(null)}
          title={copy.title}
          description={copy.description}
          confirmLabel={copy.confirmLabel}
          variant={copy.variant}
          warning={warning}
          showReason
          isLoading={isLoading}
          onConfirm={(reason) =>
            run(
              pending.action,
              reason,
              pending.action === "archive" && pending.needsConfirm
                ? { confirmFutureSessions: true }
                : {}
            )
          }
        />
      )}
    </>
  );
}
