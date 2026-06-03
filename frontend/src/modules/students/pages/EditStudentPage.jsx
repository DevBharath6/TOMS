import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import PageContainer from "@/components/common/PageContainer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useClients } from "@/modules/clients/hooks/useClients";
import { usePrograms } from "@/modules/programs/hooks/usePrograms";
import StudentForm from "@/modules/students/components/StudentForm";
import { useStudent, useUpdateStudent } from "@/modules/students/hooks/useStudents";

export default function EditStudentPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: student, isLoading, isError, error } = useStudent(id);
  const updateMutation = useUpdateStudent();
  const { data: clientsData } = useClients({ page: 1, limit: 200 });
  const clientId = student?.clientId?._id || student?.clientId;
  const { data: programsData } = usePrograms({
    page: 1,
    limit: 200,
    clientId: clientId || undefined,
  });

  const handleSubmit = (payload) => {
    updateMutation.mutate(
      { id, payload },
      {
        onSuccess: () => {
          navigate(ROUTES.STUDENT_DETAIL.replace(":id", id), { replace: true });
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

  if (isError || !student) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" asChild>
          <Link to={ROUTES.STUDENTS}>Back to students</Link>
        </Button>
        <div className="rounded-md border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          {error?.message || "Student not found"}
        </div>
      </div>
    );
  }

  return (
    <PageContainer
      title={`Edit: ${student.fullName}`}
      description={student.studentId}
      actions={
        <Button variant="outline" asChild>
          <Link to={ROUTES.STUDENT_DETAIL.replace(":id", id)}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to details
          </Link>
        </Button>
      }
    >
      <Card className="border-border/60">
        <CardHeader>
          <CardTitle>Update student</CardTitle>
          <CardDescription>Modify enrollment, contact details, and progress fields.</CardDescription>
        </CardHeader>
        <CardContent>
          <StudentForm
            mode="edit"
            student={student}
            clients={clientsData?.clients ?? []}
            programs={programsData?.programs ?? []}
            onSubmit={handleSubmit}
            isLoading={updateMutation.isPending}
            error={updateMutation.error}
          />
        </CardContent>
      </Card>
    </PageContainer>
  );
}
