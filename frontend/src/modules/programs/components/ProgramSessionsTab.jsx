import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import SessionsTable from "@/modules/sessions/components/SessionsTable";
import { useSessions } from "@/modules/sessions/hooks/useSessions";

export default function ProgramSessionsTab({ programId }) {
  const { data, isLoading } = useSessions(
    { page: 1, limit: 50, programId },
    { enabled: Boolean(programId) }
  );

  const sessions = data?.sessions ?? [];

  return (
    <Card className="border-border/60">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-base">Program sessions</CardTitle>
          <CardDescription>Delivery schedule for this program (IST)</CardDescription>
        </div>
        <Button size="sm" asChild>
          <Link to={`${ROUTES.SESSION_CREATE}?programId=${programId}`}>
            <Plus className="mr-2 h-4 w-4" />
            Schedule
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading sessions…</p>
        ) : (
          <SessionsTable sessions={sessions} showProgram={false} />
        )}
      </CardContent>
    </Card>
  );
}
