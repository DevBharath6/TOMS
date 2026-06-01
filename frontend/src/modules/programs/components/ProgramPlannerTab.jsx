import { Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import HealthBadge from "@/modules/programs/components/HealthBadge";
import ProgressCard from "@/modules/programs/components/ProgressCard";
import {
  deliveryUnitLabels,
  sessionFrequencyLabels,
  workingDayKeys,
} from "@/modules/programs/constants/programLabels";
import { useProgramPlanner } from "@/modules/programs/hooks/usePrograms";

const dayLabels = {
  monday: "Mon",
  tuesday: "Tue",
  wednesday: "Wed",
  thursday: "Thu",
  friday: "Fri",
  saturday: "Sat",
  sunday: "Sun",
};

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString(undefined, {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";

export default function ProgramPlannerTab({ programId }) {
  const { data, isLoading, isError, error } = useProgramPlanner(programId);

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="rounded-md border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
        {error?.message || "Unable to load planner"}
      </div>
    );
  }

  const { program, planner } = data;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <ProgressCard
          title="Delivery progress"
          deliveryUnit={program.deliveryUnit}
          commitmentValue={program.commitmentValue}
          completedValue={planner.progress.completedValue}
          remainingValue={planner.progress.remainingValue}
          progressPercentage={planner.progress.progressPercentage}
          expectedProgress={planner.health.expectedProgress}
          dailyAllocation={planner.dailyAllocation}
          showExpected
        />

        <Card className="border-border/60">
          <CardHeader>
            <CardTitle className="text-base">Schedule estimate</CardTitle>
            <CardDescription>
              Based on {deliveryUnitLabels[program.deliveryUnit]} delivery and working days.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted-foreground">Start date</p>
              <p className="text-sm font-medium">{formatDate(planner.schedule.startDate)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Planned end date</p>
              <p className="text-sm font-medium">{formatDate(planner.schedule.endDate)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Estimated completion</p>
              <p className="text-sm font-medium">
                {formatDate(planner.schedule.estimatedCompletionDate)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Estimated working days</p>
              <p className="text-sm font-medium">{planner.schedule.estimatedWorkingDays ?? "—"}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader>
            <CardTitle className="text-base">Working days configuration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {workingDayKeys.map((key) => (
                <Badge
                  key={key}
                  variant={planner.workingDays?.[key] ? "default" : "outline"}
                  className="capitalize"
                >
                  {dayLabels[key]}
                </Badge>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">
              Session frequency:{" "}
              <span className="font-medium text-foreground">
                {sessionFrequencyLabels[planner.sessionFrequency]}
              </span>
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <Card className="border-border/60">
          <CardHeader>
            <CardTitle className="text-base">Program health</CardTitle>
            <CardDescription>Automatically calculated from schedule vs progress</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <HealthBadge health={planner.health.programHealth} className="text-sm" />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Expected progress</span>
                <span>{planner.health.expectedProgress}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Actual progress</span>
                <span>{planner.health.actualProgress}%</span>
              </div>
            </div>
            {planner.health.actualProgress < planner.health.expectedProgress && (
              <p className="text-xs text-amber-700 dark:text-amber-400">
                Actual delivery is behind the time-based expectation. Review schedule or
                increase session capacity.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/60 border-dashed">
          <CardHeader>
            <CardTitle className="text-base">Commitment</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{planner.commitment.label}</p>
            <p className="mt-1 text-sm text-muted-foreground capitalize">
              {program.deliveryUnit} based program
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/60 border-dashed">
          <CardHeader>
            <CardTitle className="text-base">Holidays & leave (prep)</CardTitle>
            <CardDescription>Sprint 4+ will apply these to scheduling</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>Global holidays: {planner.holidays.holidayDates?.length || 0}</p>
            <p>Client holidays: {planner.holidays.clientHolidayDates?.length || 0}</p>
            <p>Trainer leave dates: {planner.holidays.trainerLeaveDates?.length || 0}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
