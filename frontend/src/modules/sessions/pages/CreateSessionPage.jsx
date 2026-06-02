import { useNavigate, useSearchParams } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import PageContainer from "@/components/common/PageContainer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import SessionForm from "@/modules/sessions/components/SessionForm";
import { useCreateSession } from "@/modules/sessions/hooks/useSessions";

export default function CreateSessionPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const defaultProgramId = searchParams.get("programId") || "";
  const createMutation = useCreateSession();

  const handleSubmit = (payload) => {
    createMutation.mutate(payload, {
      onSuccess: (session) => {
        navigate(ROUTES.SESSION_DETAIL.replace(":id", session._id));
      },
    });
  };

  return (
    <PageContainer title="Schedule session" description="Create a new training session (IST)">
      <Card className="border-border/60">
        <CardHeader>
          <CardTitle className="text-base">Session details</CardTitle>
        </CardHeader>
        <CardContent>
          <SessionForm
            mode="create"
            defaultProgramId={defaultProgramId}
            onSubmit={handleSubmit}
            isLoading={createMutation.isPending}
            error={createMutation.error}
          />
        </CardContent>
      </Card>
    </PageContainer>
  );
}
