import { useEffect, useState } from "react";
import DraftRecoveryBanner from "@/components/common/DraftRecoveryBanner";
import UnsavedChangesDialog from "@/components/common/UnsavedChangesDialog";
import { useFormDraft } from "@/hooks/useFormDraft";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AlertTriangle, ArrowLeft, Download, FileUp, Loader2 } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import PageContainer from "@/components/common/PageContainer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import RunbookImportMetadataForm from "@/modules/runbooks/components/RunbookImportMetadataForm";
import RunbookImportStepper from "@/modules/runbooks/components/RunbookImportStepper";
import RunbookProgramContextCard from "@/modules/runbooks/components/RunbookProgramContextCard";
import {
  useImportRunbook,
  useProgramRunbooks,
  useValidateRunbookImport,
} from "@/modules/runbooks/hooks/useRunbooks";
import {
  downloadImportErrorReport,
  downloadRunbookTemplate,
} from "@/modules/runbooks/services/runbookService";
import { usePrograms } from "@/modules/programs/hooks/usePrograms";
import { useTrainers } from "@/modules/trainers/hooks/useTrainers";
import {
  computeExpectedHoursFromRows,
  getNextVersionLabel,
} from "@/modules/runbooks/utils/runbookHelpers";

export default function RunbookImportPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const defaultProgramId = searchParams.get("programId") || "";

  const [step, setStep] = useState(1);
  const [programId, setProgramId] = useState(defaultProgramId);
  const [assignedTrainerId, setAssignedTrainerId] = useState("");
  const [track, setTrack] = useState("");
  const [trainingLevel, setTrainingLevel] = useState("beginner");
  const [description, setDescription] = useState("");
  const [reviewDate, setReviewDate] = useState("");
  const [file, setFile] = useState(null);
  const [validation, setValidation] = useState(null);
  const [rows, setRows] = useState([]);

  const {
    hasDraft,
    draftSavedAt,
    persistDraft,
    clearDraft,
    acceptDraft,
    dismissDraft,
  } = useFormDraft("runbook-import-metadata");

  useEffect(() => {
    persistDraft({
      programId,
      assignedTrainerId,
      track,
      trainingLevel,
      description,
      reviewDate,
      step,
    });
  }, [
    programId,
    assignedTrainerId,
    track,
    trainingLevel,
    description,
    reviewDate,
    step,
    persistDraft,
  ]);

  const hasImportProgress = Boolean(
    programId ||
      assignedTrainerId ||
      track.trim() ||
      description.trim() ||
      reviewDate ||
      file ||
      rows.length > 0 ||
      step > 1
  );

  const { isBlocked, confirmLeave, cancelLeave } = useUnsavedChangesGuard(hasImportProgress);

  const validateMutation = useValidateRunbookImport();
  const importMutation = useImportRunbook();
  const { data: programsData } = usePrograms({ page: 1, limit: 200 });
  const { data: trainersData } = useTrainers({ page: 1, limit: 200 });
  const { data: programRunbooks = [] } = useProgramRunbooks(programId);

  const selectedProgram = (programsData?.programs ?? []).find((p) => p._id === programId);
  const nextVersion = getNextVersionLabel(programRunbooks);
  const expectedHours =
    rows.length > 0 ? computeExpectedHoursFromRows(rows) : validation?.validRows
      ? computeExpectedHoursFromRows(validation.validRows)
      : null;

  const restoreRunbookDraft = () => {
    const values = acceptDraft();
    if (!values) return;
    if (values.programId) setProgramId(values.programId);
    if (values.assignedTrainerId) setAssignedTrainerId(values.assignedTrainerId);
    if (values.track) setTrack(values.track);
    if (values.trainingLevel) setTrainingLevel(values.trainingLevel);
    if (values.description) setDescription(values.description);
    if (values.reviewDate) setReviewDate(values.reviewDate);
    if (values.step) setStep(values.step);
  };

  useEffect(() => {
    if (!programId || assignedTrainerId) return;
    const program = (programsData?.programs ?? []).find((p) => p._id === programId);
    const tid = program?.primaryTrainerId?._id ?? program?.primaryTrainerId;
    if (tid) setAssignedTrainerId(String(tid));
  }, [programId, programsData, assignedTrainerId]);

  const runValidation = async () => {
    if (!file) return;
    setStep(3);
    try {
      const result = await validateMutation.mutateAsync(file);
      setValidation(result);
      setRows(result.validRows || []);
      setStep(4);
    } catch {
      setStep(2);
    }
  };

  const handleImport = async () => {
    const runbook = await importMutation.mutateAsync({
      programId,
      assignedTrainerId,
      track: track.trim() || undefined,
      trainingLevel,
      description,
      reviewDate: reviewDate || undefined,
      sourceFileName: file?.name,
      rows,
    });
    clearDraft();
    navigate(ROUTES.RUNBOOK_DETAIL.replace(":id", runbook._id));
  };

  const canContinueMetadata = Boolean(programId && assignedTrainerId);

  return (
    <div className="w-full max-w-none">
      <PageContainer
        title="Import runbook"
        description="Create a new version from Excel — metadata, validate, preview, then import"
        actions={
          <Button variant="outline" onClick={() => downloadRunbookTemplate()}>
            <Download className="mr-2 h-4 w-4" />
            Download template
          </Button>
        }
      >
        <Button variant="ghost" className="-mt-2 mb-2" asChild>
          <Link to={ROUTES.RUNBOOKS}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to runbooks
          </Link>
        </Button>

        {hasDraft && (
          <DraftRecoveryBanner
            savedAt={draftSavedAt}
            onRestore={restoreRunbookDraft}
            onDismiss={dismissDraft}
          />
        )}

        <RunbookImportStepper currentStep={step} />

        {selectedProgram && <RunbookProgramContextCard program={selectedProgram} />}

        {step === 1 && (
          <div className="space-y-6">
            <RunbookImportMetadataForm
              programs={programsData?.programs ?? []}
              trainers={trainersData?.trainers ?? []}
              programId={programId}
              onProgramIdChange={setProgramId}
              assignedTrainerId={assignedTrainerId}
              onAssignedTrainerIdChange={setAssignedTrainerId}
              track={track}
              onTrackChange={setTrack}
              trainingLevel={trainingLevel}
              onTrainingLevelChange={setTrainingLevel}
              description={description}
              onDescriptionChange={setDescription}
              reviewDate={reviewDate}
              onReviewDateChange={setReviewDate}
              nextVersionLabel={nextVersion}
              expectedHoursPreview={expectedHours != null ? String(expectedHours) : "—"}
            />
            <div className="flex justify-end">
              <Button disabled={!canContinueMetadata} onClick={() => setStep(2)}>
                Continue to upload
              </Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 rounded-xl border bg-card p-6 shadow-sm">
            <h2 className="text-lg font-semibold">Upload Excel file</h2>
            <p className="text-sm text-muted-foreground">
              Use the official runbook template (.xlsx). All required columns including Topic UID
              must be present.
            </p>
            <div className="flex flex-col items-center justify-center gap-4 rounded-lg border border-dashed bg-muted/30 px-6 py-12">
              <FileUp className="h-10 w-10 text-muted-foreground" />
              <Input
                type="file"
                className="max-w-md"
                accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
              {file && (
                <p className="text-sm font-medium">{file.name}</p>
              )}
            </div>
            {validateMutation.isError && (
              <p className="text-sm text-destructive">{validateMutation.error.message}</p>
            )}
            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button disabled={!file} onClick={runValidation}>
                Validate file
              </Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col items-center justify-center gap-4 rounded-xl border bg-card py-24 shadow-sm">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-sm font-medium">Validating rows…</p>
            <p className="text-xs text-muted-foreground">Checking Topic UIDs, durations, and dependencies</p>
          </div>
        )}

        {step === 4 && validation && (
          <div className="space-y-6">
            <div className="rounded-xl border bg-card p-6 shadow-sm">
              <h2 className="text-lg font-semibold">Validation summary</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div className="rounded-lg bg-muted/50 p-4">
                  <p className="text-xs text-muted-foreground">Total rows</p>
                  <p className="text-2xl font-semibold">{validation.totalRows}</p>
                </div>
                <div className="rounded-lg bg-green-500/10 p-4">
                  <p className="text-xs text-green-800 dark:text-green-300">Valid</p>
                  <p className="text-2xl font-semibold text-green-800 dark:text-green-300">
                    {validation.validCount}
                  </p>
                </div>
                <div className="rounded-lg bg-destructive/10 p-4">
                  <p className="text-xs text-destructive">Invalid</p>
                  <p className="text-2xl font-semibold text-destructive">
                    {validation.invalidCount}
                  </p>
                </div>
                <div className="rounded-lg bg-amber-500/10 p-4">
                  <p className="text-xs text-amber-800 dark:text-amber-300">Warnings</p>
                  <p className="text-2xl font-semibold text-amber-800 dark:text-amber-300">
                    {validation.warningCount ?? 0}
                  </p>
                </div>
                <div className="rounded-lg bg-primary/10 p-4">
                  <p className="text-xs text-muted-foreground">Expected hours</p>
                  <p className="text-2xl font-semibold tabular-nums">
                    {computeExpectedHoursFromRows(rows)}
                  </p>
                </div>
              </div>
              {validation.errorReportToken && (
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={() => downloadImportErrorReport(validation.errorReportToken)}
                >
                  Download error report
                </Button>
              )}
            </div>

            {(validation.warnings ?? []).length > 0 && (
              <div className="flex gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm dark:border-amber-900 dark:bg-amber-950/40">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                <div>
                  <p className="font-medium">Depends On warnings — import will still proceed</p>
                  <ul className="mt-2 list-inside list-disc text-muted-foreground">
                    {validation.warnings.slice(0, 8).map((w) => (
                      <li key={w.rowNumber}>
                        Row {w.rowNumber}: {w.messages.join("; ")}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Topic UID</TableHead>
                    <TableHead>Day</TableHead>
                    <TableHead>Track</TableHead>
                    <TableHead>Module</TableHead>
                    <TableHead>Topic</TableHead>
                    <TableHead>Hours</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.slice(0, 100).map((row) => (
                    <TableRow key={row.rowNumber}>
                      <TableCell className="font-mono text-xs">{row.topicUid}</TableCell>
                      <TableCell>{row.day ?? "—"}</TableCell>
                      <TableCell>{row.track || track || "—"}</TableCell>
                      <TableCell className="max-w-[120px] truncate">{row.module || "—"}</TableCell>
                      <TableCell className="max-w-[200px] truncate">{row.topic}</TableCell>
                      <TableCell>{row.estimatedDurationHours}</TableCell>
                      <TableCell className="capitalize">{row.priority || "—"}</TableCell>
                      <TableCell>{row.status}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {rows.length > 100 && (
                <p className="p-3 text-xs text-muted-foreground">
                  Showing first 100 of {rows.length} rows
                </p>
              )}
            </div>

            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep(2)}>
                Back
              </Button>
              <Button disabled={rows.length === 0} onClick={() => setStep(5)}>
                Continue to import
              </Button>
            </div>
          </div>
        )}

        {step === 5 && validation && (
          <div className="space-y-6 rounded-xl border bg-card p-6 shadow-sm">
            <h2 className="text-lg font-semibold">Confirm import</h2>
            <dl className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <dt className="text-muted-foreground">Program</dt>
                <dd className="font-medium">{selectedProgram?.programName}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Version</dt>
                <dd className="font-mono font-medium">{nextVersion}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Rows to import</dt>
                <dd className="font-medium">{rows.length}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Expected hours</dt>
                <dd className="font-medium tabular-nums">{computeExpectedHoursFromRows(rows)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Track</dt>
                <dd className="font-medium">{track || "—"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Training level</dt>
                <dd className="font-medium capitalize">{trainingLevel}</dd>
              </div>
            </dl>
            <div className="flex justify-between border-t pt-6">
              <Button variant="outline" onClick={() => setStep(4)}>
                Back
              </Button>
              <Button
                disabled={rows.length === 0 || importMutation.isPending}
                onClick={handleImport}
              >
                {importMutation.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Import {rows.length} rows as {nextVersion}
              </Button>
            </div>
          </div>
        )}
      </PageContainer>

      <UnsavedChangesDialog
        open={isBlocked}
        onStay={cancelLeave}
        onLeave={confirmLeave}
      />
    </div>
  );
}
