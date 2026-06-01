import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import PageContainer from "@/components/common/PageContainer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import ProgramForm from "@/modules/programs/components/ProgramForm";
import { useCreateProgram } from "@/modules/programs/hooks/usePrograms";

export default function CreateProgramPage() {
  const navigate = useNavigate();
  const createMutation = useCreateProgram();

  const handleSubmit = (payload) => {
    createMutation.mutate(payload, {
      onSuccess: (program) => {
        navigate(ROUTES.PROGRAM_DETAIL.replace(":id", program._id), { replace: true });
      },
    });
  };

  return (
    <PageContainer
      title="Create program"
      description="Add a new training program"
      actions={
        <Button variant="outline" asChild>
          <Link to={ROUTES.PROGRAMS}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to programs
          </Link>
        </Button>
      }
    >
      <Card className="border-border/60">
        <CardHeader>
          <CardTitle>Program details</CardTitle>
          <CardDescription>Programs are the central entity for all operations in TOMS.</CardDescription>
        </CardHeader>
        <CardContent>
          <ProgramForm
            mode="create"
            onSubmit={handleSubmit}
            isLoading={createMutation.isPending}
            error={createMutation.error}
          />
        </CardContent>
      </Card>
    </PageContainer>
  );
}
