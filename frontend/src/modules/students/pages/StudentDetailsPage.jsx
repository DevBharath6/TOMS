import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Loader2, Mail, Pencil, Phone } from "lucide-react";
import PageContainer from "@/components/common/PageContainer";
import PermissionGuard from "@/components/common/PermissionGuard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ROUTES } from "@/constants/routes";
import { PERMISSIONS } from "@/constants/rbac";
import { studentStatusLabels } from "@/modules/students/validations/studentSchema";
import { useStudent } from "@/modules/students/hooks/useStudents";

function InfoRow({ label, value, children }) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium sm:text-right">{children ?? value ?? "—"}</dd>
    </div>
  );
}

function StatusBadge({ status }) {
  const variants = {
    active: "success",
    inactive: "secondary",
    completed: "default",
  };
  return (
    <Badge variant={variants[status] || "outline"}>
      {studentStatusLabels[status] || status}
    </Badge>
  );
}

export default function StudentDetailsPage() {
  const { id } = useParams();
  const { data: student, isLoading, isError, error } = useStudent(id);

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
          <Link to={ROUTES.STUDENTS}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to students
          </Link>
        </Button>
        <div className="rounded-md border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          {error?.message || "Student not found"}
        </div>
      </div>
    );
  }

  return (
    <PageContainer
      title={student.fullName}
      description={`Student ID: ${student.studentId}`}
      actions={
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link to={ROUTES.STUDENTS}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Link>
          </Button>
          <PermissionGuard permission={PERMISSIONS.STUDENTS_EDIT}>
            <Button asChild>
              <Link to={ROUTES.STUDENT_EDIT.replace(":id", id)}>
                <Pencil className="mr-2 h-4 w-4" />
                Edit
              </Link>
            </Button>
          </PermissionGuard>
        </div>
      }
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="border-border/60 lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-base">Student information</CardTitle>
              <StatusBadge status={student.status} />
            </div>
            <CardDescription>Enrollment and contact details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <dl className="space-y-3">
              <InfoRow label="Client" value={student.clientId?.clientName} />
              <InfoRow
                label="Client code"
                value={student.clientId?.clientCode}
              />
              <InfoRow label="Program" value={student.programId?.programName || "—"} />
              <InfoRow
                label="Program code"
                value={student.programId?.programCode || "—"}
              />
              <InfoRow label="Batch" value={student.batch || "—"} />
            </dl>

            <div className="grid gap-3 border-t pt-4 sm:grid-cols-2">
              {student.email && (
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Email</p>
                    <a href={`mailto:${student.email}`} className="text-sm font-medium hover:underline">
                      {student.email}
                    </a>
                  </div>
                </div>
              )}
              {student.phone && (
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Phone</p>
                    <p className="text-sm font-medium">{student.phone}</p>
                  </div>
                </div>
              )}
              {student.whatsappNumber && (
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">WhatsApp</p>
                    <p className="text-sm font-medium">{student.whatsappNumber}</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader>
            <CardTitle className="text-base">Progress</CardTitle>
            <CardDescription>Training outcomes and placement tracking</CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="space-y-3">
              <InfoRow
                label="Attendance"
                value={
                  student.attendancePercentage != null
                    ? `${student.attendancePercentage}%`
                    : "—"
                }
              />
              <InfoRow label="Certificate" value={student.certificateStatus || "—"} />
              <InfoRow label="Placement" value={student.placementStatus || "—"} />
            </dl>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6 border-border/60 border-dashed">
        <CardHeader>
          <CardTitle className="text-base">Record audit</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <InfoRow label="Created" value={new Date(student.createdAt).toLocaleString()} />
            <InfoRow label="Updated" value={new Date(student.updatedAt).toLocaleString()} />
          </dl>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
