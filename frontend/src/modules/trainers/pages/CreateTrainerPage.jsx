import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import PageContainer from "@/components/common/PageContainer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import TrainerForm from "@/modules/trainers/components/TrainerForm";
import { useCreateTrainer } from "@/modules/trainers/hooks/useTrainers";

export default function CreateTrainerPage() {
  const navigate = useNavigate();
  const createMutation = useCreateTrainer();

  const handleSubmit = (values) => {
    createMutation.mutate(values, {
      onSuccess: (trainer) => {
        navigate(ROUTES.TRAINER_DETAIL.replace(":id", trainer._id), { replace: true });
      },
    });
  };

  return (
    <PageContainer
      title="Create trainer"
      description="Add a new trainer to the resource pool"
      actions={
        <Button variant="outline" asChild>
          <Link to={ROUTES.TRAINERS}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to trainers
          </Link>
        </Button>
      }
    >
      <Card className="border-border/60">
        <CardHeader>
          <CardTitle>Trainer details</CardTitle>
          <CardDescription>
            Creates a user account and trainer profile for scheduling and program assignment.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TrainerForm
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
