import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Loader2, MoreHorizontal, Pencil } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import ProgramLifecycleMenu from "@/modules/programs/components/ProgramLifecycleMenu";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ProgramOverviewTab from "@/modules/programs/components/ProgramOverviewTab";
import ProgramPlannerTab from "@/modules/programs/components/ProgramPlannerTab";
import ProgramSessionsTab from "@/modules/programs/components/ProgramSessionsTab";
import ProgramRunbooksTab from "@/modules/programs/components/ProgramRunbooksTab";
import HealthBadge from "@/modules/programs/components/HealthBadge";
import { useAuth } from "@/context/AuthContext";
import { ROLES } from "@/constants/roles";
import ProgramBannerCard from "@/modules/programs/components/ProgramBannerCard";
import { useProgram } from "@/modules/programs/hooks/usePrograms";

function PlaceholderTab({ title, description }) {
  return (
    <Card className="border-border/60 border-dashed">
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        This section will be available in a future sprint.
      </CardContent>
    </Card>
  );
}

export default function ProgramDetailsPage() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") || "overview";

  const { user } = useAuth();
  const canManageMedia =
    user?.role === ROLES.SUPER_ADMIN || user?.role === ROLES.OPERATIONS;
  const { data: program, isLoading, isError, error, refetch } = useProgram(id);

  if (isLoading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError || !program) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" asChild>
          <Link to={ROUTES.PROGRAMS}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to programs
          </Link>
        </Button>
        <div className="rounded-md border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          {error?.message || "Program not found"}
        </div>
      </div>
    );
  }

  const handleTabChange = (value) => {
    setSearchParams({ tab: value });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link to={ROUTES.PROGRAMS} className="hover:text-foreground">
              Programs
            </Link>
            <span>/</span>
            <span className="font-mono text-xs">{program.programCode}</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{program.programName}</h1>
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span>
              {program.clientId?.clientName} · {program.skillset} ·{" "}
              <span className="capitalize">{program.mode}</span>
            </span>
            <HealthBadge health={program.programHealth} />
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button variant="outline" asChild>
            <Link to={ROUTES.PROGRAMS}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Link>
          </Button>
          <Button asChild>
            <Link to={ROUTES.PROGRAM_EDIT.replace(":id", program._id)}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit program
            </Link>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <ProgramLifecycleMenu
                programId={program._id}
                status={program.status}
                onDone={() => refetch()}
              />
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {canManageMedia && (
        <ProgramBannerCard programId={program._id} bannerUrl={program.bannerUrl} />
      )}

      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-flex">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="planner">Planner</TabsTrigger>
          <TabsTrigger value="sessions">Sessions</TabsTrigger>
          <TabsTrigger value="runbooks">Runbooks</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <ProgramOverviewTab program={program} />
        </TabsContent>

        <TabsContent value="planner">
          <ProgramPlannerTab programId={program._id} />
        </TabsContent>

        <TabsContent value="sessions">
          <ProgramSessionsTab programId={program._id} />
        </TabsContent>

        <TabsContent value="runbooks">
          <ProgramRunbooksTab programId={program._id} />
        </TabsContent>

        <TabsContent value="reports">
          <PlaceholderTab
            title="Reports"
            description="Program delivery and utilization reports."
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
