import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ROUTES } from "@/constants/routes";
import { fetchPublicPrograms } from "@/services/publicApi";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function PortalProgramsPage() {
  const [search, setSearch] = useState("");
  const { data: programs = [], isLoading } = useQuery({
    queryKey: ["public", "programs", search],
    queryFn: () => fetchPublicPrograms(search),
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <h1 className="text-2xl font-semibold">Programs</h1>
      <Input
        placeholder="Search by name or code…"
        className="max-w-md"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {programs.map((p) => (
            <Card key={p.programCode}>
              {p.bannerUrl && (
                <div
                  className="h-32 bg-cover bg-center"
                  style={{ backgroundImage: `url(${p.bannerUrl})` }}
                />
              )}
              <CardContent className="space-y-2 p-4">
                <h2 className="font-medium">{p.programName}</h2>
                <p className="text-xs text-muted-foreground">{p.skillset}</p>
                <Button variant="outline" size="sm" asChild>
                  <Link to={ROUTES.PORTAL_PROGRAM_DETAIL.replace(":code", p.programCode)}>
                    Details
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
