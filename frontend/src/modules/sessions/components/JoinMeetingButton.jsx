import { ExternalLink, Video } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  detectMeetingProvider,
  isValidMeetingUrl,
} from "@/modules/sessions/utils/meetingLink";

const providerVariant = {
  teams: "default",
  google_meet: "secondary",
  zoom: "outline",
  unknown: "secondary",
};

export default function JoinMeetingButton({
  url,
  size = "default",
  showBadge = true,
  className,
}) {
  if (!isValidMeetingUrl(url)) return null;

  const provider = detectMeetingProvider(url);

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <Button size={size} asChild>
        <a href={url.trim()} target="_blank" rel="noopener noreferrer">
          <Video className="mr-2 h-4 w-4" />
          Join Meeting
          <ExternalLink className="ml-2 h-3.5 w-3.5 opacity-70" />
        </a>
      </Button>
      {showBadge && (
        <Badge variant={providerVariant[provider.id] || "secondary"}>{provider.label}</Badge>
      )}
    </div>
  );
}
