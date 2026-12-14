import { createFormHook } from "@tanstack/react-form";
import FormError from "@/components/form/form-error";
import SubmitButton from "@/components/form/submit-button";
import TextField from "@/components/form/text-field";
import type { HttpValidationProblemDetails } from "@/lib/api/__generated__/api.schemas";
import { fieldContext, formContext } from "./form-context";

// Every form uses this instead of useForm, so its fields render as <field.TextField /> (ADR 0014).
export const { useAppForm } = createFormHook({
  fieldComponents: { TextField },
  formComponents: { SubmitButton, FormError },
  fieldContext,
  formContext,
});

// A 400's errors (ASP.NET ValidationProblem, keyed by field) as a setErrorMap({ onSubmit }) value: errors on a field of
// the form go onto that field, the rest onto the form. A failure without errors becomes a form-level error.
export function problemErrors<TValues extends object>(
  error: unknown, // whatever the mutation threw; a network failure has no info
  values: TValues,
) {
  const fields: Partial<Record<keyof TValues, string>> = {};
  const rest: string[] = [];
  for (const [key, messages] of Object.entries(
    (error as { info?: HttpValidationProblemDetails } | null)?.info?.errors ??
      {},
  )) {
    if (key in values) fields[key as keyof TValues] = messages.join(" ");
    else rest.push(...messages);
  }
  const form =
    rest.join(" ") ||
    (Object.keys(fields).length > 0 ? undefined : "Something went wrong.");
  return { form, fields };
}
