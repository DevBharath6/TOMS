import { useQuery } from "@tanstack/react-query";
import { fetchPublicAdvertisements } from "@/services/publicApi";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PortalResourcesPage() {
  const { data } = useQuery({
    queryKey: ["public", "ads", "placements"],
    queryFn: () => fetchPublicAdvertisements("placement_highlights"),
  });

  const items = data?.items || data?.placements || [];

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <h1 className="text-2xl font-semibold">Resources</h1>
      <p className="text-sm text-muted-foreground">Placement highlights and learning resources</p>
      <div className="grid gap-4 md:grid-cols-2">
        {items.map((r) => (
          <Card key={r._id}>
            <CardHeader>
              <CardTitle className="text-base">{r.title}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm">{r.description || r.subtitle}</CardContent>
          </Card>
        ))}
      </div>
      {!items.length && <p className="text-muted-foreground">No resources published yet.</p>}
    </div>
  );
}
