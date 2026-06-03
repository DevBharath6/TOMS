import { useQuery } from "@tanstack/react-query";
import { fetchPublicBranding, fetchPublicContact } from "@/services/publicApi";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PortalContactPage() {
  const { data: contact } = useQuery({
    queryKey: ["public", "contact"],
    queryFn: fetchPublicContact,
  });
  const { data: branding } = useQuery({
    queryKey: ["public", "branding"],
    queryFn: fetchPublicBranding,
  });

  return (
    <div className="mx-auto max-w-lg space-y-6 px-4 py-8">
      <h1 className="text-2xl font-semibold">Contact</h1>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{contact?.organizationName || branding?.organizationName}</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          <p>For support with your training program, contact your program coordinator or operations team.</p>
          <p className="mt-4">Timezone: {contact?.timezone || branding?.timezone || "Asia/Kolkata"}</p>
        </CardContent>
      </Card>
    </div>
  );
}
