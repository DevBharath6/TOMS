import { useAuth } from "@/context/AuthContext";
import StatCard from "@/modules/dashboard/components/StatCard";
import {
  mockDashboardStats,
  mockDashboardSummary,
} from "@/modules/dashboard/data/mockDashboardData";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function DashboardPage() {
  const { user } = useAuth();
  const firstName = user?.firstName || "there";

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <section className="space-y-1">
        <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
          {getGreeting()}, {firstName}
        </h2>
        <p className="text-sm text-muted-foreground md:text-base">
          {mockDashboardSummary.subtitle}
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {mockDashboardStats.map((stat) => (
          <StatCard key={stat.id} {...stat} />
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card className="border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Recent activity</CardTitle>
            <CardDescription>Latest operational updates</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>Program &quot;Gen AI Fundamentals&quot; session completed.</p>
            <p>Runbook submitted for approval — Azure DevOps.</p>
            <p>Trainer availability updated for next week.</p>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Quick actions</CardTitle>
            <CardDescription>Common tasks (coming soon)</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2 sm:grid-cols-2">
            {["Schedule session", "Assign trainer", "Approve runbook", "Review leave"].map(
              (action) => (
                <div
                  key={action}
                  className="rounded-lg border border-dashed border-border/80 bg-muted/30 px-3 py-2.5 text-sm text-muted-foreground"
                >
                  {action}
                </div>
              )
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
