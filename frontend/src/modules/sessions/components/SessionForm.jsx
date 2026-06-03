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
  createSessionSchema,
  sessionDefaultValues,
  updateSessionSchema,
} from "@/modules/sessions/validations/sessionSchema";
import {
  deliveryModes,
  deliveryModeLabels,
  SYSTEM_TIMEZONE_LABEL,
  normalizeTime,
} from "@/modules/sessions/constants/sessionLabels";
import { useProgramFormOptions, usePrograms } from "@/modules/programs/hooks/usePrograms";
import { useTrainers } from "@/modules/trainers/hooks/useTrainers";
import { useRooms } from "@/modules/rooms/hooks/useRooms";
import { useCheckSessionAvailability } from "@/modules/sessions/hooks/useSessions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import SecondaryTrainerSelect from "@/components/forms/SecondaryTrainerSelect";

const formatDateInput = (date) => {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
};

export default function SessionForm({
  mode = "create",
  session = null,
  defaultProgramId = "",
  onSubmit,
  isLoading = false,
  error = null,
}) {
  const isEdit = mode === "edit";
  const { data: programOptions } = useProgramFormOptions();
  const { data: programsData } = usePrograms({ page: 1, limit: 200 });
  const { data: trainersData } = useTrainers({ page: 1, limit: 200 });
  const { data: roomsData } = useRooms({ page: 1, limit: 200 });
  const checkAvailability = useCheckSessionAvailability();

  const draftKey =
    isEdit && session?._id ? `session-edit-${session._id}` : `session-create-${defaultProgramId || "new"}`;

  const form = useForm({
    resolver: zodResolver(isEdit ? updateSessionSchema : createSessionSchema),
    defaultValues: sessionDefaultValues,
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
    "programId",
    "trainerId",
    "roomId",
    "deliveryMode",
    "sessionDate",
    "startTime",
    "endTime",
  ]);

  const [programId, trainerId, roomId, deliveryMode, sessionDate, startTime, endTime] =
    watched;

  const requiresRoom = deliveryMode === "offline" || deliveryMode === "hybrid";

  const availabilityInput = useMemo(
    () => ({
      programId,
      trainerId,
      secondaryTrainerIds: form.getValues("secondaryTrainerIds") || [],
      roomId: roomId || undefined,
      deliveryMode,
      sessionDate,
      startTime: normalizeTime(startTime),
      endTime: normalizeTime(endTime),
      excludeSessionId: session?._id,
    }),
    [programId, trainerId, roomId, deliveryMode, sessionDate, startTime, endTime, session]
  );

  const canCheckAvailability =
    Boolean(programId) &&
    Boolean(trainerId) &&
    Boolean(sessionDate) &&
    Boolean(availabilityInput.startTime) &&
    Boolean(availabilityInput.endTime) &&
    (!requiresRoom || Boolean(roomId));

  useEffect(() => {
    if (!canCheckAvailability) return;

    const timer = setTimeout(() => {
      checkAvailability.mutate(availabilityInput);
    }, 400);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canCheckAvailability, JSON.stringify(availabilityInput)]);

  useEffect(() => {
    if (isEdit && session) {
      form.reset({
        programId: session.programId?._id || session.programId || "",
        trainerId: session.trainerId?._id || session.trainerId || "",
        secondaryTrainerIds: (session.secondaryTrainerIds || []).map((t) => t._id || t),
        roomId: session.roomId?._id || session.roomId || "",
        sessionDate: formatDateInput(session.sessionDate),
        startTime: normalizeTime(session.startTime),
        endTime: normalizeTime(session.endTime),
        deliveryMode: session.deliveryMode,
        topicCovered: session.topicCovered || "",
        meetingLink: session.meetingLink || "",
        notes: session.notes || "",
      });
    } else {
      form.reset({ ...sessionDefaultValues, programId: defaultProgramId || "" });
    }
  }, [isEdit, session, defaultProgramId, form]);

  const programList = programsData?.programs ?? [];
  const trainers = trainersData?.trainers ?? programOptions?.trainers ?? [];
  const rooms = roomsData?.rooms ?? [];

  const handleSubmit = (values) => {
    const payload = {
      programId: values.programId,
      trainerId: values.trainerId,
      secondaryTrainerIds: values.secondaryTrainerIds || [],
      deliveryMode: values.deliveryMode,
      sessionDate: values.sessionDate,
      startTime: normalizeTime(values.startTime),
      endTime: normalizeTime(values.endTime),
      topicCovered: values.topicCovered || "",
      meetingLink: values.meetingLink || "",
      notes: values.notes || "",
      ...(values.roomId ? { roomId: values.roomId } : {}),
    };
    clearDraft();
    onSubmit(payload);
  };

  const availability = checkAvailability.data;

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
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        {error && (
          <div className="rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error.message}
          </div>
        )}

        <p className="text-xs text-muted-foreground">All times are in {SYSTEM_TIMEZONE_LABEL}.</p>

        <div className="grid gap-4 md:grid-cols-2">
          <FormField
            control={form.control}
            name="programId"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Program</FormLabel>
                <Select onValueChange={field.onChange} value={field.value} disabled={isLoading}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select program" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {programList.map((p) => (
                      <SelectItem key={p._id} value={p._id}>
                        {p.programName} ({p.programCode})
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
            name="trainerId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Primary trainer</FormLabel>
                <Select onValueChange={field.onChange} value={field.value} disabled={isLoading}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select trainer" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {trainers.map((t) => (
                      <SelectItem key={t._id} value={t._id}>
                        {t.label || t.fullName || t.employeeId}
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
                <FormDescription>Optional additional trainers on this session</FormDescription>
                <SecondaryTrainerSelect
                  trainers={trainers}
                  primaryTrainerId={trainerId}
                  value={field.value}
                  onChange={field.onChange}
                  disabled={isLoading}
                />
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="deliveryMode"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Delivery mode</FormLabel>
                <Select onValueChange={field.onChange} value={field.value} disabled={isLoading}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {deliveryModes.map((m) => (
                      <SelectItem key={m} value={m}>
                        {deliveryModeLabels[m]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {requiresRoom && (
            <FormField
              control={form.control}
              name="roomId"
              render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel>Room</FormLabel>
                  <Select
                    onValueChange={(v) => field.onChange(v === "none" ? "" : v)}
                    value={field.value || "none"}
                    disabled={isLoading}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select room" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="none">Select room</SelectItem>
                      {rooms.map((r) => (
                        <SelectItem key={r._id} value={r._id}>
                          {r.roomName} ({r.roomCode})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          <FormField
            control={form.control}
            name="sessionDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Session date</FormLabel>
                <FormControl>
                  <Input type="date" disabled={isLoading} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="startTime"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Start time</FormLabel>
                <FormControl>
                  <Input type="time" disabled={isLoading} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="endTime"
            render={({ field }) => (
              <FormItem>
                <FormLabel>End time</FormLabel>
                <FormControl>
                  <Input type="time" disabled={isLoading} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="topicCovered"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Topic</FormLabel>
                <FormControl>
                  <Input placeholder="Module topic" disabled={isLoading} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {(deliveryMode === "online" || deliveryMode === "hybrid") && (
            <FormField
              control={form.control}
              name="meetingLink"
              render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel>Meeting link</FormLabel>
                  <FormControl>
                    <Input placeholder="https://..." disabled={isLoading} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          <FormField
            control={form.control}
            name="notes"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Notes</FormLabel>
                <FormControl>
                  <Textarea className="resize-none" disabled={isLoading} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {availability && (
          <div
            className={`rounded-md border px-3 py-2 text-sm ${
              availability.allowed
                ? "border-green-500/40 bg-green-500/10 text-green-800 dark:text-green-300"
                : "border-destructive/50 bg-destructive/10 text-destructive"
            }`}
          >
            {availability.allowed
              ? [
                  "Trainer and room are available for this slot.",
                  availability.warnings?.length
                    ? ` Note: ${availability.warnings.join(" ")}`
                    : "",
                ].join("")
              : availability.errors?.join(" ") || "Scheduling conflict or validation issue."}
          </div>
        )}

        <FormActions>
          <Button type="submit" disabled={isLoading || (availability && !availability.allowed)}>
            {(isLoading || checkAvailability.isPending) && (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}
            {isEdit ? "Save session" : "Schedule session"}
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
