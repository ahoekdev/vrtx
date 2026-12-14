import { useFormState } from "react-hook-form";

// The form-level error that serverErrors sets as root.server.
export default function FormError() {
  const formState = useFormState();
  const message = formState.errors.root?.server?.message;
  return message && <p role="alert">{message}</p>;
}
