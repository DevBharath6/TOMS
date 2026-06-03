import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  fetchPublicBranding,
  fetchPublicProgram,
  fetchPublicProgramSessions,
  fetchPublicPrograms,
} from "@/services/publicApi";
import { communityLinkFields } from "@/modules/programs/constants/programLabels";

export default function StudentPortalPage() {
  const [selectedCode, setSelectedCode] = useState("");

  const { data: branding } = useQuery({
    queryKey: ["public", "branding"],
    queryFn: fetchPublicBranding,
  });

  const { data: programs = [], isLoading: programsLoading } = useQuery({
    queryKey: ["public", "programs"],
    queryFn: fetchPublicPrograms,
  });

  const { data: programDetail, isLoading: detailLoading } = useQuery({
    queryKey: ["public", "program", selectedCode],
    queryFn: () => fetchPublicProgram(selectedCode),
    enabled: Boolean(selectedCode),
  });

  const { data: sessionsData } = useQuery({
    queryKey: ["public", "sessions", selectedCode],
    queryFn: () => fetchPublicProgramSessions(selectedCode),
    enabled: Boolean(selectedCode),
  });

  return (
    <div className="min-h-screen bg-muted/30">
      {branding?.portalBannerUrl && (
        <div
          className="h-40 w-full bg-cover bg-center"
          style={{ backgroundImage: `url(${branding.portalBannerUrl})` }}
        />
      )}
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
        <header className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            {branding?.organizationName || "Student portal"}
          </h1>
          <p className="text-sm text-muted-foreground">
            Public program information — no login required (Phase G preview)
          </p>
        </header>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Programs</CardTitle>
            <CardDescription>Select a program to view details and upcoming sessions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {programsLoading ? (
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            ) : programs.length === 0 ? (
              <p className="text-sm text-muted-foreground">No public programs available.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {programs.map((p) => (
                  <Button
                    key={p.programCode}
                    variant={selectedCode === p.programCode ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedCode(p.programCode)}
                  >
                    {p.programName}
                  </Button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {selectedCode && (
          <>
            {detailLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : programDetail ? (
              <Card>
                <CardHeader>
                  {programDetail.bannerUrl && (
                    <img
                      src={programDetail.bannerUrl}
                      alt=""
                      className="mb-4 h-32 w-full rounded-md object-cover"
                    />
                  )}
                  <CardTitle>{programDetail.programName}</CardTitle>
                  <CardDescription>
                    {programDetail.programCode} · {programDetail.client?.clientName} ·{" "}
                    {programDetail.skillset}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {communityLinkFields.map(({ key, label }) => {
                      const url = programDetail.communityLinks?.[key]?.trim();
                      if (!url) return null;
                      return (
                        <Button key={key} variant="outline" size="sm" asChild>
                          <a href={url} target="_blank" rel="noopener noreferrer">
                            {label}
                            <ExternalLink className="ml-2 h-3.5 w-3.5" />
                          </a>
                        </Button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            ) : null}

            {sessionsData?.sessions?.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Upcoming sessions</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 text-sm">
                    {sessionsData.sessions.map((s) => (
                      <li key={s.sessionCode} className="rounded-md border p-3">
                        <p className="font-medium">{s.topicCovered || s.sessionCode}</p>
                        <p className="text-muted-foreground">
                          {new Date(s.sessionDate).toLocaleDateString()} · {s.startTime}–{s.endTime}
                          {s.trainerName ? ` · ${s.trainerName}` : ""}
                        </p>
                        {s.meetingLink && (
                          <Button variant="link" className="h-auto p-0" asChild>
                            <a href={s.meetingLink} target="_blank" rel="noopener noreferrer">
                              Join meeting
                            </a>
                          </Button>
                        )}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  );
}
