import { createFormHook } from "@tanstack/react-form";
import FormError from "@/components/form/form-error";
import SubmitButton from "@/components/form/submit-button";
import TextField from "@/components/form/text-field";
import { fieldContext, formContext } from "./form-context";

// Every form uses this instead of useForm, so its fields render as <field.TextField /> (ADR 0014).
export const { useAppForm } = createFormHook({
  fieldComponents: { TextField },
  formComponents: { SubmitButton, FormError },
  fieldContext,
  formContext,
});
