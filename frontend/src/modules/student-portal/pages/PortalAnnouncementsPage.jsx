import { useQuery } from "@tanstack/react-query";
import { fetchPublicAdvertisements } from "@/services/publicApi";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PortalAnnouncementsPage() {
  const { data } = useQuery({
    queryKey: ["public", "ads", "announcements"],
    queryFn: () => fetchPublicAdvertisements("announcement_strip"),
  });

  const items = data?.items || data?.announcements || [];

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <h1 className="text-2xl font-semibold">Announcements</h1>
      {items.map((a) => (
        <Card key={a._id}>
          <CardHeader>
            <CardTitle className="text-base">{a.title}</CardTitle>
            {a.subtitle && <p className="text-sm text-muted-foreground">{a.subtitle}</p>}
          </CardHeader>
          {(a.description || a.imageUrl) && (
            <CardContent className="space-y-2 text-sm">
              {a.imageUrl && <img src={a.imageUrl} alt="" className="rounded-md" />}
              {a.description}
            </CardContent>
          )}
        </Card>
      ))}
      {!items.length && <p className="text-muted-foreground">No announcements at this time.</p>}
    </div>
  );
}
