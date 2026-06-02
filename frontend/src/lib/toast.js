import { toast as sonnerToast } from "sonner";

export const toast = {
  success: (message, options) => sonnerToast.success(message, options),
  error: (message, options) => sonnerToast.error(message, options),
  info: (message, options) => sonnerToast.info(message, options),
  promise: (promise, messages) => sonnerToast.promise(promise, messages),
};

export { Toaster } from "sonner";
