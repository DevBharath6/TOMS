import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { fetchPublicAdvertisements, fetchPublicPrograms } from "@/services/publicApi";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export default function PortalHomePage() {
  const [search, setSearch] = useState("");
  const { data: ads } = useQuery({
    queryKey: ["public", "ads"],
    queryFn: () => fetchPublicAdvertisements(),
  });
  const { data: programs = [] } = useQuery({
    queryKey: ["public", "programs", search],
    queryFn: () => fetchPublicPrograms(search),
  });

  const hero = ads?.hero || [];

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-8">
      {hero.length > 0 && (
        <section className="space-y-4">
          <div className="flex gap-4 overflow-x-auto pb-2 snap-x">
            {hero.map((slide) => (
              <Card
                key={slide._id}
                className="min-w-[85%] shrink-0 snap-center overflow-hidden border-0 md:min-w-[70%]"
              >
                {slide.imageUrl && (
                  <div
                    className="h-48 bg-cover bg-center md:h-64"
                    style={{ backgroundImage: `url(${slide.imageUrl})` }}
                  />
                )}
                <CardContent className="space-y-2 p-6">
                  <h2 className="text-xl font-semibold">{slide.title}</h2>
                  {slide.subtitle && <p className="text-muted-foreground">{slide.subtitle}</p>}
                  {slide.ctaUrl && (
                    <Button asChild size="sm">
                      <a href={slide.ctaUrl} target="_blank" rel="noopener noreferrer">
                        {slide.ctaLabel || "Learn more"}
                        <ExternalLink className="ml-2 h-4 w-4" />
                      </a>
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {(ads?.announcements?.length ?? 0) > 0 && (
        <section className="rounded-lg border bg-primary/5 px-4 py-3">
          <p className="text-sm font-medium">Announcements</p>
          <ul className="mt-2 space-y-1 text-sm">
            {ads.announcements.slice(0, 3).map((a) => (
              <li key={a._id}>{a.title}</li>
            ))}
          </ul>
          <Button variant="link" className="mt-2 h-auto p-0" asChild>
            <Link to={ROUTES.PORTAL_ANNOUNCEMENTS}>View all</Link>
          </Button>
        </section>
      )}

      <section className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold">Program catalog</h2>
          <Input
            placeholder="Search programs…"
            className="max-w-xs"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {programs.map((p) => (
            <Card key={p.programCode} className="overflow-hidden transition-shadow hover:shadow-md">
              {p.bannerUrl && (
                <div
                  className="h-28 bg-cover bg-center"
                  style={{ backgroundImage: `url(${p.bannerUrl})` }}
                />
              )}
              <CardContent className="space-y-2 p-4">
                <h3 className="font-medium">{p.programName}</h3>
                <p className="text-xs text-muted-foreground">{p.clientName}</p>
                <Button variant="outline" size="sm" asChild>
                  <Link to={ROUTES.PORTAL_PROGRAM_DETAIL.replace(":code", p.programCode)}>
                    View program
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
