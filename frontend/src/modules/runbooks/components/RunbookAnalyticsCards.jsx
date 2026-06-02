import RunbookAnalyticsDashboard from "@/modules/runbooks/components/RunbookAnalyticsDashboard";

/** @deprecated Use RunbookAnalyticsDashboard */
export default function RunbookAnalyticsCards({ analytics, items = [] }) {
  return <RunbookAnalyticsDashboard analytics={analytics} items={items} />;
}
