import { Link } from "react-router-dom";
import { Calendar, Clock, MapPin, User, Users } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useProgramReport } from "@/modules/programs/hooks/usePrograms";

const statusVariant = {
  upcoming: "secondary",
  running: "success",
  completed: "outline",
  paused: "warning",
  cancelled: "destructive",
};

function formatDate(date) {
  return date ? new Date(date).toLocaleDateString() : "—";
}

export default function ProgramOverviewTab({ program }) {
  const { data: report } = useProgramReport(program._id);
  const trainer = program.primaryTrainerId?.userId;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="border-border/60 lg:col-span-2">
        <CardHeader className="flex flex-row items-start justify-between">
          <div>
            <CardTitle className="text-base">Program overview</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">{program.skillset}</p>
          </div>
          <Badge variant={statusVariant[program.status] || "secondary"}>{program.status}</Badge>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="flex gap-3">
            <Users className="mt-0.5 h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Client</p>
              <Link
                to={ROUTES.CLIENT_DETAIL.replace(":id", program.clientId?._id)}
                className="text-sm font-medium hover:underline"
              >
                {program.clientId?.clientName}
              </Link>
            </div>
          </div>
          <div className="flex gap-3">
            <MapPin className="mt-0.5 h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Mode</p>
              <p className="text-sm capitalize">{program.mode}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <User className="mt-0.5 h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Primary trainer</p>
              <p className="text-sm">
                {trainer ? `${trainer.firstName} ${trainer.lastName}` : "Not assigned"}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <Users className="mt-0.5 h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Students</p>
              <p className="text-sm">{program.studentCount}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Calendar className="mt-0.5 h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Schedule</p>
              <p className="text-sm">
                {formatDate(program.startDate)} — {formatDate(program.endDate)}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <Clock className="mt-0.5 h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Hours</p>
              <p className="text-sm">
                {program.completedHours} / {program.committedHours} completed
              </p>
            </div>
          </div>
          {program.remarks && (
            <div className="sm:col-span-2">
              <p className="text-xs text-muted-foreground">Remarks</p>
              <p className="mt-1 text-sm">{program.remarks}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-border/60">
        <CardHeader>
          <CardTitle className="text-base">Progress</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="mb-2 flex justify-between text-sm">
              <span className="text-muted-foreground">Completion</span>
              <span className="font-medium">{report?.progressPercent ?? 0}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${report?.progressPercent ?? 0}%` }}
              />
            </div>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Committed</span>
              <span>{program.committedHours}h</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Completed</span>
              <span>{program.completedHours}h</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Remaining</span>
              <span>{program.remainingHours}h</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
