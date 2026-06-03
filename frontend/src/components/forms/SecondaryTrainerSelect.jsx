import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

/**
 * Multi-select trainers by checkbox (excludes primary trainer).
 */
export default function SecondaryTrainerSelect({
  trainers = [],
  primaryTrainerId = "",
  value = [],
  onChange,
  disabled = false,
}) {
  const selected = new Set((value || []).map(String));
  const options = trainers.filter((t) => t._id && String(t._id) !== String(primaryTrainerId));

  const toggle = (id, checked) => {
    const next = new Set(selected);
    if (checked) next.add(String(id));
    else next.delete(String(id));
    onChange(Array.from(next));
  };

  if (!options.length) {
    return (
      <p className="text-sm text-muted-foreground">
        {primaryTrainerId
          ? "No other trainers available to add."
          : "Select a primary trainer first, or add more trainers in the directory."}
      </p>
    );
  }

  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {options.map((trainer) => {
        const id = String(trainer._id);
        const label = trainer.label || trainer.fullName || trainer.employeeId;
        return (
          <div key={id} className="flex items-center gap-2 rounded-md border px-3 py-2">
            <Checkbox
              id={`secondary-trainer-${id}`}
              checked={selected.has(id)}
              disabled={disabled}
              onCheckedChange={(checked) => toggle(id, Boolean(checked))}
            />
            <Label htmlFor={`secondary-trainer-${id}`} className="cursor-pointer text-sm font-normal">
              {label}
            </Label>
          </div>
        );
      })}
    </div>
  );
}
