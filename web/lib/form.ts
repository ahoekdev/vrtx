import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import type { HttpValidationProblemDetails } from "@/lib/api/__generated__/api.schemas";

// What the generated client throws when a request fails. On a 400, info holds the API's ValidationProblem.
interface RequestError {
  info?: HttpValidationProblemDetails;
}

// Puts a failed request's errors on the form. The API keys errors by field (ADR 0014): errors for one of the form's
// fields go onto that field, the others onto the form (root.server). No errors at all means the request itself failed.
export function setServerErrors<TValues extends FieldValues>(
  error: unknown,
  values: TValues,
  setError: UseFormSetError<TValues>,
) {
  const errors = Object.entries((error as RequestError).info?.errors ?? {});
  if (errors.length === 0) {
    setError("root.server", { message: "Something went wrong." });
    return;
  }

  const formMessages: string[] = [];
  for (const [key, messages] of errors) {
    if (key in values)
      setError(key as Path<TValues>, { message: messages.join(" ") });
    else formMessages.push(...messages);
  }
  if (formMessages.length > 0)
    setError("root.server", { message: formMessages.join(" ") });
}
