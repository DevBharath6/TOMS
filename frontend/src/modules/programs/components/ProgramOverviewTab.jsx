import { Link } from "react-router-dom";
import { Calendar, MapPin, User, Users } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import HealthBadge from "@/modules/programs/components/HealthBadge";
import ProgressCard from "@/modules/programs/components/ProgressCard";
import {
  programStatusLabels,
  formatCommitment,
  formatDailyAllocation,
  deliveryUnitLabels,
} from "@/modules/programs/constants/programLabels";
import ProgramCommunityLinksCard from "@/modules/programs/components/ProgramCommunityLinksCard";
import RunbookStatusBadge from "@/modules/runbooks/components/RunbookStatusBadge";
import { formatRunbookDate, trainingLevelLabels } from "@/modules/runbooks/constants/runbookLabels";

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

function formatDate(date) {
  return date ? new Date(date).toLocaleDateString() : "—";
}

function formatTrainerLabel(trainer) {
  const user = trainer?.userId;
  if (user?.firstName) return `${user.firstName} ${user.lastName || ""}`.trim();
  return trainer?.employeeId || "—";
}

export default function ProgramOverviewTab({ program }) {
  const trainer = program.primaryTrainerId?.userId;
  const secondaryTrainers = program.secondaryTrainerIds || [];
  const deliveryUnit = program.deliveryUnit || "hours";

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="border-border/60 lg:col-span-2">
        <CardHeader className="flex flex-row items-start justify-between">
          <div>
            <CardTitle className="text-base">Program overview</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">{program.skillset}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Badge variant={statusVariant[program.status] || "secondary"}>
              {programStatusLabels[program.status] || program.status}
            </Badge>
            <HealthBadge health={program.programHealth} />
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="flex gap-3">
            <Users className="mt-0.5 h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Client</p>
              <Link
                to={ROUTES.CLIENT_DETAIL.replace(":id", program.clientId?._id)}
                className="text-sm font-medium hover:underline"
              >
                {program.clientId?.clientName}
              </Link>
            </div>
          </div>
          <div className="flex gap-3">
            <MapPin className="mt-0.5 h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Mode</p>
              <p className="text-sm capitalize">{program.mode}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <User className="mt-0.5 h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Primary trainer</p>
              <p className="text-sm">
                {trainer ? `${trainer.firstName} ${trainer.lastName}` : "Not assigned"}
              </p>
              {secondaryTrainers.length > 0 && (
                <p className="mt-1 text-xs text-muted-foreground">
                  Secondary:{" "}
                  {secondaryTrainers.map((t) => formatTrainerLabel(t)).join(", ")}
                </p>
              )}
            </div>
          </div>
          <div className="flex gap-3">
            <Users className="mt-0.5 h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Students</p>
              <p className="text-sm">{program.studentCount}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Calendar className="mt-0.5 h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Schedule</p>
              <p className="text-sm">
                {formatDate(program.startDate)} — {formatDate(program.endDate)}
              </p>
              <p className="text-xs text-muted-foreground">
                Est. completion: {formatDate(program.estimatedCompletionDate)}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <Calendar className="mt-0.5 h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Delivery</p>
              <p className="text-sm">
                {formatCommitment(program.commitmentValue, deliveryUnit)}
              </p>
              <p className="text-xs text-muted-foreground">
                {deliveryUnitLabels[deliveryUnit]}
                {program.dailyAllocation && deliveryUnit !== "months"
                  ? ` · ${formatDailyAllocation(program.dailyAllocation, deliveryUnit)}`
                  : ""}
              </p>
            </div>
          </div>
          {program.remarks && (
            <div className="sm:col-span-2">
              <p className="text-xs text-muted-foreground">Remarks</p>
              <p className="mt-1 text-sm">{program.remarks}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <ProgramCommunityLinksCard communityLinks={program.communityLinks} />

      <Card className="border-border/60 lg:col-span-3">
        <CardHeader>
          <CardTitle className="text-base">Active runbook</CardTitle>
        </CardHeader>
        <CardContent className="text-sm">
          {program.activeRunbookId ? (
            <div className="flex flex-wrap items-center gap-2 text-muted-foreground">
              <span className="font-mono font-medium text-foreground">
                {program.activeRunbookId.version}
              </span>
              <RunbookStatusBadge status={program.activeRunbookId.status} />
              <span>
                {trainingLevelLabels[program.activeRunbookId.trainingLevel]} ·{" "}
                {program.activeRunbookId.itemCount} items
              </span>
              <span>· Updated {formatRunbookDate(program.activeRunbookId.updatedAt)}</span>
            </div>
          ) : (
            <p className="text-muted-foreground">No approved runbook — import from the Runbooks tab.</p>
          )}
        </CardContent>
      </Card>

      <ProgressCard
        deliveryUnit={deliveryUnit}
        commitmentValue={program.commitmentValue}
        completedValue={program.completedValue}
        remainingValue={program.remainingValue}
        progressPercentage={program.progressPercentage}
        expectedProgress={program.expectedProgress}
        dailyAllocation={program.dailyAllocation}
        showExpected
      />
    </div>
  );
}
