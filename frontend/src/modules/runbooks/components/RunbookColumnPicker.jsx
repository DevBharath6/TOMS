import { Columns3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { RUNBOOK_ITEM_COLUMNS } from "@/modules/runbooks/constants/runbookItemColumns";

export default function RunbookColumnPicker({ visibleKeys, onToggle, onReset }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm">
          <Columns3 className="mr-2 h-4 w-4" />
          Columns
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-0" align="end">
        <div className="border-b px-3 py-2">
          <p className="text-sm font-medium">Customize columns</p>
          <p className="text-xs text-muted-foreground">Show or hide table columns</p>
        </div>
        <div className="max-h-[320px] overflow-y-auto p-2">
          {RUNBOOK_ITEM_COLUMNS.map((col) => (
            <label
              key={col.key}
              className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted/50"
            >
              <Checkbox
                checked={visibleKeys.includes(col.key)}
                onCheckedChange={(checked) => {
                  const isVisible = visibleKeys.includes(col.key);
                  if (checked !== isVisible) onToggle(col.key);
                }}
              />
              <span>{col.label}</span>
            </label>
          ))}
        </div>
        <div className="border-t p-2">
          <Button variant="ghost" size="sm" className="w-full" onClick={onReset}>
            Reset defaults
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
