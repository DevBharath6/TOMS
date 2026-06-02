import { Link } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import RunbookStatusBadge from "@/modules/runbooks/components/RunbookStatusBadge";
import {
  formatRunbookDate,
  trainingLevelLabels,
} from "@/modules/runbooks/constants/runbookLabels";
import { trainerDisplayName } from "@/modules/runbooks/utils/runbookHelpers";

export default function RunbooksTable({ runbooks }) {
  if (!runbooks.length) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center">
        <p className="text-sm font-medium">No runbooks found</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Import an Excel runbook to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Version</TableHead>
            <TableHead>Program</TableHead>
            <TableHead>Code</TableHead>
            <TableHead>Trainer</TableHead>
            <TableHead>Expected hrs</TableHead>
            <TableHead>Level</TableHead>
            <TableHead>Items</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Updated</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {runbooks.map((rb) => (
            <TableRow key={rb._id}>
              <TableCell>
                <Link
                  to={ROUTES.RUNBOOK_DETAIL.replace(":id", rb._id)}
                  className="font-mono text-sm font-medium hover:underline"
                >
                  {rb.version}
                </Link>
              </TableCell>
              <TableCell className="max-w-[200px] truncate">
                {rb.programId?.programName || "—"}
              </TableCell>
              <TableCell className="font-mono text-xs">{rb.programCode || "—"}</TableCell>
              <TableCell className="text-sm">{trainerDisplayName(rb.assignedTrainerId)}</TableCell>
              <TableCell>{rb.analytics?.expectedTotalHours ?? "—"}</TableCell>
              <TableCell className="capitalize">
                {trainingLevelLabels[rb.trainingLevel] || rb.trainingLevel}
              </TableCell>
              <TableCell>{rb.itemCount ?? 0}</TableCell>
              <TableCell>
                <RunbookStatusBadge status={rb.status} />
              </TableCell>
              <TableCell className="text-muted-foreground">
                {formatRunbookDate(rb.updatedAt)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
