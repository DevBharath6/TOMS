import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import PageContainer from "@/components/common/PageContainer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import TrainerForm from "@/modules/trainers/components/TrainerForm";
import { useTrainer, useUpdateTrainer } from "@/modules/trainers/hooks/useTrainers";

export default function EditTrainerPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: trainer, isLoading, isError, error } = useTrainer(id);
  const updateMutation = useUpdateTrainer();

  const handleSubmit = (values) => {
    updateMutation.mutate(
      { id, values },
      {
        onSuccess: () => {
          navigate(ROUTES.TRAINER_DETAIL.replace(":id", id), { replace: true });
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

  if (isError || !trainer) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" asChild>
          <Link to={ROUTES.TRAINERS}>Back to trainers</Link>
        </Button>
        <div className="rounded-md border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          {error?.message || "Trainer not found"}
        </div>
      </div>
    );
  }

  return (
    <PageContainer
      title={`Edit: ${trainer.fullName}`}
      description={trainer.employeeId}
      actions={
        <Button variant="outline" asChild>
          <Link to={ROUTES.TRAINER_DETAIL.replace(":id", id)}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to profile
          </Link>
        </Button>
      }
    >
      <Card className="border-border/60">
        <CardHeader>
          <CardTitle>Update trainer</CardTitle>
          <CardDescription>Modify profile, skills, and availability status.</CardDescription>
        </CardHeader>
        <CardContent>
          <TrainerForm
            mode="edit"
            trainer={trainer}
            onSubmit={handleSubmit}
            isLoading={updateMutation.isPending}
            error={updateMutation.error}
          />
        </CardContent>
      </Card>
    </PageContainer>
  );
}
