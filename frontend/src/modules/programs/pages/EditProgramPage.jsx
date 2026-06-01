import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import PageContainer from "@/components/common/PageContainer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import ProgramForm from "@/modules/programs/components/ProgramForm";
import { useProgram, useUpdateProgram } from "@/modules/programs/hooks/usePrograms";

export default function EditProgramPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: program, isLoading, isError, error } = useProgram(id);
  const updateMutation = useUpdateProgram();

  const handleSubmit = (payload) => {
    updateMutation.mutate(
      { id, payload },
      {
        onSuccess: () => {
          navigate(ROUTES.PROGRAM_DETAIL.replace(":id", id), { replace: true });
        },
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

  if (isError || !program) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" asChild>
          <Link to={ROUTES.PROGRAMS}>Back to programs</Link>
        </Button>
        <div className="rounded-md border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          {error?.message || "Program not found"}
        </div>
      </div>
    );
  }

  return (
    <PageContainer
      title={`Edit: ${program.programName}`}
      description={program.programCode}
      actions={
        <Button variant="outline" asChild>
          <Link to={ROUTES.PROGRAM_DETAIL.replace(":id", id)}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to program
          </Link>
        </Button>
      }
    >
      <Card className="border-border/60">
        <CardHeader>
          <CardTitle>Update program</CardTitle>
          <CardDescription>Modify program configuration and status.</CardDescription>
        </CardHeader>
        <CardContent>
          <ProgramForm
            mode="edit"
            program={program}
            onSubmit={handleSubmit}
            isLoading={updateMutation.isPending}
            error={updateMutation.error}
          />
        </CardContent>
      </Card>
    </PageContainer>
  );
}
