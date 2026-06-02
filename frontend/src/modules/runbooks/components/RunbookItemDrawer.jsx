import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { RUNBOOK_ITEM_COLUMNS } from "@/modules/runbooks/constants/runbookItemColumns";
import {
  CURRICULUM_FIELD_KEYS,
  DELIVERY_FIELD_KEYS,
  isFieldEditable,
} from "@/modules/runbooks/constants/runbookFieldCategories";
import { toDateInputValue } from "@/modules/runbooks/utils/runbookHelpers";

function DrawerField({ column, item, curriculumEditable, deliveryEditable, onSave }) {
  const editable = isFieldEditable(column.key, { curriculumEditable, deliveryEditable });
  const value = item[column.key];

  if (!editable) {
    const display =
      column.type === "boolean"
        ? value
          ? "Yes"
          : "No"
        : value ?? "—";
    return (
      <div className="space-y-1">
        <Label className="text-xs text-muted-foreground">{column.label}</Label>
        <p className="text-sm">{display}</p>
      </div>
    );
  }

  if (column.type === "textarea") {
    return (
      <div className="space-y-1">
        <Label htmlFor={column.key}>{column.label}</Label>
        <Textarea
          id={column.key}
          rows={3}
          defaultValue={value || ""}
          onBlur={(e) => {
            const next = e.target.value.trim();
            if (next !== (value || "")) onSave({ [column.key]: next });
          }}
        />
      </div>
    );
  }

  if (column.type === "select") {
    return (
      <div className="space-y-1">
        <Label>{column.label}</Label>
        <Select
          value={value || (column.key === "status" ? "planned" : undefined)}
          onValueChange={(v) => onSave({ [column.key]: v })}
        >
          <SelectTrigger>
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
      </div>
    );
  }

  if (column.type === "boolean") {
    return (
      <div className="space-y-1">
        <Label>{column.label}</Label>
        <Select
          value={value ? "yes" : "no"}
          onValueChange={(v) => onSave({ sessionGenerated: v === "yes" })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="yes">Yes</SelectItem>
            <SelectItem value="no">No</SelectItem>
          </SelectContent>
        </Select>
      </div>
    );
  }

  if (column.type === "date") {
    return (
      <div className="space-y-1">
        <Label htmlFor={column.key}>{column.label}</Label>
        <Input
          id={column.key}
          type="date"
          defaultValue={toDateInputValue(value)}
          onBlur={(e) => {
            const next = e.target.value ? new Date(e.target.value).toISOString() : null;
            onSave({ [column.key]: next });
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <Label htmlFor={column.key}>{column.label}</Label>
      <Input
        id={column.key}
        type={column.type === "number" ? "number" : "text"}
        className={column.key === "topicUid" ? "font-mono" : ""}
        defaultValue={value ?? ""}
        step={column.type === "number" ? "0.5" : undefined}
        onBlur={(e) => {
          let next = e.target.value.trim();
          if (column.type === "number") {
            next = e.target.value === "" ? null : Number(e.target.value);
          }
          if (next !== value) onSave({ [column.key]: next });
        }}
      />
    </div>
  );
}

export default function RunbookItemDrawer({
  item,
  open,
  onOpenChange,
  curriculumEditable,
  deliveryEditable,
  onSave,
  onDelete,
}) {
  if (!item) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col overflow-hidden sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="font-mono text-base">{item.topicUid}</SheetTitle>
          <SheetDescription className="line-clamp-2">{item.topic}</SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-6 overflow-y-auto py-4 pr-2">
          <section>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Delivery tracking
            </h3>
            <div className="space-y-4">
              {RUNBOOK_ITEM_COLUMNS.filter((c) => DELIVERY_FIELD_KEYS.has(c.key)).map(
                (column) => (
                  <DrawerField
                    key={column.key}
                    column={column}
                    item={item}
                    curriculumEditable={curriculumEditable}
                    deliveryEditable={deliveryEditable}
                    onSave={onSave}
                  />
                )
              )}
            </div>
          </section>
          <section>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Curriculum
              {!curriculumEditable && (
                <span className="ml-2 font-normal normal-case text-amber-700 dark:text-amber-400">
                  (read-only)
                </span>
              )}
            </h3>
            <div className="space-y-4">
              {RUNBOOK_ITEM_COLUMNS.filter((c) => CURRICULUM_FIELD_KEYS.has(c.key)).map(
                (column) => (
                  <DrawerField
                    key={column.key}
                    column={column}
                    item={item}
                    curriculumEditable={curriculumEditable}
                    deliveryEditable={deliveryEditable}
                    onSave={onSave}
                  />
                )
              )}
            </div>
          </section>
          <section>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Scheduling
            </h3>
            <div className="space-y-4">
              {RUNBOOK_ITEM_COLUMNS.filter(
                (c) =>
                  !DELIVERY_FIELD_KEYS.has(c.key) && !CURRICULUM_FIELD_KEYS.has(c.key)
              ).map((column) => (
                <DrawerField
                  key={column.key}
                  column={column}
                  item={item}
                  curriculumEditable={curriculumEditable}
                  deliveryEditable={deliveryEditable}
                  onSave={onSave}
                />
              ))}
            </div>
          </section>
        </div>

        {curriculumEditable && (
          <div className="border-t pt-4">
            <Button variant="destructive" size="sm" onClick={() => onDelete(item._id)}>
              <Trash2 className="mr-2 h-4 w-4" />
              Delete row
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
