"use client";

import { useForm, type AnyFieldApi } from "@tanstack/react-form";
import {
  usePostAuthRegister,
  type PostAuthRegisterMutationError,
} from "@/lib/api/__generated__/auth/auth";
import { PostAuthRegisterBody } from "@/lib/api/__generated__/auth/auth.zod";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";

export default function SignupForm() {
  const postAuthRegister = usePostAuthRegister();
  const form = useForm({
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
      <form.Field
        name="email"
        validators={{ onChange: PostAuthRegisterBody.shape.email }}
      >
        {(field) => (
          <Field.Root
            name={field.name}
            invalid={showErrors(field)}
            dirty={field.state.meta.isDirty}
            touched={field.state.meta.isTouched}
          >
            <Field.Label>Email</Field.Label>
            <Field.Control
              type="email"
              autoComplete="email"
              value={field.state.value}
              onValueChange={field.handleChange}
              onBlur={field.handleBlur}
            />
            <Field.Error match={showErrors(field)}>
              {messages(field.state.meta.errors).join(" ")}
            </Field.Error>
          </Field.Root>
        )}
      </form.Field>
      <form.Field
        name="password"
        validators={{ onChange: PostAuthRegisterBody.shape.password }}
      >
        {(field) => (
          <Field.Root
            name={field.name}
            invalid={showErrors(field)}
            dirty={field.state.meta.isDirty}
            touched={field.state.meta.isTouched}
          >
            <Field.Label>Password</Field.Label>
            <Field.Control
              type="password"
              autoComplete="new-password"
              value={field.state.value}
              onValueChange={field.handleChange}
              onBlur={field.handleBlur}
            />
            <Field.Error match={showErrors(field)}>
              {messages(field.state.meta.errors).join(" ")}
            </Field.Error>
          </Field.Root>
        )}
      </form.Field>
      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(isSubmitting) => (
          <Button type="submit" disabled={isSubmitting}>
            Sign up
          </Button>
        )}
      </form.Subscribe>
      <form.Subscribe selector={(state) => state.errorMap.onSubmit}>
        {(error) => typeof error === "string" && <p role="alert">{error}</p>}
      </form.Subscribe>
      {postAuthRegister.isSuccess && (
        <p role="status">
          Check your inbox at {postAuthRegister.variables.data.email}
        </p>
      )}
    </form>
  );
}

// Validated on every change, shown from the first blur or submit on: a fixed field clears while typing, so the
// click on Sign up doesn't land on a button that jumps as the error disappears.
function showErrors(field: AnyFieldApi) {
  const { isBlurred, isValid } = field.state.meta;
  return (isBlurred || field.form.state.submissionAttempts > 0) && !isValid;
}

// Zod reports issues ({ message }); server errors are strings.
function messages(errors: unknown[]): string[] {
  return errors.map((e) =>
    typeof e === "string" ? e : (e as { message: string }).message,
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
