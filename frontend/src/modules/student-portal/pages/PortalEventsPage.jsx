import { useQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { fetchPublicAdvertisements } from "@/services/publicApi";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PortalEventsPage() {
  const { data } = useQuery({
    queryKey: ["public", "ads", "events"],
    queryFn: () => fetchPublicAdvertisements("events"),
  });

  const items = data?.items || data?.events || [];

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <h1 className="text-2xl font-semibold">Events</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((e) => (
          <Card key={e._id}>
            {e.imageUrl && (
              <div
                className="h-36 bg-cover bg-center"
                style={{ backgroundImage: `url(${e.imageUrl})` }}
              />
            )}
            <CardHeader>
              <CardTitle className="text-base">{e.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              {e.description}
              {e.ctaUrl && (
                <Button size="sm" variant="outline" asChild>
                  <a href={e.ctaUrl} target="_blank" rel="noopener noreferrer">
                    {e.ctaLabel || "Register"}
                    <ExternalLink className="ml-2 h-4 w-4" />
                  </a>
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
      {!items.length && <p className="text-muted-foreground">No events listed.</p>}
    </div>
  );
}
