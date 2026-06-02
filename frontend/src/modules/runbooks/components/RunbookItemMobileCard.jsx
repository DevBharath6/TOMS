import { ChevronRight, GripVertical } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export default function RunbookItemMobileCard({ item, editable, dragHandle, onOpen }) {
  return (
    <Card
      className="cursor-pointer border-border/60 transition-colors hover:bg-muted/30"
      onClick={onOpen}
    >
      <CardContent className="flex items-start gap-3 p-4">
        {editable && dragHandle ? (
          <div className="mt-1 touch-none text-muted-foreground" {...dragHandle}>
            <GripVertical className="h-4 w-4" />
          </div>
        ) : (
          <span className="mt-1 text-xs text-muted-foreground">{item.rowNumber}</span>
        )}
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-start justify-between gap-2">
            <p className="font-mono text-xs text-muted-foreground">{item.topicUid}</p>
            <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
          </div>
          <p className="font-medium leading-snug">{item.topic}</p>
          <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
            {item.track && <span>{item.track}</span>}
            {item.module && <span>· {item.module}</span>}
            <span>· {item.estimatedDurationHours}h</span>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <Badge variant="outline" className="text-xs capitalize">
              {item.status?.replace(/_/g, " ")}
            </Badge>
            {item.priority && (
              <Badge variant="secondary" className="text-xs capitalize">
                {item.priority}
              </Badge>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
