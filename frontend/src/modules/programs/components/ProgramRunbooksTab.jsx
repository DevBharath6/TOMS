import { Link } from "react-router-dom";
import { Loader2, Plus, Upload } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import RunbookAnalyticsDashboard from "@/modules/runbooks/components/RunbookAnalyticsDashboard";
import RunbookStatusBadge from "@/modules/runbooks/components/RunbookStatusBadge";
import {
  formatRunbookDate,
  trainingLevelLabels,
} from "@/modules/runbooks/constants/runbookLabels";
import {
  useActiveProgramRunbook,
  useProgramRunbooks,
} from "@/modules/runbooks/hooks/useRunbooks";
import { trainerDisplayName } from "@/modules/runbooks/utils/runbookHelpers";

export default function ProgramRunbooksTab({ programId }) {
  const { data: active, isLoading: activeLoading } = useActiveProgramRunbook(programId);
  const { data: history = [], isLoading: historyLoading } = useProgramRunbooks(programId);

  const importUrl = `${ROUTES.RUNBOOK_IMPORT}?programId=${programId}`;

  return (
    <div className="space-y-6">
      <Card className="border-border/60">
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-4">
          <div>
            <CardTitle className="text-base">Active runbook</CardTitle>
            <CardDescription>Approved version used for this program</CardDescription>
          </div>
          <Button asChild size="sm">
            <Link to={importUrl}>
              <Upload className="mr-2 h-4 w-4" />
              Import new version
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {activeLoading ? (
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          ) : active ? (
            <div className="space-y-4">
              <div className="space-y-2 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={ROUTES.RUNBOOK_DETAIL.replace(":id", active._id)}
                    className="font-mono font-medium hover:underline"
                  >
                    {active.version}
                  </Link>
                  <RunbookStatusBadge status={active.status} />
                </div>
                <p className="text-muted-foreground">
                  {active.programCode} · Level: {trainingLevelLabels[active.trainingLevel]} ·{" "}
                  {active.itemCount} items
                  {active.track && ` · Track: ${active.track}`}
                </p>
                <p className="text-muted-foreground">
                  Trainer: {trainerDisplayName(active.assignedTrainerId)} · Updated{" "}
                  {formatRunbookDate(active.updatedAt)}
                </p>
              </div>
              <RunbookAnalyticsDashboard analytics={active.analytics} items={[]} />
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No approved runbook yet. Import and approve a runbook to activate it.
            </p>
          )}
        </CardContent>
      </Card>

      <Card className="border-border/60">
        <CardHeader>
          <CardTitle className="text-base">Version history</CardTitle>
          <CardDescription>All runbook versions for this program</CardDescription>
        </CardHeader>
        <CardContent>
          {historyLoading ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : history.length === 0 ? (
            <div className="rounded-lg border border-dashed p-6 text-center">
              <p className="text-sm text-muted-foreground">No runbooks imported yet.</p>
              <Button asChild className="mt-3" size="sm">
                <Link to={importUrl}>
                  <Plus className="mr-2 h-4 w-4" />
                  Import first runbook
                </Link>
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Version</TableHead>
                  <TableHead>Trainer</TableHead>
                  <TableHead>Expected hrs</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Updated</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((rb) => (
                  <TableRow key={rb._id}>
                    <TableCell>
                      <Link
                        to={ROUTES.RUNBOOK_DETAIL.replace(":id", rb._id)}
                        className="font-mono text-sm hover:underline"
                      >
                        {rb.version}
                      </Link>
                    </TableCell>
                    <TableCell className="text-sm">
                      {trainerDisplayName(rb.assignedTrainerId)}
                    </TableCell>
                    <TableCell>{rb.analytics?.expectedTotalHours ?? "—"}</TableCell>
                    <TableCell>{rb.itemCount}</TableCell>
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
          )}
        </CardContent>
      </Card>
    </div>
  );
}
