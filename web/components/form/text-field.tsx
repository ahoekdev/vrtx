import { Field } from "@/components/ui/field";
import { useFieldContext, useFieldErrors } from "@/lib/form/form";

interface TextFieldProps extends Omit<
  Field.Control.Props,
  "name" | "value" | "onValueChange" | "onBlur"
> {
  label: string;
}

export default function TextField({ label, ...props }: TextFieldProps) {
  const field = useFieldContext<string>();
  const fieldErrors = useFieldErrors();

  return (
    <Field.Root
      name={field.name}
      invalid={fieldErrors.show}
      dirty={field.state.meta.isDirty}
      touched={field.state.meta.isTouched}
    >
      <Field.Label>{label}</Field.Label>
      <Field.Control
        {...props}
        value={field.state.value}
        onValueChange={field.handleChange}
        onBlur={fieldErrors.onBlur}
      />
      <Field.Error match={fieldErrors.show}>{fieldErrors.text}</Field.Error>
    </Field.Root>
  );
}
