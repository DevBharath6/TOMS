import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import PageContainer from "@/components/common/PageContainer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useClients } from "@/modules/clients/hooks/useClients";
import { usePrograms } from "@/modules/programs/hooks/usePrograms";
import StudentForm from "@/modules/students/components/StudentForm";
import { useCreateStudent } from "@/modules/students/hooks/useStudents";

export default function CreateStudentPage() {
  const navigate = useNavigate();
  const createMutation = useCreateStudent();
  const { data: clientsData } = useClients({ page: 1, limit: 200 });
  const { data: programsData } = usePrograms({ page: 1, limit: 200 });

  const handleSubmit = (payload) => {
    createMutation.mutate(payload, {
      onSuccess: (student) => {
        navigate(ROUTES.STUDENT_DETAIL.replace(":id", student._id), { replace: true });
      },
    });
  };

  return (
    <PageContainer
      title="Create student"
      description="Add a student record linked to a client and optional program"
      actions={
        <Button variant="outline" asChild>
          <Link to={ROUTES.STUDENTS}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to students
          </Link>
        </Button>
      }
    >
      <Card className="border-border/60">
        <CardHeader>
          <CardTitle>Student details</CardTitle>
          <CardDescription>Student ID is auto-generated when left blank.</CardDescription>
        </CardHeader>
        <CardContent>
          <StudentForm
            mode="create"
            clients={clientsData?.clients ?? []}
            programs={programsData?.programs ?? []}
            onSubmit={handleSubmit}
            isLoading={createMutation.isPending}
            error={createMutation.error}
          />
        </CardContent>
      </Card>
    </PageContainer>
  );
}
