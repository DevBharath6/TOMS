import { ExternalLink, MessageCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { communityLinkFields } from "@/modules/programs/constants/programLabels";

function hasAnyLink(links) {
  if (!links) return false;
  return communityLinkFields.some(({ key }) => Boolean(links[key]?.trim()));
}

export default function ProgramCommunityLinksCard({ communityLinks }) {
  if (!hasAnyLink(communityLinks)) {
    return null;
  }

  return (
    <Card className="border-border/60 lg:col-span-3">
      <CardHeader>
        <CardTitle className="text-base">Community links</CardTitle>
        <CardDescription>Student group channels for this program</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          {communityLinkFields.map(({ key, label }) => {
            const url = communityLinks?.[key]?.trim();
            if (!url) return null;
            return (
              <li key={key}>
                <Button variant="outline" size="sm" asChild>
                  <a href={url} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="mr-2 h-4 w-4" />
                    {label}
                    <ExternalLink className="ml-2 h-3.5 w-3.5 opacity-60" />
                  </a>
                </Button>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
