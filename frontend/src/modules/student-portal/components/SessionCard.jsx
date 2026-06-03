import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function SessionCard({ session }) {
  return (
    <Card>
      <CardContent className="space-y-2 p-4">
        <p className="font-medium">{session.topicCovered || session.sessionCode}</p>
        <p className="text-sm text-muted-foreground">
          {new Date(session.sessionDate).toLocaleDateString()} · {session.startTime}–{session.endTime}
        </p>
        {session.trainers?.length > 0 && (
          <p className="text-xs text-muted-foreground">Trainers: {session.trainers.join(", ")}</p>
        )}
        {session.meetingLink && (
          <Button size="sm" asChild>
            <a href={session.meetingLink} target="_blank" rel="noopener noreferrer">
              Join session
              <ExternalLink className="ml-2 h-4 w-4" />
            </a>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
