import { useEffect, useMemo } from "react";
import DraftRecoveryBanner from "@/components/common/DraftRecoveryBanner";
import UnsavedChangesDialog from "@/components/common/UnsavedChangesDialog";
import FormActions from "@/components/forms/FormActions";
import { useFormDraft } from "@/hooks/useFormDraft";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import {
  createProgramSchema,
  programDefaultValues,
  updateProgramSchema,
} from "@/modules/programs/validations/programSchema";
import {
  programModes,
  programStatuses,
  programStatusLabels,
  deliveryUnits,
  deliveryUnitLabels,
  sessionFrequencies,
  sessionFrequencyLabels,
  workingDayKeys,
  defaultWorkingDays,
  defaultCommunityLinks,
  getCommitmentFieldLabel,
  getCommitmentFieldHint,
  getDailyAllocationLabel,
} from "@/modules/programs/constants/programLabels";
import { useProgramFormOptions } from "@/modules/programs/hooks/usePrograms";
import ProgramCalculator from "@/modules/programs/components/ProgramCalculator";
import ProgramCommunityLinksFields from "@/modules/programs/components/ProgramCommunityLinksFields";
import SecondaryTrainerSelect from "@/components/forms/SecondaryTrainerSelect";
import ProgressCard from "@/modules/programs/components/ProgressCard";
import HealthBadge from "@/modules/programs/components/HealthBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const formatDateInput = (date) => {
  if (!date) return "";
  return new Date(date).toISOString().split("T")[0];
};

const dayLabels = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
  sunday: "Sunday",
};

