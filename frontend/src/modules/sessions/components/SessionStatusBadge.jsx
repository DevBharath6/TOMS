import { Badge } from "@/components/ui/badge";
import {
  sessionStatusLabels,
  sessionStatusVariants,
} from "@/modules/sessions/constants/sessionLabels";

export default function SessionStatusBadge({ status }) {
  return (
    <Badge variant={sessionStatusVariants[status] || "secondary"}>
      {sessionStatusLabels[status] || status}
    </Badge>
  );
}
