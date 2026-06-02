import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { computeActualHours } from "@/modules/runbooks/utils/runbookHelpers";

function StatCard({ label, value, sub }) {
  return (
    <Card className="border-border/60">
      <CardHeader className="pb-2">
        <CardTitle className="text-xs font-medium text-muted-foreground">{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-semibold tabular-nums">{value}</p>
        {sub && <p className="mt-1 text-xs text-muted-foreground">{sub}</p>}
      </CardContent>
    </Card>
  );
}

function ProgressBlock({ label, value, barClass = "bg-primary" }) {
  const pct = Math.min(Number(value) || 0, 100);
  return (
    <Card className="border-border/60 sm:col-span-2 lg:col-span-1">
      <CardHeader className="pb-2">
        <CardTitle className="text-xs font-medium text-muted-foreground">{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-2 flex justify-between text-sm">
          <span className="font-semibold tabular-nums">{pct}%</span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-muted">
          <div
            className={`h-full rounded-full transition-all ${barClass}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </CardContent>
    </Card>
  );
}

export default function RunbookAnalyticsDashboard({ analytics, items = [] }) {
  const a = analytics || {};
  const actualHours = computeActualHours(items);
  const expected = a.expectedTotalHours ?? 0;
  const hoursPct = expected > 0 ? Math.round((actualHours / expected) * 1000) / 10 : 0;

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
      <StatCard label="Total topics" value={a.totalTopics ?? 0} />
      <StatCard label="Completed" value={a.completedTopics ?? 0} />
      <StatCard label="Pending" value={a.pendingTopics ?? 0} />
      <StatCard label="Skipped" value={a.skippedTopics ?? 0} />
      <ProgressBlock label="Coverage" value={a.coveragePercentage ?? 0} />
      <StatCard label="Expected hours" value={expected} sub="Sum of all topics" />
      <StatCard
        label="Actual hours"
        value={actualHours}
        sub={expected > 0 ? `${hoursPct}% of expected (completed)` : "Completed topics only"}
      />
    </div>
  );
}
