import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import {
  createProgramSchema,
  programDefaultValues,
  programStatuses,
  programModes,
  updateProgramSchema,
} from "@/modules/programs/validations/programSchema";
import { useProgramFormOptions } from "@/modules/programs/hooks/usePrograms";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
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

const formatDateInput = (date) => {
  if (!date) return "";
  return new Date(date).toISOString().split("T")[0];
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

  const form = useForm({
    resolver: zodResolver(isEdit ? updateProgramSchema : createProgramSchema),
    defaultValues: programDefaultValues,
  });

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
        committedHours: program.committedHours || 40,
        primaryTrainerId: program.primaryTrainerId?._id || program.primaryTrainerId || "",
        status: program.status || "upcoming",
        remarks: program.remarks || "",
      });
    } else if (!isEdit) {
      form.reset(programDefaultValues);
    }
  }, [isEdit, program, form]);

  const handleSubmit = (values) => {
    const payload = {
      programName: values.programName,
      clientId: values.clientId,
      skillset: values.skillset,
      mode: values.mode,
      studentCount: values.studentCount,
      startDate: values.startDate,
      endDate: values.endDate,
      committedHours: values.committedHours,
      remarks: values.remarks || "",
      ...(values.primaryTrainerId ? { primaryTrainerId: values.primaryTrainerId } : {}),
      ...(isEdit ? { status: values.status } : {}),
    };

    onSubmit(payload);
  };

  const clients = formOptions?.clients ?? [];
  const trainers = formOptions?.trainers ?? [];

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        {error && (
          <div className="rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error.message}
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2">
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
            name="committedHours"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Committed hours</FormLabel>
                <FormControl>
                  <Input type="number" min={1} disabled={isLoading} {...field} />
                </FormControl>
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
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="primaryTrainerId"
            render={({ field }) => (
              <FormItem>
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
                          {s.charAt(0).toUpperCase() + s.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
        </div>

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

        <div className="flex justify-end gap-2">
          <Button type="submit" disabled={isLoading || optionsLoading}>
            {(isLoading || optionsLoading) && <Loader2 className="h-4 w-4 animate-spin" />}
            {isEdit ? "Save changes" : "Create program"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
