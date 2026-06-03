import { Link } from "react-router-dom";
import { Eye, MoreHorizontal, Pencil, Video } from "lucide-react";
import JoinMeetingButton from "@/modules/sessions/components/JoinMeetingButton";
import { isValidMeetingUrl } from "@/modules/sessions/utils/meetingLink";
import { ROUTES } from "@/constants/routes";
import { Button } from "@/components/ui/button";
import SessionStatusBadge from "@/modules/sessions/components/SessionStatusBadge";
import { formatSessionDateTimeIst } from "@/modules/sessions/constants/sessionLabels";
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

function getTrainerName(session) {
  const user = session.trainerId?.userId;
  if (!user) return "—";
  const primary = `${user.firstName} ${user.lastName}`.trim();
  const extra = session.secondaryTrainerIds?.length ?? 0;
  return extra ? `${primary} +${extra}` : primary;
}

export default function SessionsTable({ sessions, onEdit, showProgram = true }) {
  if (!sessions?.length) {
    return (
      <div className="rounded-lg border border-dashed bg-card p-12 text-center">
        <p className="text-sm font-medium">No sessions found</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Adjust filters or schedule a new session.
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
            {showProgram && <TableHead>Program</TableHead>}
            <TableHead>Schedule (IST)</TableHead>
            <TableHead>Trainer</TableHead>
            <TableHead>Room</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="hidden md:table-cell">Meeting</TableHead>
            <TableHead className="w-[70px] text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sessions.map((session) => (
            <TableRow key={session._id}>
              <TableCell className="font-mono text-xs text-muted-foreground">
                {session.sessionCode}
              </TableCell>
              {showProgram && (
                <TableCell>
                  <div className="font-medium">{session.programId?.programName}</div>
                  <div className="text-xs text-muted-foreground">
                    {session.clientId?.clientName}
                  </div>
                </TableCell>
              )}
              <TableCell className="text-sm">
                {formatSessionDateTimeIst(session.sessionDate, session.startTime)}
                <span className="text-muted-foreground"> – {session.endTime}</span>
              </TableCell>
              <TableCell className="text-sm">{getTrainerName(session)}</TableCell>
              <TableCell className="text-sm">
                {session.roomId?.roomName || "—"}
              </TableCell>
              <TableCell>
                <SessionStatusBadge status={session.status} />
              </TableCell>
              <TableCell className="hidden md:table-cell">
                {isValidMeetingUrl(session.meetingLink) ? (
                  <JoinMeetingButton url={session.meetingLink} size="sm" showBadge={false} />
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild>
                      <Link to={ROUTES.SESSION_DETAIL.replace(":id", session._id)}>
                        <Eye className="mr-2 h-4 w-4" />
                        View details
                      </Link>
                    </DropdownMenuItem>
                    {isValidMeetingUrl(session.meetingLink) && (
                      <DropdownMenuItem asChild>
                        <a
                          href={session.meetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Video className="mr-2 h-4 w-4" />
                          Join Meeting
                        </a>
                      </DropdownMenuItem>
                    )}
                    {onEdit && session.status === "scheduled" && (
                      <DropdownMenuItem onClick={() => onEdit(session)}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Edit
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
