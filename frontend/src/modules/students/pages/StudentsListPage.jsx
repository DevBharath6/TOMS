import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, FileUp, MoreHorizontal, Pencil, Plus } from "lucide-react";
import PageContainer from "@/components/common/PageContainer";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import PermissionGuard from "@/components/common/PermissionGuard";
import { ListPageSkeleton } from "@/components/common/PageSkeleton";
import TableToolbar from "@/components/tables/TableToolbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ROUTES } from "@/constants/routes";
import { PERMISSIONS } from "@/constants/rbac";
import { useClients } from "@/modules/clients/hooks/useClients";
import { usePrograms } from "@/modules/programs/hooks/usePrograms";
import { studentStatuses, studentStatusLabels } from "@/modules/students/validations/studentSchema";
import { useStudents } from "@/modules/students/hooks/useStudents";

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

export default function StudentsListPage() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [clientId, setClientId] = useState("");
  const [programId, setProgramId] = useState("");

  const filters = { page, limit: 10, search, status, clientId, programId };
  const { data, isLoading, isError, error, refetch } = useStudents(filters);
  const { data: clientsData } = useClients({ page: 1, limit: 200 });
  const { data: programsData } = usePrograms({ page: 1, limit: 200, clientId: clientId || undefined });

  const students = data?.students ?? [];
  const pagination = data?.pagination;
  const clients = clientsData?.clients ?? [];
  const programs = programsData?.programs ?? [];

  return (
    <PageContainer
      title="Students"
      description="Manage student records, cohorts, and bulk imports"
      actions={
        <div className="flex flex-wrap gap-2">
          <PermissionGuard permission={PERMISSIONS.STUDENTS_CREATE}>
            <Button variant="outline" asChild>
              <Link to={ROUTES.STUDENT_IMPORT}>
                <FileUp className="h-4 w-4" />
                Import
              </Link>
            </Button>
            <Button asChild>
              <Link to={ROUTES.STUDENT_CREATE}>
                <Plus className="h-4 w-4" />
                Create student
              </Link>
            </Button>
          </PermissionGuard>
        </div>
      }
    >
      <TableToolbar
        searchValue={searchInput}
        onSearchChange={setSearchInput}
        onSearchSubmit={() => {
          setPage(1);
          setSearch(searchInput.trim());
        }}
        searchPlaceholder="Search students…"
        filters={
          <>
            <Select
              value={status || "all"}
              onValueChange={(value) => {
                setPage(1);
                setStatus(value === "all" ? "" : value);
              }}
            >
              <SelectTrigger className="w-full sm:w-[160px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {studentStatuses.map((s) => (
                  <SelectItem key={s} value={s}>
                    {studentStatusLabels[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={clientId || "all"}
              onValueChange={(value) => {
                setPage(1);
                setClientId(value === "all" ? "" : value);
                setProgramId("");
              }}
            >
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Client" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All clients</SelectItem>
                {clients.map((client) => (
                  <SelectItem key={client._id} value={client._id}>
                    {client.clientName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={programId || "all"}
              onValueChange={(value) => {
                setPage(1);
                setProgramId(value === "all" ? "" : value);
              }}
              disabled={!clientId}
            >
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Program" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All programs</SelectItem>
                {programs.map((program) => (
                  <SelectItem key={program._id} value={program._id}>
                    {program.programName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </>
        }
      />

      {isLoading ? (
        <ListPageSkeleton />
      ) : isError ? (
        <ErrorState message={error?.message} onRetry={() => refetch()} />
      ) : students.length === 0 ? (
        <EmptyState
          title="No students found"
          description="Add students individually or import from Excel."
          action={
            <PermissionGuard permission={PERMISSIONS.STUDENTS_CREATE}>
              <Button asChild>
                <Link to={ROUTES.STUDENT_CREATE}>Create student</Link>
              </Button>
            </PermissionGuard>
          }
        />
      ) : (
        <>
          <div className="rounded-lg border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Program</TableHead>
                  <TableHead>Batch</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[70px] text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.map((student) => (
                  <TableRow key={student._id}>
                    <TableCell className="font-mono text-xs">{student.studentId}</TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{student.fullName}</span>
                        {student.email && (
                          <span className="text-xs text-muted-foreground">{student.email}</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{student.clientId?.clientName || "—"}</TableCell>
                    <TableCell>{student.programId?.programName || "—"}</TableCell>
                    <TableCell>{student.batch || "—"}</TableCell>
                    <TableCell>
                      <StatusBadge status={student.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Actions</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link to={ROUTES.STUDENT_DETAIL.replace(":id", student._id)}>
                              <Eye className="mr-2 h-4 w-4" />
                              View details
                            </Link>
                          </DropdownMenuItem>
                          <PermissionGuard permission={PERMISSIONS.STUDENTS_EDIT}>
                            <DropdownMenuItem asChild>
                              <Link to={ROUTES.STUDENT_EDIT.replace(":id", student._id)}>
                                <Pencil className="mr-2 h-4 w-4" />
                                Edit
                              </Link>
                            </DropdownMenuItem>
                          </PermissionGuard>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} students)
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </PageContainer>
  );
}
