import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import PageContainer from "@/components/common/PageContainer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import SessionForm from "@/modules/sessions/components/SessionForm";
import { useSession, useUpdateSession } from "@/modules/sessions/hooks/useSessions";

export default function EditSessionPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: session, isLoading, isError, error } = useSession(id);
  const updateMutation = useUpdateSession();

  const handleSubmit = (payload) => {
    updateMutation.mutate(
      { id, payload },
      {
        onSuccess: () => navigate(ROUTES.SESSION_DETAIL.replace(":id", id)),
      }
    );
  };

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
          <Link to={ROUTES.SESSIONS}>Back to sessions</Link>
        </Button>
        <p className="text-sm text-destructive">{error?.message || "Session not found"}</p>
      </div>
    );
  }

  if (session.status !== "scheduled") {
    return (
      <div className="space-y-4">
        <Button variant="ghost" asChild>
          <Link to={ROUTES.SESSION_DETAIL.replace(":id", id)}>Back</Link>
        </Button>
        <p className="text-sm text-muted-foreground">Only scheduled sessions can be edited.</p>
      </div>
    );
  }

  return (
    <PageContainer title={`Edit ${session.sessionCode}`} description={session.programId?.programName}>
      <Button variant="outline" asChild className="mb-4">
        <Link to={ROUTES.SESSION_DETAIL.replace(":id", id)}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Link>
      </Button>
      <Card className="border-border/60">
        <CardHeader>
          <CardTitle className="text-base">Update session</CardTitle>
        </CardHeader>
        <CardContent>
          <SessionForm
            mode="edit"
            session={session}
            onSubmit={handleSubmit}
            isLoading={updateMutation.isPending}
            error={updateMutation.error}
          />
        </CardContent>
      </Card>
    </PageContainer>
  );
}
