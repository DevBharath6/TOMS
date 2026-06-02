import { Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatRunbookDate } from "@/modules/runbooks/constants/runbookLabels";
import { useActiveProgramRunbook } from "@/modules/runbooks/hooks/useRunbooks";

export default function RunbookProgramContextCard({ program }) {
  const { data: active, isLoading } = useActiveProgramRunbook(program?._id);

  if (!program) return null;

  const lastUpdated =
    program.runbookLastUpdatedAt || active?.updatedAt || program.updatedAt;

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardContent className="grid gap-3 py-4 sm:grid-cols-3 sm:gap-6">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Program code
          </p>
          <p className="font-mono text-lg font-semibold">{program.programCode}</p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Current active version
          </p>
          {isLoading ? (
            <Loader2 className="mt-1 h-5 w-5 animate-spin text-muted-foreground" />
          ) : (
            <p className="text-lg font-semibold">{active?.version ?? "None approved"}</p>
          )}
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Last updated
          </p>
          <p className="text-lg font-semibold">{formatRunbookDate(lastUpdated)}</p>
        </div>
      </CardContent>
    </Card>
  );
}
