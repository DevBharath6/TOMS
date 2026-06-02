import { Badge } from "@/components/ui/badge";
import { formatRunbookDate, trainingLevelLabels } from "@/modules/runbooks/constants/runbookLabels";
import { trainerDisplayName } from "@/modules/runbooks/utils/runbookHelpers";

export default function RunbookMetadataStrip({ runbook }) {
  const chips = [
    { label: "Code", value: runbook.programCode },
    { label: "Level", value: trainingLevelLabels[runbook.trainingLevel] },
    { label: "Trainer", value: trainerDisplayName(runbook.assignedTrainerId) },
    runbook.track && { label: "Track", value: runbook.track },
    { label: "Items", value: String(runbook.itemCount ?? 0) },
    runbook.reviewDate && {
      label: "Review",
      value: formatRunbookDate(runbook.reviewDate),
    },
    { label: "Updated", value: formatRunbookDate(runbook.updatedAt) },
    runbook.sourceFileName && { label: "Source", value: runbook.sourceFileName },
  ].filter(Boolean);

  return (
    <div className="mb-6 flex flex-wrap gap-2">
      {chips.map((chip) => (
        <Badge key={chip.label} variant="outline" className="gap-1.5 px-2.5 py-1 font-normal">
          <span className="text-muted-foreground">{chip.label}:</span>
          <span className="max-w-[200px] truncate font-medium">{chip.value}</span>
        </Badge>
      ))}
      {runbook.description && (
        <p className="w-full text-sm text-muted-foreground">{runbook.description}</p>
      )}
    </div>
  );
}
