import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { ROLES } from "@/constants/roles";
import { useAuth } from "@/context/AuthContext";
import ErrorState from "@/components/common/ErrorState";
import LoadingState from "@/components/common/LoadingState";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import RejectRunbookDialog from "@/modules/runbooks/components/RejectRunbookDialog";
import RunbookActionBar from "@/modules/runbooks/components/RunbookActionBar";
import RunbookAnalyticsDashboard from "@/modules/runbooks/components/RunbookAnalyticsDashboard";
import RunbookItemsEditor from "@/modules/runbooks/components/RunbookItemsEditor";
import RunbookMetadataStrip from "@/modules/runbooks/components/RunbookMetadataStrip";
import {
  useApproveRunbook,
  useArchiveRunbook,
  useRejectRunbook,
  useRunbook,
  useRunbookItems,
  useSubmitRunbook,
} from "@/modules/runbooks/hooks/useRunbooks";
import { exportRunbookToExcel } from "@/modules/runbooks/utils/exportRunbookToExcel";
import {
  canApproveRunbooks,
  isRunbookCurriculumEditable,
  isRunbookDeliveryEditable,
} from "@/modules/runbooks/utils/runbookHelpers";

export default function RunbookDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [addRowTrigger, setAddRowTrigger] = useState(0);
  const [rejectOpen, setRejectOpen] = useState(false);

  const { data: runbook, isLoading, isError, error, refetch } = useRunbook(id);
  const { data: itemsData, isLoading: itemsLoading } = useRunbookItems(id, {
    page: 1,
    limit: 500,
  });
  const submitMutation = useSubmitRunbook();
  const approveMutation = useApproveRunbook();
  const rejectMutation = useRejectRunbook();
  const archiveMutation = useArchiveRunbook();

  const items = itemsData?.items ?? [];
  const isOps = canApproveRunbooks(user?.role);
  const canEditRole = isOps || user?.role === ROLES.TRAINER;
  const curriculumEditable =
    runbook && isRunbookCurriculumEditable(runbook.status) && canEditRole;
  const deliveryEditable =
    runbook && isRunbookDeliveryEditable(runbook.status) && canEditRole;
  const canSubmit =
    curriculumEditable && runbook.status === "draft";

  const importHref = runbook?.programId?._id
    ? `${ROUTES.RUNBOOK_IMPORT}?programId=${runbook.programId._id}`
    : ROUTES.RUNBOOK_IMPORT;

  const isBusy =
    submitMutation.isPending ||
    approveMutation.isPending ||
    rejectMutation.isPending ||
    archiveMutation.isPending;

  const handleReject = (remarks) => {
    rejectMutation.mutate(
      { id, remarks },
      { onSuccess: () => setRejectOpen(false) }
    );
  };

  const handleExport = () => {
    const code = runbook?.programCode || "runbook";
    exportRunbookToExcel(items, `${code}-${runbook?.version || "export"}.xlsx`);
  };

  if (isLoading) {
    return <LoadingState message="Loading runbook…" />;
  }

  if (isError) {
    return <ErrorState message={error?.message} onRetry={refetch} />;
  }

  if (!runbook) {
    return <ErrorState title="Runbook not found" />;
  }

  return (
    <div className="w-full max-w-none px-1">
      <Button variant="ghost" className="mb-2" asChild>
        <Link to={ROUTES.RUNBOOKS}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to runbooks
        </Link>
      </Button>

      <RunbookActionBar
        runbook={runbook}
        isOps={isOps}
        canEdit={curriculumEditable}
        canEditDelivery={deliveryEditable}
        canSubmit={canSubmit}
        onExport={handleExport}
        onAddRow={() => curriculumEditable && setAddRowTrigger((n) => n + 1)}
        onSubmit={() => submitMutation.mutate(id)}
        onApprove={() => approveMutation.mutate(id)}
        onReject={() => setRejectOpen(true)}
        onArchive={() => archiveMutation.mutate(id)}
        isBusy={isBusy}
        importHref={importHref}
      />

      <RunbookMetadataStrip runbook={runbook} />

      <section className="mb-8">
        <h2 className="mb-1 text-lg font-semibold">Runbook analytics</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          Topics, completion, coverage, and hours for this version
        </p>
        <RunbookAnalyticsDashboard analytics={runbook.analytics} items={items} />
      </section>

      <RejectRunbookDialog
        open={rejectOpen}
        onOpenChange={setRejectOpen}
        onConfirm={handleReject}
        isLoading={rejectMutation.isPending}
      />

      <Card className="border-border/60 shadow-sm">
        <CardHeader className="border-b bg-muted/20 pb-4">
          <CardTitle className="text-base">Curriculum & delivery</CardTitle>
          <p className="text-sm text-muted-foreground">
            {deliveryEditable
              ? "Approved runbook: curriculum is locked; delivery fields stay editable. Completing a linked session updates status, actual date, and session generated automatically."
              : curriculumEditable
                ? "Draft mode: edit all fields, reorder rows, and add topics."
                : "View-only for this runbook version."}
          </p>
        </CardHeader>
        <CardContent className="p-4 pt-6">
          {itemsLoading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <RunbookItemsEditor
              runbookId={id}
              runbookStatus={runbook.status}
              items={items}
              curriculumEditable={curriculumEditable}
              deliveryEditable={deliveryEditable}
              addRowTrigger={addRowTrigger}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
