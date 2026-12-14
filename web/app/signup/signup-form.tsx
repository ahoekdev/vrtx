"use client";

import { usePostAuthRegister } from "@/lib/api/__generated__/auth/auth";
import { PostAuthRegisterBody } from "@/lib/api/__generated__/auth/auth.zod";
import { useAppForm } from "@/lib/form/form";
import { serverErrors } from "@/lib/form/form-errors";

export default function SignupForm() {
  const postAuthRegister = usePostAuthRegister();
  const form = useAppForm({
    defaultValues: { email: "", password: "" },
    // Validate every field on each submit. Without this, a submit while one field already has an error returns early,
    // and the other fields' errors don't show. onSubmit still doesn't run while there are errors.
    canSubmitWhenInvalid: true,
    onSubmit: async ({ value, formApi }) => {
      try {
        await postAuthRegister.mutateAsync({ data: value });
        formApi.reset();
      } catch (error) {
        formApi.setErrorMap({ onSubmit: serverErrors(error, value) });
      }
    },
  });

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        // TanStack clears a form-level error only on change, so a failed request's error would block the retry.
        form.setErrorMap({ onSubmit: undefined });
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
