import { Link } from "react-router-dom";
import JoinMeetingButton from "@/modules/sessions/components/JoinMeetingButton";
import {
  AlertTriangle,
  BookOpen,
  CalendarDays,
  CalendarClock,
  DoorOpen,
  Loader2,
  Users,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { ROUTES } from "@/constants/routes";
import StatCard from "@/modules/dashboard/components/StatCard";
import {
  useCancelledSessions,
  useDashboardSummary,
  useDelayedPrograms,
  useTodaySessions,
  useUpcomingSessions,
} from "@/modules/dashboard/hooks/useDashboard";
import { formatSessionDateTimeIst } from "@/modules/sessions/constants/sessionLabels";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function DashboardPage() {
  const { user } = useAuth();
  const firstName = user?.firstName || "there";

  const { data: summary, isLoading: summaryLoading } = useDashboardSummary();
  const { data: todaySessions = [] } = useTodaySessions();
  const { data: upcoming = [] } = useUpcomingSessions();
  const { data: cancelled = [] } = useCancelledSessions();
  const { data: delayed = [] } = useDelayedPrograms();

  const stats = summary
    ? [
        {
          id: "active",
          title: "Active programs",
          value: summary.activePrograms,
          icon: BookOpen,
          accent: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
        },
        {
          id: "today",
          title: "Today's sessions",
          value: summary.todaySessions,
          icon: CalendarDays,
          accent: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
        },
        {
          id: "upcoming",
          title: "Upcoming sessions",
          value: summary.upcomingSessions,
          icon: CalendarClock,
          accent: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
        },
        {
          id: "trainers",
          title: "Available trainers",
          value: summary.availableTrainers,
          icon: Users,
          accent: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
        },
        {
          id: "rooms",
          title: "Available rooms",
          value: summary.availableRooms,
          icon: DoorOpen,
          accent: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
        },
        {
          id: "delayed",
          title: "At-risk / delayed",
          value: summary.delayedPrograms,
          icon: AlertTriangle,
          accent: "bg-red-500/10 text-red-600 dark:text-red-400",
        },
      ]
    : [];

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <section className="space-y-1">
        <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
          {getGreeting()}, {firstName}
        </h2>
        <p className="text-sm text-muted-foreground md:text-base">
          Operations overview — schedules and delivery in IST
        </p>
      </section>

      {summaryLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stats.map((stat) => (
            <StatCard key={stat.id} {...stat} />
          ))}
        </section>
      )}

      <section className="grid gap-4 lg:grid-cols-2">
        <Card className="border-border/60">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Today&apos;s sessions</CardTitle>
              <CardDescription>Scheduled for today (IST)</CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link to={ROUTES.CALENDAR}>Calendar</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {todaySessions.length === 0 ? (
              <p className="text-muted-foreground">No sessions today.</p>
            ) : (
              todaySessions.map((s) => (
                <div
                  key={s._id}
                  className="rounded-md border border-border/60 px-3 py-2 hover:bg-muted/40"
                >
                  <Link
                    to={ROUTES.SESSION_DETAIL.replace(":id", s._id)}
                    className="block font-medium hover:underline"
                  >
                    {s.programId?.programName}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    {formatSessionDateTimeIst(s.sessionDate, s.startTime)} · {s.sessionCode}
                  </p>
                  {s.meetingLink && (
                    <div className="mt-2" onClick={(e) => e.stopPropagation()}>
                      <JoinMeetingButton url={s.meetingLink} size="sm" />
                    </div>
                  )}
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader>
            <CardTitle className="text-base">Upcoming sessions</CardTitle>
            <CardDescription>Next scheduled delivery</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {upcoming.length === 0 ? (
              <p className="text-muted-foreground">No upcoming sessions.</p>
            ) : (
              upcoming.slice(0, 5).map((s) => (
                <div key={s._id} className="space-y-2 border-b border-border/40 pb-3 last:border-0">
                  <div className="text-muted-foreground">
                    <Link
                      to={ROUTES.SESSION_DETAIL.replace(":id", s._id)}
                      className="font-medium text-foreground hover:underline"
                    >
                      {s.programId?.programName}
                    </Link>
                    {" — "}
                    {formatSessionDateTimeIst(s.sessionDate, s.startTime)}
                  </div>
                  {s.meetingLink && <JoinMeetingButton url={s.meetingLink} size="sm" />}
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader>
            <CardTitle className="text-base">Cancelled today</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            {cancelled.length === 0 ? (
              <p>None</p>
            ) : (
              cancelled.map((s) => (
                <p key={s._id}>
                  {s.programId?.programName} ({s.sessionCode})
                </p>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader>
            <CardTitle className="text-base">Delayed / at-risk programs</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {delayed.length === 0 ? (
              <p className="text-muted-foreground">All programs on track.</p>
            ) : (
              delayed.map((p) => (
                <Link
                  key={p._id}
                  to={ROUTES.PROGRAM_DETAIL.replace(":id", p._id)}
                  className="block text-foreground hover:underline"
                >
                  {p.programName} — {p.progressPercentage}% ({p.programHealth})
                </Link>
              ))
            )}
          </CardContent>
        </Card>
      </section>

      <section className="flex flex-wrap gap-2">
        <Button asChild>
          <Link to={ROUTES.SESSION_CREATE}>Schedule session</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link to={ROUTES.SESSIONS}>All sessions</Link>
        </Button>
      </section>
    </div>
  );
}
