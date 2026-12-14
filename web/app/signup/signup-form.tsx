"use client";

import {
  usePostAuthRegister,
  type PostAuthRegisterMutationError,
} from "@/lib/api/__generated__/auth/auth";
import { PostAuthRegisterBody } from "@/lib/api/__generated__/auth/auth.zod";
import { useAppForm } from "@/lib/form";

export default function SignupForm() {
  const postAuthRegister = usePostAuthRegister();
  const form = useAppForm({
    defaultValues: { email: "", password: "" },
    // Every submit validates all fields, and still stops on errors. Otherwise one known error skips the rest.
    canSubmitWhenInvalid: true,
    onSubmit: async ({ value, formApi }) => {
      try {
        await postAuthRegister.mutateAsync({ data: value });
        formApi.reset();
      } catch (error) {
        formApi.setErrorMap({
          onSubmit: serverErrors(error as PostAuthRegisterMutationError),
        });
      }
    },
  });

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.AppField
        name="email"
        validators={{ onChange: PostAuthRegisterBody.shape.email }}
      >
        {(field) => (
          <field.TextField label="Email" type="email" autoComplete="email" />
        )}
      </form.AppField>
      <form.AppField
        name="password"
        validators={{ onChange: PostAuthRegisterBody.shape.password }}
      >
        {(field) => (
          <field.TextField
            label="Password"
            type="password"
            autoComplete="new-password"
          />
        )}
      </form.AppField>
      <form.AppForm>
        <form.SubmitButton>Sign up</form.SubmitButton>
        <form.FormError />
      </form.AppForm>
      {postAuthRegister.isSuccess && (
        <p role="status">
          Check your inbox at {postAuthRegister.variables.data.email}
        </p>
      )}
    </form>
  );
}

// Identity groups its messages by code: { PasswordTooShort: ["…"], DuplicateUserName: ["…"] }.
const emailCodes = [
  "DuplicateUserName",
  "DuplicateEmail",
  "InvalidEmail",
  "InvalidUserName",
];

function serverErrors(error: PostAuthRegisterMutationError) {
  const fields: { email?: string; password?: string } = {};
  const rest: string[] = [];
  for (const [code, list] of Object.entries(error.info?.errors ?? {})) {
    const field = code.startsWith("Password")
      ? "password"
      : emailCodes.includes(code)
        ? "email"
        : undefined;
    if (field)
      fields[field] = [fields[field], ...list].filter(Boolean).join(" ");
    else rest.push(...list);
  }
  const hasFieldErrors = Object.keys(fields).length > 0;
  return {
    form:
      rest.length > 0
        ? rest.join(" ")
        : hasFieldErrors
          ? undefined
          : "Something went wrong.",
    fields,
  };
}
