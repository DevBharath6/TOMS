import { Badge } from "@/components/ui/badge";
import {
  runbookStatusLabels,
  runbookStatusVariants,
} from "@/modules/runbooks/constants/runbookLabels";

export default function RunbookStatusBadge({ status }) {
  return (
    <Badge variant={runbookStatusVariants[status] || "secondary"}>
      {runbookStatusLabels[status] || status}
    </Badge>
  );
}
