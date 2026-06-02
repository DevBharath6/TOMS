import { Link } from "react-router-dom";
import { FileSpreadsheet, Loader2, Plus, Send, Upload } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { Button } from "@/components/ui/button";
import RunbookStatusBadge from "@/modules/runbooks/components/RunbookStatusBadge";
import { trainingLevelLabels } from "@/modules/runbooks/constants/runbookLabels";

export default function RunbookActionBar({
  runbook,
  isOps,
  canEdit,
  canEditDelivery,
  canSubmit,
  onExport,
  onAddRow,
  onSubmit,
  onApprove,
  onReject,
  onArchive,
  isBusy,
  importHref,
}) {
  return (
    <div className="sticky top-0 z-20 -mx-1 mb-6 border-b bg-background/95 px-1 py-3 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight">
              Runbook {runbook.version}
            </h1>
            <RunbookStatusBadge status={runbook.status} />
          </div>
          <p className="truncate text-sm text-muted-foreground">
            {runbook.programId?.programName} · {runbook.programCode} ·{" "}
            {trainingLevelLabels[runbook.trainingLevel]}
            {runbook.track && ` · ${runbook.track}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isOps && (
            <Button variant="outline" size="sm" asChild>
              <Link to={importHref || ROUTES.RUNBOOK_IMPORT}>
                <Upload className="mr-2 h-4 w-4" />
                Import Excel
              </Link>
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={onExport} disabled={isBusy}>
            <FileSpreadsheet className="mr-2 h-4 w-4" />
            Export Excel
          </Button>
          {canEdit && (
            <Button variant="outline" size="sm" onClick={onAddRow}>
              <Plus className="mr-2 h-4 w-4" />
              Add row
            </Button>
          )}
          {canEditDelivery && !canEdit && (
            <span className="hidden text-xs text-muted-foreground sm:inline">
              Delivery tracking enabled
            </span>
          )}
          {canSubmit && (
            <Button size="sm" onClick={onSubmit} disabled={isBusy}>
              {isBusy ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Send className="mr-2 h-4 w-4" />
              )}
              Submit for review
            </Button>
          )}
          {isOps && runbook.status === "in_review" && (
            <>
              <Button size="sm" onClick={onApprove} disabled={isBusy}>
                Approve
              </Button>
              <Button size="sm" variant="outline" onClick={onReject}>
                Reject
              </Button>
            </>
          )}
          {isOps && ["approved", "outdated"].includes(runbook.status) && (
            <Button size="sm" variant="outline" onClick={onArchive}>
              Archive
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
