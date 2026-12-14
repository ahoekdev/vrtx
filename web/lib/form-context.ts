import { createFormHookContexts } from "@tanstack/react-form";

// Apart from lib/form.ts: the field and form components import these, and lib/form.ts imports the components.
export const { fieldContext, useFieldContext, formContext, useFormContext } =
  createFormHookContexts();
