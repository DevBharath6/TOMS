import { Link } from "react-router-dom";
import { Eye, MoreHorizontal, Pencil } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import HealthBadge from "@/modules/programs/components/HealthBadge";
import {
  programStatusLabels,
  formatCommitment,
  normalizeProgramStatusLabel,
} from "@/modules/programs/constants/programLabels";
import ProgramLifecycleMenu from "@/modules/programs/components/ProgramLifecycleMenu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const statusVariant = {
  draft: "secondary",
  active: "success",
  on_hold: "warning",
  completed: "outline",
  archived: "destructive",
  planned: "success",
  in_progress: "success",
  delayed: "success",
  cancelled: "destructive",
  upcoming: "success",
  running: "success",
  paused: "warning",
};

function getTrainerName(program) {
  const trainer = program.primaryTrainerId;
  if (!trainer) return "—";
  const user = trainer.userId;
  if (user?.firstName) return `${user.firstName} ${user.lastName}`;
  return "Assigned";
}

export default function ProgramsTable({ programs, readOnly = false, onLifecycleChange }) {
  if (!programs?.length) {
    return (
      <div className="rounded-lg border border-dashed bg-card p-12 text-center">
        <p className="text-sm font-medium">No programs found</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Adjust filters or create a new program.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Code</TableHead>
            <TableHead>Program</TableHead>
            <TableHead>Client</TableHead>
            <TableHead>Commitment</TableHead>
            <TableHead>Progress</TableHead>
            <TableHead>Health</TableHead>
            <TableHead>Status</TableHead>
            {!readOnly && <TableHead className="w-[70px] text-right">Actions</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {programs.map((program) => {
            const unit = program.deliveryUnit || "hours";
            return (
              <TableRow key={program._id}>
                <TableCell className="font-mono text-xs text-muted-foreground">
                  {program.programCode}
                </TableCell>
                <TableCell>
                  {readOnly ? (
                    <span className="font-medium">{program.programName}</span>
                  ) : (
                    <Link
                      to={ROUTES.PROGRAM_DETAIL.replace(":id", program._id)}
                      className="font-medium hover:underline"
                    >
                      {program.programName}
                    </Link>
                  )}
                  <p className="text-xs text-muted-foreground">{program.skillset}</p>
                </TableCell>
                <TableCell>{program.clientId?.clientName || "—"}</TableCell>
                <TableCell className="text-sm">
                  {formatCommitment(program.commitmentValue ?? program.committedHours, unit)}
                </TableCell>
                <TableCell>
                  <span className="text-sm">{program.progressPercentage ?? 0}%</span>
                  <p className="text-xs text-muted-foreground">
                    {getTrainerName(program)}
                  </p>
                </TableCell>
                <TableCell>
                  <HealthBadge health={program.programHealth} />
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      statusVariant[normalizeProgramStatusLabel(program.status)] ||
                      statusVariant[program.status] ||
                      "secondary"
                    }
                  >
                    {programStatusLabels[program.status] ||
                      programStatusLabels[normalizeProgramStatusLabel(program.status)] ||
                      program.status}
                  </Badge>
                </TableCell>
                {!readOnly && (
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link to={ROUTES.PROGRAM_DETAIL.replace(":id", program._id)}>
                            <Eye className="mr-2 h-4 w-4" />
                            View details
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link to={ROUTES.PROGRAM_EDIT.replace(":id", program._id)}>
                            <Pencil className="mr-2 h-4 w-4" />
                            Edit
                          </Link>
                        </DropdownMenuItem>
                        <ProgramLifecycleMenu
                          programId={program._id}
                          status={program.status}
                          onDone={onLifecycleChange}
                        />
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                )}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
