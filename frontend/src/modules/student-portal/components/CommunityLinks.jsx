import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { communityLinkFields } from "@/modules/programs/constants/programLabels";

export default function CommunityLinks({ links }) {
  if (!links) return null;
  const items = communityLinkFields
    .map(({ key, label }) => ({ key, label, url: links[key]?.trim() }))
    .filter((i) => i.url);

  if (!items.length) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {items.map(({ key, label, url }) => (
        <Button key={key} variant="outline" size="sm" asChild>
          <a href={url} target="_blank" rel="noopener noreferrer">
            {label}
            <ExternalLink className="ml-2 h-3.5 w-3.5" />
          </a>
        </Button>
      ))}
    </div>
  );
}
