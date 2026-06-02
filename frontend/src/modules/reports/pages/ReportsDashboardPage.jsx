import PageContainer from "@/components/common/PageContainer";
import ErrorState from "@/components/common/ErrorState";
import LoadingState from "@/components/common/LoadingState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import HealthBadge from "@/modules/programs/components/HealthBadge";
import {
  useLeaveStatisticsReport,
  useProgramsReport,
  useRoomsReport,
  useRunbooksReport,
  useSessionDeliveryReport,
  useTrainerUtilizationReport,
} from "@/modules/reports/hooks/useReports";

function MetricCard({ label, value, hint }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-semibold">{value}</p>
        {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
      </CardContent>
    </Card>
  );
}

function ProgramsTab() {
  const { data, isLoading, isError, error, refetch } = useProgramsReport();

  if (isLoading) return <LoadingState message="Loading programs report…" />;
  if (isError) return <ErrorState message={error?.message} onRetry={refetch} />;

  const summary = data?.summary;
  const programs = data?.programs ?? [];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <MetricCard label="Total programs" value={summary?.total ?? 0} />
        <MetricCard label="Active" value={summary?.active ?? 0} />
        <MetricCard label="Completed" value={summary?.completed ?? 0} />
        <MetricCard label="Delayed" value={summary?.delayed ?? 0} />
        <MetricCard
          label="Avg progress"
          value={`${summary?.averageProgressPercent ?? 0}%`}
        />
      </div>
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Program</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Health</TableHead>
              <TableHead>Progress</TableHead>
              <TableHead>Variance</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {programs.map((row) => (
              <TableRow key={row.programId}>
                <TableCell>
                  <div className="font-medium">{row.programName}</div>
                  <div className="text-xs text-muted-foreground">{row.programCode}</div>
                </TableCell>
                <TableCell>{row.clientName}</TableCell>
                <TableCell className="capitalize">{row.status?.replace("_", " ")}</TableCell>
                <TableCell>
                  <HealthBadge health={row.programHealth} />
                </TableCell>
                <TableCell>{row.progressPercent}%</TableCell>
                <TableCell>{row.variance > 0 ? `+${row.variance}` : row.variance}%</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function TrainersTab() {
  const { data, isLoading, isError, error, refetch } = useTrainerUtilizationReport();

  if (isLoading) return <LoadingState message="Loading trainer utilization…" />;
  if (isError) return <ErrorState message={error?.message} onRetry={refetch} />;

  return (
    <div className="rounded-lg border overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Trainer</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Sessions</TableHead>
            <TableHead>Completed</TableHead>
            <TableHead>Scheduled</TableHead>
            <TableHead>Delivered h</TableHead>
            <TableHead>Assigned h</TableHead>
            <TableHead>Utilization</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {(data ?? []).map((row) => (
            <TableRow key={row.trainerId}>
              <TableCell>{row.trainerName}</TableCell>
              <TableCell className="capitalize">{row.availabilityStatus || "—"}</TableCell>
              <TableCell>{row.totalSessions}</TableCell>
              <TableCell>{row.completedSessions}</TableCell>
              <TableCell>{row.scheduledSessions}</TableCell>
              <TableCell>{row.deliveredHours ?? 0}</TableCell>
              <TableCell>{row.assignedHours ?? 0}</TableCell>
              <TableCell>{row.utilizationPercent}%</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function SessionsTab() {
  const { data, isLoading, isError, error, refetch } = useSessionDeliveryReport();

  if (isLoading) return <LoadingState message="Loading session metrics…" />;
  if (isError) return <ErrorState message={error?.message} onRetry={refetch} />;

  const scheduled = data?.byStatus?.scheduled ?? 0;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      <MetricCard label="Total sessions" value={data?.total ?? 0} />
      <MetricCard label="Scheduled" value={scheduled} />
      <MetricCard
        label="Completed"
        value={data?.completed ?? 0}
        hint={`${data?.completionRate ?? 0}% completion rate`}
      />
      <MetricCard
        label="Cancelled"
        value={data?.cancelled ?? 0}
        hint={`${data?.cancellationRate ?? 0}% cancellation rate`}
      />
      <MetricCard label="Rescheduled" value={data?.rescheduled ?? 0} />
    </div>
  );
}

function RoomsTab() {
  const { data, isLoading, isError, error, refetch } = useRoomsReport();

  if (isLoading) return <LoadingState message="Loading room occupancy…" />;
  if (isError) return <ErrorState message={error?.message} onRetry={refetch} />;

  const summary = data?.summary;
  const rooms = data?.rooms ?? [];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard label="Available rooms" value={summary?.roomCount ?? 0} />
        <MetricCard
          label="Booked hours"
          value={summary?.totalBookedHours ?? 0}
        />
        <MetricCard
          label="Available hours"
          value={summary?.totalAvailableHours ?? 0}
          hint="Per-room monthly capacity estimate"
        />
        <MetricCard
          label="Avg occupancy"
          value={`${summary?.averageOccupancyPercent ?? 0}%`}
        />
      </div>
      <div className="rounded-lg border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Room</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Sessions</TableHead>
              <TableHead>Booked h</TableHead>
              <TableHead>Available h</TableHead>
              <TableHead>Occupancy</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rooms.map((row) => (
              <TableRow key={row.roomId}>
                <TableCell>
                  <div className="font-medium">{row.roomName}</div>
                  <div className="text-xs text-muted-foreground">{row.roomCode}</div>
                </TableCell>
                <TableCell className="capitalize">{row.roomType}</TableCell>
                <TableCell>{row.sessionCount}</TableCell>
                <TableCell>{row.bookedHours}</TableCell>
                <TableCell>{row.availableHours}</TableCell>
                <TableCell>{row.occupancyPercent}%</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function RunbooksTab() {
  const { data, isLoading, isError, error, refetch } = useRunbooksReport();

  if (isLoading) return <LoadingState message="Loading runbook coverage…" />;
  if (isError) return <ErrorState message={error?.message} onRetry={refetch} />;

  const summary = data?.summary;
  const runbooks = data?.runbooks ?? [];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard label="Runbooks" value={summary?.runbookCount ?? 0} />
        <MetricCard label="Total topics" value={summary?.totalTopics ?? 0} />
        <MetricCard label="Completed topics" value={summary?.completedTopics ?? 0} />
        <MetricCard
          label="Coverage"
          value={`${summary?.coveragePercent ?? summary?.averageCoveragePercent ?? 0}%`}
        />
      </div>
      <div className="rounded-lg border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Program</TableHead>
              <TableHead>Version</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Topics</TableHead>
              <TableHead>Completed</TableHead>
              <TableHead>Coverage</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {runbooks.map((row) => (
              <TableRow key={row.runbookId}>
                <TableCell>{row.programCode}</TableCell>
                <TableCell>{row.version}</TableCell>
                <TableCell className="capitalize">{row.status?.replace("_", " ")}</TableCell>
                <TableCell>{row.totalTopics}</TableCell>
                <TableCell>{row.completedTopics}</TableCell>
                <TableCell>{row.coveragePercent}%</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function LeavesTab() {
  const { data, isLoading, isError, error, refetch } = useLeaveStatisticsReport();

  if (isLoading) return <LoadingState message="Loading leave statistics…" />;
  if (isError) return <ErrorState message={error?.message} onRetry={refetch} />;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      <MetricCard label="Total requests" value={data?.total ?? 0} />
      <MetricCard label="Pending" value={data?.pending ?? 0} />
      <MetricCard label="Approved" value={data?.approved ?? 0} />
      <MetricCard label="Rejected" value={data?.rejected ?? 0} />
      <MetricCard label="Approval rate" value={`${data?.approvalRate ?? 0}%`} />
    </div>
  );
}

export default function ReportsDashboardPage() {
  return (
    <PageContainer
      title="Reports"
      description="Programs, trainers, sessions, rooms, runbooks, and leave analytics"
    >
      <Tabs defaultValue="programs">
        <TabsList className="mb-4 flex h-auto flex-wrap gap-1">
          <TabsTrigger value="programs">Programs</TabsTrigger>
          <TabsTrigger value="trainers">Trainers</TabsTrigger>
          <TabsTrigger value="sessions">Sessions</TabsTrigger>
          <TabsTrigger value="rooms">Rooms</TabsTrigger>
          <TabsTrigger value="runbooks">Runbooks</TabsTrigger>
          <TabsTrigger value="leaves">Leaves</TabsTrigger>
        </TabsList>
        <TabsContent value="programs">
          <ProgramsTab />
        </TabsContent>
        <TabsContent value="trainers">
          <TrainersTab />
        </TabsContent>
        <TabsContent value="sessions">
          <SessionsTab />
        </TabsContent>
        <TabsContent value="rooms">
          <RoomsTab />
        </TabsContent>
        <TabsContent value="runbooks">
          <RunbooksTab />
        </TabsContent>
        <TabsContent value="leaves">
          <LeavesTab />
        </TabsContent>
      </Tabs>
    </PageContainer>
  );
}
