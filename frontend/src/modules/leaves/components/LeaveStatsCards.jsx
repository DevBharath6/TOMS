import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import LoadingState from "@/components/common/LoadingState";

export default function LeaveStatsCards({ stats, isLoading }) {
  if (isLoading) return <LoadingState size="sm" message="Loading leave stats…" />;

  const items = [
    { label: "Total requests", value: stats?.total ?? 0 },
    { label: "Pending", value: stats?.pending ?? 0 },
    { label: "Approved", value: stats?.byStatus?.approved ?? 0 },
    { label: "Rejected", value: stats?.byStatus?.rejected ?? 0 },
  ];

  return (
    <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <Card key={item.label}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {item.label}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{item.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
