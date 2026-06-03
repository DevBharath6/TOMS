import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ROUTES } from "@/constants/routes";
import { fetchPublicProgram, fetchPublicProgramSessions } from "@/services/publicApi";
import CommunityLinks from "@/modules/student-portal/components/CommunityLinks";
import SessionCard from "@/modules/student-portal/components/SessionCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PortalProgramDetailPage() {
  const { code } = useParams();
  const { data: program, isLoading } = useQuery({
    queryKey: ["public", "program", code],
    queryFn: () => fetchPublicProgram(code),
    enabled: Boolean(code),
  });
  const { data: sessionsData } = useQuery({
    queryKey: ["public", "sessions", code],
    queryFn: () => fetchPublicProgramSessions(code),
    enabled: Boolean(code),
  });

  if (isLoading) return <p className="p-8 text-muted-foreground">Loading…</p>;
  if (!program) {
    return (
      <div className="p-8">
        <p>Program not found.</p>
        <Button variant="link" asChild>
          <Link to={ROUTES.PORTAL_PROGRAMS}>Back to programs</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      {program.bannerUrl && (
        <div
          className="h-48 rounded-xl bg-cover bg-center md:h-64"
          style={{ backgroundImage: `url(${program.bannerUrl})` }}
        />
      )}
      <div>
        <Button variant="ghost" size="sm" asChild>
          <Link to={ROUTES.PORTAL_PROGRAMS}>← Programs</Link>
        </Button>
        <h1 className="mt-2 text-3xl font-semibold">{program.programName}</h1>
        <p className="text-muted-foreground">
          {program.client?.clientName} · {program.skillset} · {program.mode}
        </p>
      </div>

      {program.description && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">About</CardTitle>
          </CardHeader>
          <CardContent className="text-sm">{program.description}</CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Duration</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          {program.startDate && new Date(program.startDate).toLocaleDateString()} —{" "}
          {program.endDate && new Date(program.endDate).toLocaleDateString()}
        </CardContent>
      </Card>

      {program.trainers?.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Trainers</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            {program.trainers.map((t) => (
              <div key={t.name} className="flex items-center gap-2 text-sm">
                {t.profileImage && (
                  <img src={t.profileImage} alt="" className="h-10 w-10 rounded-full object-cover" />
                )}
                <span>
                  {t.name}
                  {t.role === "secondary" && (
                    <span className="text-muted-foreground"> (co-trainer)</span>
                  )}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Community</CardTitle>
        </CardHeader>
        <CardContent>
          <CommunityLinks links={program.communityLinks} />
        </CardContent>
      </Card>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Upcoming sessions</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {(sessionsData?.sessions || []).map((s) => (
            <SessionCard key={s.sessionCode} session={s} />
          ))}
        </div>
        {!sessionsData?.sessions?.length && (
          <p className="text-sm text-muted-foreground">No upcoming sessions scheduled.</p>
        )}
      </section>
    </div>
  );
}
