import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import UnsavedChangesDialog from "@/components/common/UnsavedChangesDialog";
import FormActions from "@/components/forms/FormActions";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import {
  advertisementStatuses,
  advertisementTypes,
  advertisementStatusLabels,
  advertisementTypeLabels,
  defaultDisplayAreaByType,
  displayAreas,
  displayAreaLabels,
} from "@/modules/advertisements/constants/advertisementLabels";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const optionalUrl = z
  .string()
  .trim()
  .optional()
  .or(z.literal(""))
  .refine((val) => !val || /^https?:\/\/.+/i.test(val), {
    message: "Must be a valid http or https URL",
  });

const baseSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  subtitle: z.string().trim().max(300).optional().or(z.literal("")),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  ctaLabel: z.string().trim().max(80).optional().or(z.literal("")),
  ctaUrl: optionalUrl,
  displayOrder: z.coerce.number().min(0).optional().or(z.literal("")),
  startDate: z.string().optional().or(z.literal("")),
  endDate: z.string().optional().or(z.literal("")),
  advertisementType: z.enum(advertisementTypes, {
    required_error: "Type is required",
  }),
  displayArea: z.enum(displayAreas).optional().or(z.literal("")),
  status: z.enum(advertisementStatuses).optional(),
});

export const createAdvertisementSchema = baseSchema;
export const updateAdvertisementSchema = baseSchema.extend({
  status: z.enum(advertisementStatuses, { required_error: "Status is required" }),
});

const defaultValues = {
  title: "",
  subtitle: "",
  description: "",
  ctaLabel: "",
  ctaUrl: "",
  displayOrder: 0,
  startDate: "",
  endDate: "",
  advertisementType: "announcement",
  displayArea: "",
  status: "draft",
};

const toDateInput = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
};

const buildPayload = (values) => ({
  title: values.title.trim(),
  subtitle: values.subtitle?.trim() || "",
  description: values.description?.trim() || "",
  ctaLabel: values.ctaLabel?.trim() || "",
  ctaUrl: values.ctaUrl?.trim() || "",
  displayOrder: values.displayOrder === "" ? 0 : Number(values.displayOrder),
  startDate: values.startDate || undefined,
  endDate: values.endDate || undefined,
  advertisementType: values.advertisementType,
  displayArea: values.displayArea || undefined,
  ...(values.status ? { status: values.status } : {}),
});

export default function AdvertisementForm({
  mode = "create",
  advertisement = null,
  onSubmit,
  isLoading = false,
  error = null,
}) {
  const isEdit = mode === "edit";

  const form = useForm({
    resolver: zodResolver(isEdit ? updateAdvertisementSchema : createAdvertisementSchema),
    defaultValues,
  });

  const { isBlocked, confirmLeave, cancelLeave } = useUnsavedChangesGuard(
    form.formState.isDirty
  );

  const watchedType = form.watch("advertisementType");

  useEffect(() => {
    if (isEdit && advertisement) {
      form.reset({
        title: advertisement.title || "",
        subtitle: advertisement.subtitle || "",
        description: advertisement.description || "",
        ctaLabel: advertisement.ctaLabel || "",
        ctaUrl: advertisement.ctaUrl || "",
        displayOrder: advertisement.displayOrder ?? 0,
        startDate: toDateInput(advertisement.startDate),
        endDate: toDateInput(advertisement.endDate),
        advertisementType: advertisement.advertisementType || "announcement",
        displayArea: advertisement.displayArea || "",
        status: advertisement.status || "draft",
      });
    } else if (!isEdit) {
      form.reset(defaultValues);
    }
  }, [isEdit, advertisement, form]);

  const handleSubmit = (values) => {
    onSubmit(buildPayload(values));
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
            name="title"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Title</FormLabel>
                <FormControl>
                  <Input placeholder="Summer placement drive" disabled={isLoading} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="subtitle"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Subtitle</FormLabel>
                <FormControl>
                  <Input placeholder="Optional short headline" disabled={isLoading} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="advertisementType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Type</FormLabel>
                <Select
                  value={field.value}
                  onValueChange={(value) => {
                    field.onChange(value);
                    const currentArea = form.getValues("displayArea");
                    if (!currentArea) {
                      form.setValue("displayArea", defaultDisplayAreaByType[value] || "");
                    }
                  }}
                  disabled={isLoading}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {advertisementTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {advertisementTypeLabels[type]}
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
            name="displayArea"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Display area</FormLabel>
                <Select
                  value={field.value || defaultDisplayAreaByType[watchedType] || ""}
                  onValueChange={field.onChange}
                  disabled={isLoading}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Auto from type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {displayAreas.map((area) => (
                      <SelectItem key={area} value={area}>
                        {displayAreaLabels[area]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormDescription>Defaults based on type if left unchanged</FormDescription>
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
                  <Select value={field.value} onValueChange={field.onChange} disabled={isLoading}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {advertisementStatuses.map((status) => (
                        <SelectItem key={status} value={status}>
                          {advertisementStatusLabels[status]}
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
            name="displayOrder"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Display order</FormLabel>
                <FormControl>
                  <Input type="number" min={0} disabled={isLoading} {...field} />
                </FormControl>
                <FormDescription>Lower numbers appear first</FormDescription>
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
            name="ctaLabel"
            render={({ field }) => (
              <FormItem>
                <FormLabel>CTA label</FormLabel>
                <FormControl>
                  <Input placeholder="Learn more" disabled={isLoading} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="ctaUrl"
            render={({ field }) => (
              <FormItem>
                <FormLabel>CTA URL</FormLabel>
                <FormControl>
                  <Input
                    type="url"
                    placeholder="https://example.com"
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
            name="description"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Textarea
                    rows={4}
                    placeholder="Optional body copy for the student portal"
                    disabled={isLoading}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormActions
          isLoading={isLoading}
          submitLabel={isEdit ? "Save changes" : "Create advertisement"}
        />
      </form>

      <UnsavedChangesDialog open={isBlocked} onStay={cancelLeave} onLeave={confirmLeave} />
    </Form>
  );
}
