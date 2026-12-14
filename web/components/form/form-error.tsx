import { useFormContext } from "@/lib/form-context";

// The form-level part of an error set with setErrorMap({ onSubmit: { form, fields } }).
export default function FormError() {
  const form = useFormContext();
  return (
    <form.Subscribe selector={(state) => state.errorMap.onSubmit}>
      {(error) => typeof error === "string" && <p role="alert">{error}</p>}
    </form.Subscribe>
  );
}
