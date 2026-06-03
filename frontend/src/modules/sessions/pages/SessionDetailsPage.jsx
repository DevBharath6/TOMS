import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { ArrowLeft, Archive, CheckCircle, Loader2, Pencil, RotateCcw, XCircle } from "lucide-react";
import ConfirmActionDialog from "@/components/common/ConfirmActionDialog";
import RescheduleSessionDialog from "@/modules/sessions/components/RescheduleSessionDialog";
import { ROUTES } from "@/constants/routes";
import { ROLES } from "@/constants/roles";
import { useAuth } from "@/context/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import JoinMeetingButton from "@/modules/sessions/components/JoinMeetingButton";
import SessionStatusBadge from "@/modules/sessions/components/SessionStatusBadge";
import {
  attendanceStatusLabels,
  deliveryModeLabels,
  formatSessionDateTimeIst,
  SYSTEM_TIMEZONE_LABEL,
} from "@/modules/sessions/constants/sessionLabels";
import {
  useArchiveSession,
  useCancelSession,
  useCompleteSession,
  useRescheduleSession,
  useRestoreSession,
  useSession,
  useUpdateSessionNotes,
} from "@/modules/sessions/hooks/useSessions";
import { fetchSessionArchivePreview } from "@/modules/sessions/services/sessionService";

