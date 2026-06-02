import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle, Loader2, Pencil, XCircle } from "lucide-react";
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
  useCancelSession,
  useCompleteSession,
  useSession,
  useUpdateSessionNotes,
} from "@/modules/sessions/hooks/useSessions";

export default function SessionDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [notesDraft, setNotesDraft] = useState("");
  const [notesEditing, setNotesEditing] = useState(false);

  const { data: session, isLoading, isError, error } = useSession(id);
  const completeMutation = useCompleteSession();
  const cancelMutation = useCancelSession();
  const notesMutation = useUpdateSessionNotes();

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
  const canCancel = isOps && ["scheduled", "completed"].includes(session.status);
  const canEditNotes = ["scheduled", "completed"].includes(session.status);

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
          {canCancel && (
            <Button
              variant="destructive"
              onClick={() => {
                const reason = window.prompt("Cancellation reason (optional):");
                if (reason === null) return;
                cancelMutation.mutate({ id, reason });
              }}
              disabled={cancelMutation.isPending}
            >
              <XCircle className="mr-2 h-4 w-4" />
              Cancel
            </Button>
          )}
        </div>
      </div>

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
              <p className="text-xs text-muted-foreground">Trainer</p>
              <p>
                {session.trainerId?.userId
                  ? `${session.trainerId.userId.firstName} ${session.trainerId.userId.lastName}`
                  : "—"}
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
