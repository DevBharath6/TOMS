import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { isFieldEditable } from "@/modules/runbooks/constants/runbookFieldCategories";
import { formatCellDisplay, toDateInputValue } from "@/modules/runbooks/utils/runbookHelpers";

export default function RunbookItemCell({
  item,
  column,
  curriculumEditable,
  deliveryEditable,
  onSave,
}) {
  const value = item[column.key];
  const editable = isFieldEditable(column.key, { curriculumEditable, deliveryEditable });

  if (!editable) {
    return (
      <span className="block max-w-full truncate text-xs" title={formatCellDisplay(item, column)}>
        {formatCellDisplay(item, column)}
      </span>
    );
  }

  if (column.type === "select") {
    return (
      <Select
        value={value || undefined}
        onValueChange={(v) => onSave({ [column.key]: v })}
      >
        <SelectTrigger className="h-8 min-w-[100px] text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {column.options.map((opt) => (
            <SelectItem key={opt} value={opt}>
              {opt.replace(/_/g, " ")}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }

  if (column.type === "boolean") {
    return (
      <Select
        value={value ? "yes" : "no"}
        onValueChange={(v) => onSave({ sessionGenerated: v === "yes" })}
      >
        <SelectTrigger className="h-8 w-[72px] text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="yes">Yes</SelectItem>
          <SelectItem value="no">No</SelectItem>
        </SelectContent>
      </Select>
    );
  }

  if (column.type === "date") {
    return (
      <Input
        type="date"
        className="h-8 text-xs"
        defaultValue={toDateInputValue(value)}
        onBlur={(e) => {
          const next = e.target.value ? new Date(e.target.value).toISOString() : null;
          const prev = value ? new Date(value).toISOString().slice(0, 10) : "";
          if (e.target.value !== prev) {
            onSave({ [column.key]: next });
          }
        }}
      />
    );
  }

  if (column.type === "number") {
    return (
      <Input
        type="number"
        className="h-8 w-20 text-xs"
        step={column.key === "day" ? "1" : "0.5"}
        min={column.key === "day" ? "0" : "0.01"}
        max={column.key === "estimatedDurationHours" ? "24" : undefined}
        defaultValue={value ?? ""}
        onBlur={(e) => {
          const num = e.target.value === "" ? null : Number(e.target.value);
          if (num !== value) onSave({ [column.key]: num });
        }}
      />
    );
  }

  if (column.type === "textarea") {
    return (
      <Input
        className="h-8 min-w-[120px] text-xs"
        defaultValue={value || ""}
        onBlur={(e) => {
          const next = e.target.value.trim();
          if (next !== (value || "")) onSave({ [column.key]: next });
        }}
      />
    );
  }

  return (
    <Input
      className={`h-8 text-xs ${column.key === "topicUid" ? "font-mono" : ""}`}
      defaultValue={value || ""}
      onBlur={(e) => {
        const next = e.target.value.trim();
        if (next !== (value || "")) onSave({ [column.key]: next });
      }}
      onClick={(e) => e.stopPropagation()}
    />
  );
}
