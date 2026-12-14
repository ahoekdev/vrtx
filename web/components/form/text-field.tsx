import { Field } from "@/components/ui/field";
import { useFieldContext } from "@/lib/form-context";

interface TextFieldProps extends Omit<
  Field.Control.Props,
  "name" | "value" | "onValueChange" | "onBlur"
> {
  label: string;
}

export default function TextField({ label, ...props }: TextFieldProps) {
  const field = useFieldContext<string>();
  const { isBlurred, isValid, isDirty, isTouched, errors } = field.state.meta;
  // Validated on every change, shown from the first blur or submit on: a fixed field clears while typing, so the
  // click on the submit button doesn't land on a button that jumps as the error disappears.
  const showErrors =
    (isBlurred || field.form.state.submissionAttempts > 0) && !isValid;

  return (
    <Field.Root
      name={field.name}
      invalid={showErrors}
      dirty={isDirty}
      touched={isTouched}
    >
      <Field.Label>{label}</Field.Label>
      <Field.Control
        {...props}
        value={field.state.value}
        onValueChange={field.handleChange}
        onBlur={() => {
          // Leaving a field without typing doesn't count: its errors wait until it is left after input.
          if (field.state.meta.isDirty) field.handleBlur();
        }}
      />
      <Field.Error match={showErrors}>
        {/* Zod reports issues ({ message }); server errors are strings. */}
        {errors
          .map((e) =>
            typeof e === "string" ? e : (e as { message: string }).message,
          )
          .join(" ")}
      </Field.Error>
    </Field.Root>
  );
}
