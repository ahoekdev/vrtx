import type { ZodType } from "zod";
import { Field } from "@/components/ui/field";

interface TextFieldProps extends Omit<Field.Control.Props, "name"> {
  name: string;
  label: string;
  schema: ZodType;
}

// A text input in a Base UI <Form>, validated with a Zod schema. The form decides when validation runs.
export default function TextField({
  name,
  label,
  schema,
  ...props
}: TextFieldProps) {
  return (
    <Field.Root
      name={name}
      validate={(value) =>
        schema.safeParse(value).error?.issues.map((issue) => issue.message) ??
        null
      }
    >
      <Field.Label>{label}</Field.Label>
      <Field.Control {...props} />
      <Field.Error />
    </Field.Root>
  );
}
