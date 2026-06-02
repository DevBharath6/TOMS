import { Link } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import JoinMeetingButton from "@/modules/sessions/components/JoinMeetingButton";
import SessionStatusBadge from "@/modules/sessions/components/SessionStatusBadge";

export default function SessionEventSheet({ event, open, onOpenChange }) {
  if (!event) return null;

  const props = event.extendedProps || {};

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="pr-8">{event.title}</SheetTitle>
          <SheetDescription>{props.sessionCode}</SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-4 text-sm">
          <div>
            <p className="text-xs text-muted-foreground">Status</p>
            <SessionStatusBadge status={props.status} />
          </div>
          {props.trainerName && (
            <div>
              <p className="text-xs text-muted-foreground">Trainer</p>
              <p>{props.trainerName}</p>
            </div>
          )}
          {props.roomName && (
            <div>
              <p className="text-xs text-muted-foreground">Room</p>
              <p>{props.roomName}</p>
            </div>
          )}
          {props.topicCovered && (
            <div>
              <p className="text-xs text-muted-foreground">Topic</p>
              <p>{props.topicCovered}</p>
            </div>
          )}

          {props.meetingLink && (
            <div>
              <p className="mb-2 text-xs text-muted-foreground">Online meeting</p>
              <JoinMeetingButton url={props.meetingLink} size="sm" />
            </div>
          )}

          <div className="flex flex-col gap-2 pt-4">
            <Button asChild>
              <Link to={ROUTES.SESSION_DETAIL.replace(":id", event.id)}>View session details</Link>
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