export default function ProgramForm({
  mode = "create",
  program = null,
  onSubmit,
  isLoading = false,
  error = null,
}) {
  const isEdit = mode === "edit";
  const { data: formOptions, isLoading: optionsLoading } = useProgramFormOptions();
  const draftKey = isEdit && program?._id ? `program-edit-${program._id}` : "program-create";

  const form = useForm({
    resolver: zodResolver(isEdit ? updateProgramSchema : createProgramSchema),
    defaultValues: programDefaultValues,
  });

  const {
    hasDraft,
    draftSavedAt,
    persistDraft,
    clearDraft,
    acceptDraft,
    dismissDraft,
  } = useFormDraft(draftKey);

  const { isBlocked, confirmLeave, cancelLeave } = useUnsavedChangesGuard(
    form.formState.isDirty
  );

  useEffect(() => {
    const sub = form.watch((values) => {
      if (form.formState.isDirty) persistDraft(values);
    });
    return () => sub.unsubscribe();
  }, [form, persistDraft]);

  const watched = form.watch([
    "deliveryUnit",
    "commitmentValue",
    "dailyAllocation",
    "startDate",
    "sessionFrequency",
    "workingDays",
  ]);

  const [
    deliveryUnit,
    commitmentValue,
    dailyAllocation,
    startDate,
    sessionFrequency,
    workingDays,
  ] = watched;

  const planningInput = useMemo(
    () => ({
      deliveryUnit: deliveryUnit || "hours",
      commitmentValue: Number(commitmentValue) || 0,
      ...(deliveryUnit !== "months"
        ? { dailyAllocation: Number(dailyAllocation) || 0 }
        : {}),
      startDate,
      sessionFrequency: sessionFrequency || "daily",
      workingDays: workingDays || defaultWorkingDays,
      holidayDates: [],
      clientHolidayDates: [],
    }),
    [
      deliveryUnit,
      commitmentValue,
      dailyAllocation,
      startDate,
      sessionFrequency,
      workingDays,
    ]
  );

  useEffect(() => {
    if (isEdit && program) {
      form.reset({
        programName: program.programName || "",
        clientId: program.clientId?._id || program.clientId || "",
        skillset: program.skillset || "",
        mode: program.mode || "online",
        studentCount: program.studentCount || 1,
        startDate: formatDateInput(program.startDate),
        endDate: formatDateInput(program.endDate),
        deliveryUnit: program.deliveryUnit || "hours",
        commitmentValue: program.commitmentValue ?? program.committedHours ?? 40,
        dailyAllocation: program.dailyAllocation ?? 2,
        sessionFrequency: program.sessionFrequency || "daily",
        workingDays: { ...defaultWorkingDays, ...program.workingDays },
        primaryTrainerId: program.primaryTrainerId?._id || program.primaryTrainerId || "",
        secondaryTrainerIds: (program.secondaryTrainerIds || []).map(
          (t) => t._id || t
        ),
        status: program.status || "planned",
        remarks: program.remarks || "",
        communityLinks: {
          ...defaultCommunityLinks,
          ...program.communityLinks,
        },
      });
    } else if (!isEdit) {
      form.reset(programDefaultValues);
    }
  }, [isEdit, program, form]);

  const handlePlanCalculated = (plan) => {
    if (plan?.endDate) {
      form.setValue("endDate", formatDateInput(plan.endDate), { shouldValidate: true });
    }
  };

  const handleSubmit = (values) => {
    const payload = {
      programName: values.programName,
      clientId: values.clientId,
      skillset: values.skillset,
      mode: values.mode,
      studentCount: values.studentCount,
      startDate: values.startDate,
      endDate: values.endDate,
      deliveryUnit: values.deliveryUnit,
      commitmentValue: values.commitmentValue,
      ...(values.deliveryUnit !== "months"
        ? { dailyAllocation: values.dailyAllocation }
        : {}),
      sessionFrequency: values.sessionFrequency,
      workingDays: values.workingDays,
      remarks: values.remarks || "",
      communityLinks: {
        whatsapp: values.communityLinks?.whatsapp?.trim() || "",
        telegram: values.communityLinks?.telegram?.trim() || "",
        discord: values.communityLinks?.discord?.trim() || "",
        communityUrl: values.communityLinks?.communityUrl?.trim() || "",
      },
      ...(values.primaryTrainerId ? { primaryTrainerId: values.primaryTrainerId } : {}),
      secondaryTrainerIds: values.secondaryTrainerIds || [],
      ...(isEdit ? { status: values.status } : {}),
    };

    clearDraft();
    onSubmit(payload);
  };

  const clients = formOptions?.clients ?? [];
  const trainers = formOptions?.trainers ?? [];
  const showDailyAllocation = deliveryUnit !== "months";

  return (
    <Form {...form}>
      {hasDraft && (
        <DraftRecoveryBanner
          savedAt={draftSavedAt}
          onRestore={() => {
            const values = acceptDraft();
            if (values) form.reset(values);
          }}
          onDismiss={dismissDraft}
        />
      )}
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-8">
        {error && (
          <div className="rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error.message}
          </div>
        )}

        <Card className="border-border/60">
          <CardHeader>
            <CardTitle className="text-base">Program details</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <FormField
              control={form.control}
              name="programName"
              render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel>Program name</FormLabel>
                  <FormControl>
                    <Input placeholder="Gen AI Fundamentals" disabled={isLoading} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="clientId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Client</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    disabled={isLoading || optionsLoading}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select client" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {clients.map((client) => (
                        <SelectItem key={client._id} value={client._id}>
                          {client.clientName} ({client.clientCode})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="skillset"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Skillset</FormLabel>
                  <FormControl>
                    <Input placeholder="Artificial Intelligence" disabled={isLoading} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="mode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mode</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value} disabled={isLoading}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select mode" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {programModes.map((m) => (
                        <SelectItem key={m} value={m}>
                          {m.charAt(0).toUpperCase() + m.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="studentCount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Student count</FormLabel>
                  <FormControl>
                    <Input type="number" min={1} disabled={isLoading} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="primaryTrainerId"
              render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel>Primary trainer</FormLabel>
                  <Select
                    onValueChange={(v) => field.onChange(v === "none" ? "" : v)}
                    value={field.value || "none"}
                    disabled={isLoading || optionsLoading}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select trainer (optional)" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="none">No trainer assigned</SelectItem>
                      {trainers.map((trainer) => (
                        <SelectItem key={trainer._id} value={trainer._id}>
                          {trainer.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="secondaryTrainerIds"
              render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel>Secondary trainers</FormLabel>
                  <FormDescription>Optional co-trainers on this program</FormDescription>
                  <SecondaryTrainerSelect
                    trainers={trainers}
                    primaryTrainerId={form.watch("primaryTrainerId")}
                    value={field.value}
                    onChange={field.onChange}
                    disabled={isLoading || optionsLoading}
                  />
                  <FormMessage />
                </FormItem>
              )}
            />

            {isEdit && (
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value} disabled={isLoading}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {programStatuses.map((s) => (
                          <SelectItem key={s} value={s}>
                            {programStatusLabels[s]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
          </CardContent>
        </Card>

        {isEdit && program && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
            <ProgressCard
              title="Delivery progress"
              deliveryUnit={program.deliveryUnit || deliveryUnit}
              commitmentValue={program.commitmentValue}
              completedValue={program.completedValue}
              remainingValue={program.remainingValue}
              progressPercentage={program.progressPercentage}
              expectedProgress={program.expectedProgress}
              dailyAllocation={program.dailyAllocation}
              showExpected
            />
            </div>
            <Card className="border-border/60">
              <CardHeader>
                <CardTitle className="text-base">Program health</CardTitle>
              </CardHeader>
              <CardContent>
                <HealthBadge health={program.programHealth} className="text-sm" />
                <p className="mt-3 text-xs text-muted-foreground">
                  Updated automatically from schedule and completed delivery.
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        <Card className="border-border/60">
          <CardHeader>
            <CardTitle className="text-base">Program planning</CardTitle>
            <p className="text-sm text-muted-foreground">
              Define how this program is measured (hours, days, or months) and when delivery runs.
            </p>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <FormField
              control={form.control}
              name="deliveryUnit"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Delivery unit</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value} disabled={isLoading}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {deliveryUnits.map((unit) => (
                        <SelectItem key={unit} value={unit}>
                          {deliveryUnitLabels[unit]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="commitmentValue"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{getCommitmentFieldLabel(deliveryUnit)}</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={0}
                      step="any"
                      disabled={isLoading}
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>{getCommitmentFieldHint(deliveryUnit)}</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {showDailyAllocation && (
              <FormField
                control={form.control}
                name="dailyAllocation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{getDailyAllocationLabel(deliveryUnit)}</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        step="any"
                        disabled={isLoading}
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Used to estimate working days and completion date.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="sessionFrequency"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Session frequency</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value} disabled={isLoading}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {sessionFrequencies.map((freq) => (
                        <SelectItem key={freq} value={freq}>
                          {sessionFrequencyLabels[freq]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="startDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Start date</FormLabel>
                  <FormControl>
                    <Input type="date" disabled={isLoading} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="endDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>End date</FormLabel>
                  <FormControl>
                    <Input type="date" disabled={isLoading} {...field} />
                  </FormControl>
                  <FormDescription>
                    Filled from the schedule estimate below; you can override if needed.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader>
            <CardTitle className="text-base">Working days</CardTitle>
            <p className="text-sm text-muted-foreground">
              Select which weekdays count for scheduling. Default is Monday–Saturday; Sunday is
              excluded unless you enable it.
            </p>
          </CardHeader>
          <CardContent>
            <FormField
              control={form.control}
              name="workingDays"
              render={({ field }) => (
                <FormItem>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
                    {workingDayKeys.map((day) => (
                      <div key={day} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id={`working-day-${day}`}
                          className="h-4 w-4 rounded border border-input"
                          checked={Boolean(field.value?.[day])}
                          onChange={(e) =>
                            field.onChange({
                              ...field.value,
                              [day]: e.target.checked,
                            })
                          }
                          disabled={isLoading}
                        />
                        <Label htmlFor={`working-day-${day}`} className="text-sm font-normal">
                          {dayLabels[day]}
                        </Label>
                      </div>
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <ProgramCalculator planningInput={planningInput} onPlanCalculated={handlePlanCalculated} />

        <ProgramCommunityLinksFields control={form.control} isLoading={isLoading} />

        <FormField
          control={form.control}
          name="remarks"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Remarks (optional)</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Additional notes..."
                  className="resize-none"
                  disabled={isLoading}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormActions>
          <Button type="submit" disabled={isLoading || optionsLoading}>
            {(isLoading || optionsLoading) && <Loader2 className="h-4 w-4 animate-spin" />}
            {isEdit ? "Save changes" : "Create program"}
          </Button>
        </FormActions>
      </form>
      <UnsavedChangesDialog
        open={isBlocked}
        onStay={cancelLeave}
        onLeave={confirmLeave}
      />
    </Form>
  );
}
