import { useEffect, useMemo, useState } from "react";
import { Calculator, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  deliveryUnitLabels,
  formatCommitment,
  sessionFrequencyLabels,
  workingDayKeys,
} from "@/modules/programs/constants/programLabels";
import { useCalculateProgramPlan } from "@/modules/programs/hooks/usePrograms";

const dayLabels = {
  monday: "Mon",
  tuesday: "Tue",
  wednesday: "Wed",
  thursday: "Thu",
  friday: "Fri",
  saturday: "Sat",
  sunday: "Sun",
};

const formatDisplayDate = (date) => {
  if (!date) return "—";
  return new Date(date).toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const canCalculate = (input) => {
  if (!input?.startDate || !input?.commitmentValue) return false;
  if (input.deliveryUnit === "months") return true;
  const allocation = Number(input.dailyAllocation);
  return !Number.isNaN(allocation) && allocation > 0;
};

export default function ProgramCalculator({ planningInput, onPlanCalculated }) {
  const calculateMutation = useCalculateProgramPlan();
  const [lastPlan, setLastPlan] = useState(null);

  const inputKey = useMemo(() => JSON.stringify(planningInput), [planningInput]);
  const unit = planningInput?.deliveryUnit || "hours";
  const workingDays = planningInput?.workingDays;

  useEffect(() => {
    if (!canCalculate(planningInput)) {
      return;
    }

    const timer = setTimeout(() => {
      calculateMutation.mutate(planningInput, {
        onSuccess: (plan) => {
          setLastPlan(plan);
          onPlanCalculated?.(plan);
        },
      });
    }, 400);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputKey]);

  const plan = calculateMutation.data || lastPlan;

  return (
    <Card className="border-border/60 border-dashed bg-muted/20">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Calculator className="h-4 w-4 text-primary" />
          <CardTitle className="text-base">Estimated completion</CardTitle>
        </div>
        <CardDescription>
          Schedule estimate from your commitment, allocation, working days, and session frequency.
          Disabled weekdays (e.g. Sunday) are skipped automatically.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {workingDays && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">Active working days</p>
            <div className="flex flex-wrap gap-2">
              {workingDayKeys.map((key) => (
                <Badge
                  key={key}
                  variant={workingDays[key] ? "default" : "outline"}
                  className="text-xs"
                >
                  {dayLabels[key]}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {!canCalculate(planningInput) ? (
          <p className="text-sm text-muted-foreground">
            {unit === "months"
              ? "Enter start date and duration (months) to see the estimated end date."
              : "Enter start date, commitment, and per-day allocation to see estimates."}
          </p>
        ) : calculateMutation.isPending ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Calculating schedule…
          </div>
        ) : calculateMutation.isError ? (
          <p className="text-sm text-destructive">{calculateMutation.error.message}</p>
        ) : plan ? (
          <dl className="grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted-foreground">Commitment</dt>
              <dd className="text-sm font-medium">
                {formatCommitment(plan.commitmentValue, unit)}
              </dd>
            </div>
            {unit !== "months" && (
              <div>
                <dt className="text-xs text-muted-foreground">Per working day</dt>
                <dd className="text-sm font-medium">
                  {unit === "hours"
                    ? `${plan.dailyAllocation} hrs/day`
                    : `${plan.dailyAllocation} day(s)/day`}
                </dd>
              </div>
            )}
            <div>
              <dt className="text-xs text-muted-foreground">Estimated working days</dt>
              <dd className="text-sm font-medium">{plan.estimatedWorkingDays ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Estimated completion date</dt>
              <dd className="text-sm font-medium">
                {formatDisplayDate(plan.estimatedCompletionDate)}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-muted-foreground">Suggested end date</dt>
              <dd className="text-sm font-medium">{formatDisplayDate(plan.endDate)}</dd>
            </div>
            {planningInput?.sessionFrequency && (
              <div className="sm:col-span-2">
                <dt className="text-xs text-muted-foreground">Session frequency</dt>
                <dd className="text-sm font-medium">
                  {sessionFrequencyLabels[planningInput.sessionFrequency]}
                </dd>
              </div>
            )}
            <div className="sm:col-span-2 text-xs text-muted-foreground">
              Delivery unit: {deliveryUnitLabels[unit]}
            </div>
          </dl>
        ) : null}
      </CardContent>
    </Card>
  );
}
