import { Badge } from "@/components/ui/badge";
import { programHealthLabels } from "@/modules/programs/constants/programLabels";

const variants = {
  healthy: "success",
  at_risk: "warning",
  delayed: "destructive",
};

export default function HealthBadge({ health, className }) {
  if (!health) return null;

  return (
    <Badge variant={variants[health] || "secondary"} className={className}>
      {programHealthLabels[health] || health}
    </Badge>
  );
}
