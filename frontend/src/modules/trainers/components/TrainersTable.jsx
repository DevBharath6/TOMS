import { Link } from "react-router-dom";
import { Eye, MoreHorizontal, Pencil } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import {
  availabilityStatusLabels,
  trainerTypeLabels,
} from "@/modules/trainers/validations/trainerSchema";

function AvailabilityBadge({ status }) {
  const variants = {
    available: "success",
    occupied: "warning",
    leave: "secondary",
    wfh: "default",
    inactive: "destructive",
  };

  return (
    <Badge variant={variants[status] || "outline"}>
      {availabilityStatusLabels[status] || status}
    </Badge>
  );
}

export default function TrainersTable({ trainers }) {
  if (!trainers?.length) {
    return (
      <div className="rounded-lg border border-dashed bg-card p-12 text-center">
        <p className="text-sm font-medium">No trainers found</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Try adjusting your search or filters, or create a new trainer.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Skills</TableHead>
            <TableHead>Availability</TableHead>
            <TableHead className="w-[70px] text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {trainers.map((trainer) => (
            <TableRow key={trainer._id}>
              <TableCell className="font-mono text-xs text-muted-foreground">
                {trainer.employeeId || "—"}
              </TableCell>
              <TableCell className="font-medium">{trainer.fullName}</TableCell>
              <TableCell className="text-muted-foreground">{trainer.email}</TableCell>
              <TableCell>{trainerTypeLabels[trainer.trainerType] || trainer.trainerType}</TableCell>
              <TableCell className="max-w-[200px] truncate">
                {trainer.skills?.length ? trainer.skills.join(", ") : "—"}
              </TableCell>
              <TableCell>
                <AvailabilityBadge status={trainer.availabilityStatus} />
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
                      <Link to={ROUTES.TRAINER_DETAIL.replace(":id", trainer._id)}>
                        <Eye className="mr-2 h-4 w-4" />
                        View profile
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to={ROUTES.TRAINER_EDIT.replace(":id", trainer._id)}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Edit
                      </Link>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
