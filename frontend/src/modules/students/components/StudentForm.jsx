import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import UnsavedChangesDialog from "@/components/common/UnsavedChangesDialog";
import FormActions from "@/components/forms/FormActions";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import {
  buildStudentPayload,
  createStudentDefaults,
  createStudentSchema,
  studentStatuses,
  studentStatusLabels,
  updateStudentSchema,
} from "@/modules/students/validations/studentSchema";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function StudentForm({
  mode = "create",
  student = null,
  clients = [],
  programs = [],
  onSubmit,
  isLoading = false,
  error = null,
}) {
  const isEdit = mode === "edit";

  const form = useForm({
    resolver: zodResolver(isEdit ? updateStudentSchema : createStudentSchema),
    defaultValues: createStudentDefaults,
  });

  const { isBlocked, confirmLeave, cancelLeave } = useUnsavedChangesGuard(
    form.formState.isDirty
  );

  const selectedClientId = form.watch("clientId");
  const filteredPrograms = programs.filter(
    (program) => !selectedClientId || program.clientId?._id === selectedClientId || program.clientId === selectedClientId
  );

  useEffect(() => {
    if (isEdit && student) {
      form.reset({
        fullName: student.fullName || "",
        clientId: student.clientId?._id || student.clientId || "",
        programId: student.programId?._id || student.programId || "",
        email: student.email || "",
        phone: student.phone || "",
        whatsappNumber: student.whatsappNumber || "",
        batch: student.batch || "",
        studentId: student.studentId || "",
        attendancePercentage: student.attendancePercentage ?? "",
        certificateStatus: student.certificateStatus || "",
        placementStatus: student.placementStatus || "",
        status: student.status || "active",
      });
    } else if (!isEdit) {
      form.reset(createStudentDefaults);
    }
  }, [isEdit, student, form]);

  useEffect(() => {
    if (isEdit) return;
    const programId = form.getValues("programId");
    if (!programId) return;
    const stillValid = filteredPrograms.some((p) => p._id === programId);
    if (!stillValid) form.setValue("programId", "");
  }, [selectedClientId, filteredPrograms, form, isEdit]);

  const handleSubmit = (values) => {
    onSubmit(buildStudentPayload(values));
  };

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
            name="fullName"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Full name</FormLabel>
                <FormControl>
                  <Input placeholder="Student full name" disabled={isLoading} {...field} />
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
                <Select value={field.value} onValueChange={field.onChange} disabled={isLoading}>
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
            name="programId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Program</FormLabel>
                <Select
                  value={field.value || "none"}
                  onValueChange={(value) => field.onChange(value === "none" ? "" : value)}
                  disabled={isLoading || !selectedClientId}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Optional program" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="none">No program</SelectItem>
                    {filteredPrograms.map((program) => (
                      <SelectItem key={program._id} value={program._id}>
                        {program.programName} ({program.programCode})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormDescription>Optional — assign after enrollment</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {!isEdit && (
            <FormField
              control={form.control}
              name="studentId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Student ID</FormLabel>
                  <FormControl>
                    <Input placeholder="Auto-generated if blank" disabled={isLoading} {...field} />
                  </FormControl>
                  <FormDescription>Leave blank to auto-generate STU-00001</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          {isEdit && (
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange} disabled={isLoading}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {studentStatuses.map((status) => (
                        <SelectItem key={status} value={status}>
                          {studentStatusLabels[status]}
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
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input type="email" placeholder="student@example.com" disabled={isLoading} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Phone</FormLabel>
                <FormControl>
                  <Input placeholder="+91 …" disabled={isLoading} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="whatsappNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>WhatsApp</FormLabel>
                <FormControl>
                  <Input placeholder="+91 …" disabled={isLoading} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="batch"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Batch</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. 2026-A" disabled={isLoading} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="attendancePercentage"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Attendance %</FormLabel>
                <FormControl>
                  <Input type="number" min={0} max={100} disabled={isLoading} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="certificateStatus"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Certificate status</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. Pending" disabled={isLoading} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="placementStatus"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Placement status</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. In progress" disabled={isLoading} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormActions
          isLoading={isLoading}
          submitLabel={isEdit ? "Save changes" : "Create student"}
        />
      </form>

      <UnsavedChangesDialog open={isBlocked} onStay={cancelLeave} onLeave={confirmLeave} />
    </Form>
  );
}
