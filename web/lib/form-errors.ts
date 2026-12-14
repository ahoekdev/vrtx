// A field's errors as one line of text. Zod reports issues ({ message }); server errors are strings.
export function errorText(errors: unknown[]) {
  return errors
    .map((error) =>
      typeof error === "string"
        ? error
        : (error as { message: string }).message,
    )
    .join(" ");
}
