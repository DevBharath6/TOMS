import { useEffect } from "react";
import UnsavedChangesDialog from "@/components/common/UnsavedChangesDialog";
import FormActions from "@/components/forms/FormActions";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import {
  createTrainerSchema,
  updateTrainerSchema,
  trainerDefaultValues,
  trainerTypes,
  availabilityStatuses,
  trainerTypeLabels,
  availabilityStatusLabels,
  formatSkillsForInput,
} from "@/modules/trainers/validations/trainerSchema";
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

export default function TrainerForm({
  mode = "create",
  trainer = null,
  onSubmit,
  isLoading = false,
  error = null,
}) {
  const isEdit = mode === "edit";

  const form = useForm({
    resolver: zodResolver(isEdit ? updateTrainerSchema : createTrainerSchema),
    defaultValues: trainerDefaultValues,
  });

  const { isBlocked, confirmLeave, cancelLeave } = useUnsavedChangesGuard(
    form.formState.isDirty
  );

  useEffect(() => {
    if (isEdit && trainer) {
      form.reset({
        fullName: trainer.fullName || "",
        email: trainer.email || "",
        phone: trainer.phone || "",
        alternatePhone: trainer.alternatePhone || "",
        trainerType: trainer.trainerType || "full_time",
        skills: formatSkillsForInput(trainer.skills),
        experience: trainer.experience ?? "",
        availabilityStatus: trainer.availabilityStatus || "available",
        notes: trainer.notes || "",
      });
    } else if (!isEdit) {
      form.reset(trainerDefaultValues);
    }
  }, [isEdit, trainer, form]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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
                  <Input placeholder="Venkat Reddy" disabled={isLoading} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="trainer@example.com"
                    disabled={isLoading}
                    {...field}
                  />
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
                  <Input placeholder="9999999999" disabled={isLoading} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="alternatePhone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Alternate phone</FormLabel>
                <FormControl>
                  <Input placeholder="Optional" disabled={isLoading} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="trainerType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Trainer type</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value}
                  disabled={isLoading}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {trainerTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {trainerTypeLabels[type]}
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
            name="availabilityStatus"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Availability status</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value}
                  disabled={isLoading}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {availabilityStatuses.map((status) => (
                      <SelectItem key={status} value={status}>
                        {availabilityStatusLabels[status]}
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
            name="experience"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Experience (years)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min={0}
                    placeholder="5"
                    disabled={isLoading}
                    {...field}
                    value={field.value === undefined ? "" : field.value}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="skills"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Skills</FormLabel>
                <FormControl>
                  <Input
                    placeholder="React, Node.js, MongoDB"
                    disabled={isLoading}
                    {...field}
                  />
                </FormControl>
                <FormDescription>Separate skills with commas</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="notes"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Notes</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Internal notes about this trainer"
                    rows={4}
                    disabled={isLoading}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {!isEdit && (
          <p className="text-sm text-muted-foreground">
            A login account will be created with the default password{" "}
            <span className="font-mono text-xs">ChangeMe@123</span>. The trainer should
            change it after first login.
          </p>
        )}

        <FormActions>
          <Button type="submit" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isEdit ? "Save changes" : "Create trainer"}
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