export default function SessionDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [notesDraft, setNotesDraft] = useState("");
  const [notesEditing, setNotesEditing] = useState(false);

  const { data: session, isLoading, isError, error } = useSession(id);
  const completeMutation = useCompleteSession();
  const cancelMutation = useCancelSession();
  const archiveMutation = useArchiveSession();
  const restoreMutation = useRestoreSession();
  const rescheduleMutation = useRescheduleSession();
  const notesMutation = useUpdateSessionNotes();

  const [cancelOpen, setCancelOpen] = useState(false);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [restoreOpen, setRestoreOpen] = useState(false);
  const [archiveWarning, setArchiveWarning] = useState("");
  const [archiveNeedsConfirm, setArchiveNeedsConfirm] = useState(false);

  const isOps = user?.role === ROLES.SUPER_ADMIN || user?.role === ROLES.OPERATIONS;
  const isTrainer = user?.role === ROLES.TRAINER;

  if (isLoading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError || !session) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" asChild>
          <Link to={isTrainer ? ROUTES.MY_SESSIONS : ROUTES.SESSIONS}>Back</Link>
        </Button>
        <p className="text-sm text-destructive">{error?.message || "Session not found"}</p>
      </div>
    );
  }

  const canComplete = session.status === "scheduled";
  const canEdit = isOps && session.status === "scheduled";
  const canCancel = isOps && ["scheduled", "completed"].includes(session.status) && !session.isArchived;
  const canReschedule = isOps && session.status === "scheduled" && !session.isArchived;
  const canArchive = isOps && !session.isArchived;
  const canRestore = isOps && session.isArchived;
  const canEditNotes = ["scheduled", "completed"].includes(session.status);

  const openArchiveDialog = async () => {
    try {
      const preview = await fetchSessionArchivePreview(id);
      if (preview.requiresConfirmation) {
        const parts = [];
        if (preview.isFutureScheduled) parts.push("this session is scheduled in the future");
        if (preview.futureScheduledSessionsOnProgram > 0) {
          parts.push(
            `${preview.futureScheduledSessionsOnProgram} other future session(s) exist on this program`
          );
        }
        setArchiveWarning(parts.join("; ") + ".");
        setArchiveNeedsConfirm(true);
      } else {
        setArchiveWarning("");
        setArchiveNeedsConfirm(false);
      }
      setArchiveOpen(true);
    } catch (err) {
      toast.error(err.message || "Could not load archive preview");
    }
  };

  const handleSaveNotes = () => {
    notesMutation.mutate(
      { id, notes: notesDraft },
      {
        onSuccess: () => setNotesEditing(false),
      }
    );
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link to={isTrainer ? ROUTES.MY_SESSIONS : ROUTES.SESSIONS} className="hover:text-foreground">
              Sessions
            </Link>
            <span>/</span>
            <span className="font-mono text-xs">{session.sessionCode}</span>
          </div>
          <h1 className="mt-1 text-2xl font-semibold">{session.topicCovered || "Training session"}</h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            {session.programId?.programName}
            <SessionStatusBadge status={session.status} />
            <Badge variant="outline">{deliveryModeLabels[session.deliveryMode]}</Badge>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild>
            <Link to={isTrainer ? ROUTES.MY_SESSIONS : ROUTES.SESSIONS}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Link>
          </Button>
          {canEdit && (
            <Button variant="outline" asChild>
              <Link to={ROUTES.SESSION_EDIT.replace(":id", session._id)}>
                <Pencil className="mr-2 h-4 w-4" />
                Edit
              </Link>
            </Button>
          )}
          {canComplete && (
            <Button
              onClick={() => completeMutation.mutate({ id })}
              disabled={completeMutation.isPending}
            >
              <CheckCircle className="mr-2 h-4 w-4" />
              Mark complete
            </Button>
          )}
          {canReschedule && (
            <Button variant="outline" onClick={() => setRescheduleOpen(true)}>
              <RotateCcw className="mr-2 h-4 w-4" />
              Reschedule
            </Button>
          )}
          {canCancel && (
            <Button variant="destructive" onClick={() => setCancelOpen(true)} disabled={cancelMutation.isPending}>
              <XCircle className="mr-2 h-4 w-4" />
              Cancel
            </Button>
          )}
          {canArchive && (
            <Button variant="outline" onClick={openArchiveDialog}>
              <Archive className="mr-2 h-4 w-4" />
              Archive
            </Button>
          )}
          {canRestore && (
            <Button variant="outline" onClick={() => setRestoreOpen(true)}>
              <RotateCcw className="mr-2 h-4 w-4" />
              Restore
            </Button>
          )}
        </div>
      </div>

      <ConfirmActionDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Cancel session"
        description="The session will be marked as cancelled. This can affect program progress."
        confirmLabel="Cancel session"
        variant="destructive"
        showReason
        reasonLabel="Cancellation reason (optional)"
        isLoading={cancelMutation.isPending}
        onConfirm={(reason) =>
          cancelMutation.mutate(
            { id, reason },
            {
              onSuccess: () => {
                toast.success("Session cancelled");
                setCancelOpen(false);
              },
              onError: (err) => toast.error(err.message),
            }
          )
        }
      />

      <RescheduleSessionDialog
        open={rescheduleOpen}
        onOpenChange={setRescheduleOpen}
        session={session}
        isLoading={rescheduleMutation.isPending}
        onConfirm={(payload) =>
          rescheduleMutation.mutate(
            { id, payload },
            {
              onSuccess: () => {
                toast.success("Session rescheduled");
                setRescheduleOpen(false);
              },
              onError: (err) => toast.error(err.message),
            }
          )
        }
      />

      <ConfirmActionDialog
        open={archiveOpen}
        onOpenChange={setArchiveOpen}
        title="Archive session"
        description="Archived sessions are hidden from lists and calendar."
        confirmLabel="Archive"
        variant="destructive"
        warning={archiveWarning}
        showReason
        isLoading={archiveMutation.isPending}
        onConfirm={(reason) =>
          archiveMutation.mutate(
            {
              id,
              reason,
              confirmFutureSessions: archiveNeedsConfirm,
            },
            {
              onSuccess: () => {
                toast.success("Session archived");
                setArchiveOpen(false);
              },
              onError: (err) => {
                if (err.status === 409 && err.data?.requiresConfirmation) {
                  setArchiveWarning(
                    "Future scheduled sessions exist on this program. Confirm to proceed."
                  );
                  setArchiveNeedsConfirm(true);
                  return;
                }
                toast.error(err.message);
              },
            }
          )
        }
      />

      <ConfirmActionDialog
        open={restoreOpen}
        onOpenChange={setRestoreOpen}
        title="Restore session"
        description="This session will appear in lists and calendar again."
        confirmLabel="Restore"
        showReason
        isLoading={restoreMutation.isPending}
        onConfirm={(reason) =>
          restoreMutation.mutate(
            { id, reason },
            {
              onSuccess: () => {
                toast.success("Session restored");
                setRestoreOpen(false);
              },
              onError: (err) => toast.error(err.message),
            }
          )
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="border-border/60 lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Schedule</CardTitle>
            <p className="text-xs text-muted-foreground">{SYSTEM_TIMEZONE_LABEL}</p>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2 text-sm">
            <div>
              <p className="text-xs text-muted-foreground">When</p>
              <p className="font-medium">
                {formatSessionDateTimeIst(session.sessionDate, session.startTime)} –{" "}
                {session.endTime}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Duration</p>
              <p>{session.durationHours} hours</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Trainers</p>
              <p>
                {session.trainerId?.userId
                  ? `${session.trainerId.userId.firstName} ${session.trainerId.userId.lastName}`
                  : "—"}
                {(session.secondaryTrainerIds?.length ?? 0) > 0 && (
                  <span className="block text-xs text-muted-foreground">
                    +{" "}
                    {session.secondaryTrainerIds
                      .map((t) =>
                        t.userId
                          ? `${t.userId.firstName} ${t.userId.lastName || ""}`.trim()
                          : ""
                      )
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                )}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Room</p>
              <p>{session.roomId?.roomName || "—"}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Client</p>
              <p>{session.clientId?.clientName}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Attendance</p>
              <p>{attendanceStatusLabels[session.attendanceStatus]}</p>
            </div>
            {session.meetingLink && (
              <div className="sm:col-span-2">
                <p className="mb-2 text-xs text-muted-foreground">Online meeting</p>
                <JoinMeetingButton url={session.meetingLink} />
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Notes</CardTitle>
            {canEditNotes && !notesEditing && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setNotesDraft(session.notes || "");
                  setNotesEditing(true);
                }}
              >
                Edit
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {notesEditing ? (
              <div className="space-y-2">
                <Textarea
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  className="resize-none"
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={handleSaveNotes} disabled={notesMutation.isPending}>
                    Save
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setNotesEditing(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                {session.notes || "No notes yet."}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {session.rescheduleReason && (
        <Card className="border-border/60 border-dashed">
          <CardHeader>
            <CardTitle className="text-base">Reschedule history</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            <p>{session.rescheduleReason}</p>
            {session.originalSessionDate && (
              <p className="mt-2">
                Originally:{" "}
                {formatSessionDateTimeIst(session.originalSessionDate, session.originalStartTime)}
              </p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
