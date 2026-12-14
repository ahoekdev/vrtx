import { createFormHook, createFormHookContexts } from "@tanstack/react-form";
import FormError from "@/components/form/form-error";
import SubmitButton from "@/components/form/submit-button";
import TextField from "@/components/form/text-field";
import type { HttpValidationProblemDetails } from "@/lib/api/__generated__/api.schemas";

// The components in components/form read their field or form from these. They import this file while it imports
// them; that cycle is safe as long as they stay function declarations, which exist before any module code runs.
export const { fieldContext, useFieldContext, formContext, useFormContext } =
  createFormHookContexts();

// Use instead of TanStack's useForm: the same hook, plus the shared parts in components/form
// (field.TextField, form.SubmitButton, form.FormError) (ADR 0014).
export const { useAppForm } = createFormHook({
  fieldComponents: { TextField },
  formComponents: { SubmitButton, FormError },
  fieldContext,
  formContext,
});

// What the generated client throws when a request fails. On a 400, info holds the API's ValidationProblem.
interface RequestError {
  info?: HttpValidationProblemDetails;
}

// Turns a failed request into a setErrorMap({ onSubmit }) value. The API keys errors by field (ADR 0014): errors for
// one of the form's fields go onto that field, the others onto the form. No errors at all means the request itself failed.
export function serverErrors<TValues extends object>(
  error: unknown,
  values: TValues,
) {
  const errors = Object.entries((error as RequestError).info?.errors ?? {});
  if (errors.length === 0) return { form: "Something went wrong.", fields: {} };

  const fields: Partial<Record<keyof TValues, string>> = {};
  const formMessages: string[] = [];
  for (const [key, messages] of errors) {
    if (key in values) fields[key as keyof TValues] = messages.join(" ");
    else formMessages.push(...messages);
  }
  return { form: formMessages.join(" ") || undefined, fields };
}
