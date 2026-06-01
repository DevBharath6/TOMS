import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import {
  createClientDefaults,
  createClientSchema,
  updateClientDefaults,
  updateClientSchema,
} from "@/modules/clients/validations/clientSchema";
import { useCreateClient, useUpdateClient } from "@/modules/clients/hooks/useClients";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

export default function ClientFormModal({ open, onOpenChange, mode = "create", client = null }) {
  const isEdit = mode === "edit";
  const createMutation = useCreateClient();
  const updateMutation = useUpdateClient();
  const isLoading = createMutation.isPending || updateMutation.isPending;

  const form = useForm({
    resolver: zodResolver(isEdit ? updateClientSchema : createClientSchema),
    defaultValues: isEdit ? updateClientDefaults : createClientDefaults,
  });

  useEffect(() => {
    if (!open) return;

    if (isEdit && client) {
      form.reset({
        clientName: client.clientName || "",
        location: client.location || "",
        coordinatorName: client.coordinatorName || "",
        coordinatorEmail: client.coordinatorEmail || "",
        coordinatorPhone: client.coordinatorPhone || "",
        notes: client.notes || "",
        status: client.status || "active",
      });
    } else {
      form.reset(createClientDefaults);
    }
  }, [open, isEdit, client, form]);

  const onSubmit = (values) => {
    const payload = {
      clientName: values.clientName,
      location: values.location,
      coordinatorName: values.coordinatorName,
      coordinatorEmail: values.coordinatorEmail,
      coordinatorPhone: values.coordinatorPhone,
      notes: values.notes || "",
    };

    if (isEdit) {
      updateMutation.mutate(
        { id: client._id, payload: { ...payload, status: values.status } },
        {
          onSuccess: () => onOpenChange(false),
        }
      );
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => onOpenChange(false),
      });
    }
  };

  const mutationError = createMutation.error || updateMutation.error;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit client" : "Create client"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update client and coordinator information."
              : "Add a new client to the system."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {mutationError && (
              <div className="rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {mutationError.message}
              </div>
            )}

            <FormField
              control={form.control}
              name="clientName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Client name</FormLabel>
                  <FormControl>
                    <Input placeholder="Microsoft" disabled={isLoading} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location</FormLabel>
                  <FormControl>
                    <Input placeholder="Hyderabad" disabled={isLoading} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="coordinatorName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Coordinator name</FormLabel>
                  <FormControl>
                    <Input placeholder="John Doe" disabled={isLoading} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="coordinatorEmail"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Coordinator email</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="john@company.com"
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
                name="coordinatorPhone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Coordinator phone</FormLabel>
                    <FormControl>
                      <Input placeholder="9999999999" disabled={isLoading} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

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
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes (optional)</FormLabel>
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

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                {isEdit ? "Save changes" : "Create client"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
