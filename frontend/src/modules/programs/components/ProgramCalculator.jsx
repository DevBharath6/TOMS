import { useEffect, useMemo, useState } from "react";
import { Calculator, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  deliveryUnitLabels,
  formatCommitment,
  sessionFrequencyLabels,
} from "@/modules/programs/constants/programLabels";
import { useCalculateProgramPlan } from "@/modules/programs/hooks/usePrograms";

const formatDisplayDate = (date) => {
  if (!date) return "—";
  return new Date(date).toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function ProgramCalculator({ planningInput, onPlanCalculated }) {
  const calculateMutation = useCalculateProgramPlan();
  const [lastPlan, setLastPlan] = useState(null);

  const inputKey = useMemo(() => JSON.stringify(planningInput), [planningInput]);

  useEffect(() => {
    if (!planningInput?.startDate || !planningInput?.commitmentValue) {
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
  const unit = planningInput?.deliveryUnit || "hours";

  return (
    <Card className="border-border/60 border-dashed bg-muted/20">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Calculator className="h-4 w-4 text-primary" />
          <CardTitle className="text-base">Program planning calculator</CardTitle>
        </div>
        <CardDescription>
          Estimates working days and completion date using your working-day configuration.
          Holidays and trainer leave will be applied when configured.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {calculateMutation.isPending ? (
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
                <dt className="text-xs text-muted-foreground">Daily allocation</dt>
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
              <dt className="text-xs text-muted-foreground">Estimated completion</dt>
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
        ) : (
          <p className="text-sm text-muted-foreground">
            Enter start date and commitment to see estimates.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
