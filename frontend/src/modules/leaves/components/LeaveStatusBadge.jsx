import { Badge } from "@/components/ui/badge";
import {
  leaveStatusLabels,
  leaveStatusVariants,
} from "@/modules/leaves/constants/leaveLabels";

export default function LeaveStatusBadge({ status }) {
  return (
    <Badge variant={leaveStatusVariants[status] || "secondary"}>
      {leaveStatusLabels[status] || status}
    </Badge>
  );
}
