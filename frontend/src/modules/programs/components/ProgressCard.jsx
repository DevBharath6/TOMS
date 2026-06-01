import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  formatCommitment,
  formatDailyAllocation,
} from "@/modules/programs/constants/programLabels";

export default function ProgressCard({
  title = "Progress",
  deliveryUnit = "hours",
  commitmentValue = 0,
  completedValue = 0,
  remainingValue = 0,
  progressPercentage = 0,
  expectedProgress,
  dailyAllocation,
  showExpected = false,
}) {
  return (
    <Card className="border-border/60">
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="mb-2 flex justify-between text-sm">
            <span className="text-muted-foreground">Completion</span>
            <span className="font-medium">{progressPercentage}%</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${Math.min(progressPercentage, 100)}%` }}
            />
          </div>
          {showExpected && expectedProgress != null && (
            <div className="mt-2">
              <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                <span>Expected (time)</span>
                <span>{expectedProgress}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-amber-500/70 transition-all"
                  style={{ width: `${Math.min(expectedProgress, 100)}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Committed</span>
            <span>{formatCommitment(commitmentValue, deliveryUnit)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Completed</span>
            <span>{formatCommitment(completedValue, deliveryUnit)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Remaining</span>
            <span>{formatCommitment(remainingValue, deliveryUnit)}</span>
          </div>
          {dailyAllocation != null && deliveryUnit !== "months" && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Daily allocation</span>
              <span className="text-right text-xs">
                {formatDailyAllocation(dailyAllocation, deliveryUnit)}
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
