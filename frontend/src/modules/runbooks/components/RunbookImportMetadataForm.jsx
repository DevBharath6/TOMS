import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  trainingLevels,
  trainingLevelLabels,
} from "@/modules/runbooks/constants/runbookLabels";
import { formatTrainerOption } from "@/modules/runbooks/utils/runbookHelpers";

export default function RunbookImportMetadataForm({
  programs,
  trainers,
  programId,
  onProgramIdChange,
  assignedTrainerId,
  onAssignedTrainerIdChange,
  track,
  onTrackChange,
  trainingLevel,
  onTrainingLevelChange,
  description,
  onDescriptionChange,
  reviewDate,
  onReviewDateChange,
  nextVersionLabel,
  expectedHoursPreview,
}) {
  return (
    <div className="w-full space-y-6 rounded-xl border bg-card p-6 shadow-sm md:p-8">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <div className="space-y-2 md:col-span-1">
          <Label>Program</Label>
          <Select value={programId} onValueChange={onProgramIdChange}>
            <SelectTrigger>
              <SelectValue placeholder="Select program" />
            </SelectTrigger>
            <SelectContent>
              {programs.map((p) => (
                <SelectItem key={p._id} value={p._id}>
                  {p.programName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2 md:col-span-1">
          <Label>Assigned trainer</Label>
          <Select value={assignedTrainerId} onValueChange={onAssignedTrainerIdChange}>
            <SelectTrigger>
              <SelectValue placeholder="Select trainer" />
            </SelectTrigger>
            <SelectContent>
              {trainers.map((t) => (
                <SelectItem key={t._id} value={t._id}>
                  {formatTrainerOption(t)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Track</Label>
          <Input
            value={track}
            onChange={(e) => onTrackChange(e.target.value)}
            placeholder="Core, Advanced…"
          />
        </div>

        <div className="space-y-2">
          <Label>Training level</Label>
          <Select value={trainingLevel} onValueChange={onTrainingLevelChange}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {trainingLevels.map((l) => (
                <SelectItem key={l} value={l}>
                  {trainingLevelLabels[l]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Version</Label>
          <Input value={nextVersionLabel} readOnly className="bg-muted font-mono" />
          <p className="text-xs text-muted-foreground">Assigned automatically on import</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-2 lg:col-span-2">
          <Label>Description</Label>
          <Textarea
            value={description}
            onChange={(e) => onDescriptionChange(e.target.value)}
            rows={3}
            placeholder="Optional notes for this runbook version"
          />
        </div>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Review date</Label>
            <Input
              type="date"
              value={reviewDate}
              onChange={(e) => onReviewDateChange(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Expected total hours</Label>
            <Input
              value={expectedHoursPreview ?? "—"}
              readOnly
              className="bg-muted tabular-nums"
            />
            <p className="text-xs text-muted-foreground">From validated rows after upload</p>
          </div>
        </div>
      </div>
    </div>
  );
}
