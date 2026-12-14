import { useController } from "react-hook-form";
import { Field } from "@/components/ui/field";

interface TextFieldProps extends Omit<
  Field.Control.Props,
  "name" | "value" | "onValueChange" | "onBlur"
> {
  name: string;
  label: string;
}

// A text input bound to the form in the surrounding <FormProvider>. The form's mode decides when errors exist.
export default function TextField({ name, label, ...props }: TextFieldProps) {
  const controller = useController({ name });
  const fieldState = controller.fieldState;

  return (
    <Field.Root
      name={name}
      invalid={fieldState.invalid}
      dirty={fieldState.isDirty}
      touched={fieldState.isTouched}
    >
      <Field.Label>{label}</Field.Label>
      <Field.Control
        {...props}
        value={controller.field.value as string}
        onValueChange={controller.field.onChange}
        onBlur={controller.field.onBlur}
      />
      <Field.Error match={fieldState.invalid}>
        {fieldState.error?.message}
      </Field.Error>
    </Field.Root>
  );
}
