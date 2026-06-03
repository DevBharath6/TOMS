import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertTriangle, ArrowLeft, Download, FileUp, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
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
import { ROUTES } from "@/constants/routes";
import {
  useImportStudents,
  useValidateStudentImport,
} from "@/modules/students/hooks/useStudents";
import { downloadStudentImportTemplate } from "@/modules/students/services/studentService";

const STEPS = [
  { id: 1, label: "Upload" },
  { id: 2, label: "Validate" },
  { id: 3, label: "Preview" },
  { id: 4, label: "Import" },
];

function ImportStepper({ currentStep }) {
  return (
    <nav aria-label="Import progress" className="mb-8">
      <ol className="flex flex-wrap items-center gap-2 sm:gap-0">
        {STEPS.map((step, index) => {
          const done = currentStep > step.id;
          const active = currentStep === step.id;
          return (
            <li key={step.id} className="flex items-center">
              <div
                className={cn(
                  "flex items-center gap-2 rounded-full px-3 py-1.5 text-sm transition-colors",
                  active && "bg-primary text-primary-foreground",
                  done && !active && "bg-muted text-foreground",
                  !done && !active && "text-muted-foreground"
                )}
              >
                <span
                  className={cn(
                    "flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium",
                    active && "bg-primary-foreground/20",
                    done && !active && "bg-background",
                    !done && !active && "border border-border bg-background"
                  )}
                >
                  {step.id}
                </span>
                <span className="hidden font-medium sm:inline">{step.label}</span>
              </div>
              {index < STEPS.length - 1 && (
                <div
                  className={cn(
                    "mx-1 hidden h-px w-6 sm:block md:w-12",
                    done ? "bg-primary" : "bg-border"
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default function StudentImportPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [file, setFile] = useState(null);
  const [validation, setValidation] = useState(null);
  const [rows, setRows] = useState([]);

  const validateMutation = useValidateStudentImport();
  const importMutation = useImportStudents();

  const runValidation = async () => {
    if (!file) return;
    setStep(2);
    try {
      const result = await validateMutation.mutateAsync(file);
      setValidation(result);
      setRows(result.rows || []);
      setStep(3);
    } catch {
      setStep(1);
    }
  };

  const handleImport = async () => {
    setStep(4);
    const result = await importMutation.mutateAsync(rows);
    navigate(ROUTES.STUDENTS, {
      replace: true,
      state: { importCount: result.imported },
    });
  };

  const errors = validation?.errors ?? [];
  const invalidCount = validation?.errorCount ?? errors.length;
  const validCount = validation?.validCount ?? rows.length;

  return (
    <PageContainer
      title="Import students"
      description="Upload Excel, validate rows, preview errors, then import"
      actions={
        <Button variant="outline" onClick={() => downloadStudentImportTemplate()}>
          <Download className="mr-2 h-4 w-4" />
          Download template
        </Button>
      }
    >
      <Button variant="ghost" className="-mt-2 mb-2" asChild>
        <Link to={ROUTES.STUDENTS}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to students
        </Link>
      </Button>

      <ImportStepper currentStep={step} />

      {step === 1 && (
        <div className="space-y-6 rounded-xl border bg-card p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Upload Excel file</h2>
          <p className="text-sm text-muted-foreground">
            Use the student import template (.xlsx). Client code is required; program code is
            optional but must belong to the client.
          </p>
          <div className="flex flex-col items-center justify-center gap-4 rounded-lg border border-dashed bg-muted/30 px-6 py-12">
            <FileUp className="h-10 w-10 text-muted-foreground" />
            <Input
              type="file"
              className="max-w-md"
              accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            {file && <p className="text-sm font-medium">{file.name}</p>}
          </div>
          {validateMutation.isError && (
            <p className="text-sm text-destructive">{validateMutation.error.message}</p>
          )}
          <div className="flex justify-end">
            <Button disabled={!file} onClick={runValidation}>
              Validate file
            </Button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col items-center justify-center gap-4 rounded-xl border bg-card py-24 shadow-sm">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-sm font-medium">Validating rows…</p>
          <p className="text-xs text-muted-foreground">Checking client codes, program codes, and required fields</p>
        </div>
      )}

      {step === 3 && validation && (
        <div className="space-y-6">
          <div className="rounded-xl border bg-card p-6 shadow-sm">
            <h2 className="text-lg font-semibold">Validation summary</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-lg bg-green-500/10 p-4">
                <p className="text-xs text-green-800 dark:text-green-300">Valid rows</p>
                <p className="text-2xl font-semibold text-green-800 dark:text-green-300">
                  {validCount}
                </p>
              </div>
              <div className="rounded-lg bg-destructive/10 p-4">
                <p className="text-xs text-destructive">Invalid rows</p>
                <p className="text-2xl font-semibold text-destructive">{invalidCount}</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-4">
                <p className="text-xs text-muted-foreground">Ready to import</p>
                <p className="text-2xl font-semibold">{rows.length}</p>
              </div>
            </div>
          </div>

          {errors.length > 0 && (
            <div className="flex gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
              <div className="min-w-0 flex-1">
                <p className="font-medium text-destructive">Fix these rows before importing</p>
                <ul className="mt-2 max-h-48 space-y-1 overflow-y-auto text-muted-foreground">
                  {errors.slice(0, 50).map((err) => (
                    <li key={err.rowNumber}>
                      Row {err.rowNumber}:{" "}
                      {(err.messages || [err.message]).filter(Boolean).join("; ")}
                    </li>
                  ))}
                </ul>
                {errors.length > 50 && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Showing first 50 of {errors.length} errors
                  </p>
                )}
              </div>
            </div>
          )}

          {rows.length > 0 && (
            <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Client code</TableHead>
                    <TableHead>Program code</TableHead>
                    <TableHead>Batch</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.slice(0, 100).map((row) => (
                    <TableRow key={row.rowNumber}>
                      <TableCell className="font-medium">{row.fullName}</TableCell>
                      <TableCell>{row.email || "—"}</TableCell>
                      <TableCell className="font-mono text-xs">{row.clientCode}</TableCell>
                      <TableCell className="font-mono text-xs">{row.programCode || "—"}</TableCell>
                      <TableCell>{row.batch || "—"}</TableCell>
                      <TableCell className="capitalize">{row.status || "active"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {rows.length > 100 && (
                <p className="p-3 text-xs text-muted-foreground">
                  Showing first 100 of {rows.length} valid rows
                </p>
              )}
            </div>
          )}

          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button
              disabled={rows.length === 0 || importMutation.isPending}
              onClick={() => setStep(4)}
            >
              Continue to import
            </Button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-6 rounded-xl border bg-card p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Confirm import</h2>
          <p className="text-sm text-muted-foreground">
            Import {rows.length} student record{rows.length === 1 ? "" : "s"} into TOMS.
          </p>
          <div className="flex justify-between border-t pt-6">
            <Button variant="outline" onClick={() => setStep(3)}>
              Back
            </Button>
            <Button
              disabled={rows.length === 0 || importMutation.isPending}
              onClick={handleImport}
            >
              {importMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Import {rows.length} student{rows.length === 1 ? "" : "s"}
            </Button>
          </div>
          {importMutation.isError && (
            <p className="text-sm text-destructive">{importMutation.error.message}</p>
          )}
        </div>
      )}
    </PageContainer>
  );
}
