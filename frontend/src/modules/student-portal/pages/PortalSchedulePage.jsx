import { useQuery } from "@tanstack/react-query";
import { fetchPublicPrograms, fetchPublicProgramSessions } from "@/services/publicApi";
import SessionCard from "@/modules/student-portal/components/SessionCard";

export default function PortalSchedulePage() {
  const { data: programs = [] } = useQuery({
    queryKey: ["public", "programs"],
    queryFn: () => fetchPublicPrograms(),
  });

  const sessionQueries = programs.map((p) => ({
    code: p.programCode,
    name: p.programName,
  }));

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <h1 className="text-2xl font-semibold">Schedule</h1>
      <p className="text-sm text-muted-foreground">Upcoming sessions across all programs</p>
      {sessionQueries.map(({ code, name }) => (
        <ProgramSessions key={code} code={code} name={name} />
      ))}
    </div>
  );
}

function ProgramSessions({ code, name }) {
  const { data } = useQuery({
    queryKey: ["public", "sessions", code],
    queryFn: () => fetchPublicProgramSessions(code),
  });
  if (!data?.sessions?.length) return null;
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-medium">{name}</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {data.sessions.map((s) => (
          <SessionCard key={s.sessionCode} session={s} />
        ))}
      </div>
    </section>
  );
}
