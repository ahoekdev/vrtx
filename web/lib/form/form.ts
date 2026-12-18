import { createFormHook, createFormHookContexts } from "@tanstack/react-form";

import FormError from "@/components/form/form-error";
import SubmitButton from "@/components/form/submit-button";
import TextField from "@/components/form/text-field";

// The components in components/form read their field or form from these. They import this file while it imports
// them; that cycle is safe as long as they stay function declarations, which exist before any module code runs.
export const { fieldContext, useFieldContext, formContext, useFormContext } =
  createFormHookContexts();

// When the field in context shows its errors; every input part uses this, so all fields behave alike (ADR 0014).
// Fields validate on every change but show errors from their first blur or the first submit on: a fixed field
// clears while typing, so a click on the submit button doesn't land on a button that jumps as the error disappears.
export function useFieldErrors() {
  const field = useFieldContext<unknown>();
  const meta = field.state.meta;
  return {
    show:
      (meta.isBlurred || field.form.state.submissionAttempts > 0) &&
      !meta.isValid,
    // Zod reports issues ({ message }); server errors are strings.
    text: meta.errors
      .map((error) =>
        typeof error === "string"
          ? error
          : (error as { message: string }).message,
      )
      .join(" "),
    // Leaving a field without typing doesn't count as its first blur.
    onBlur: () => {
      if (field.state.meta.isDirty) {
        field.handleBlur();
      }
    },
  };
}

// Use instead of TanStack's useForm: the same hook, plus the shared parts in components/form
// (field.TextField, form.SubmitButton, form.FormError) (ADR 0014).
export const { useAppForm } = createFormHook({
  fieldComponents: { TextField },
  formComponents: { SubmitButton, FormError },
  fieldContext,
  formContext,
});
