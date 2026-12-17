"use client";

import { useRouter } from "next/navigation";

import { usePostAuthLogin } from "@/lib/api/__generated__/auth/auth";
import { PostAuthLoginBody } from "@/lib/api/__generated__/auth/auth.zod";
import { useAppForm } from "@/lib/form/form";

// What the generated client throws when a request fails. On a 401, info holds Identity's problem details.
interface LoginError {
  info?: { detail?: string };
}

// Identity answers a failed login with 401 and the sign-in result as the detail.
function loginError(error: unknown): string {
  switch ((error as LoginError).info?.detail) {
    case "Failed":
      return "Email or password is incorrect.";
    case "NotAllowed":
      // shortcut: an unconfirmed user can't get a new link from here; #38 adds a resend button.
      return "Confirm your email address first. Check your inbox.";
    case "LockedOut":
      return "Too many attempts. Try again in a few minutes.";
    default:
      return "Something went wrong.";
  }
}

export default function LoginForm() {
  const router = useRouter();
  const postAuthLogin = usePostAuthLogin();
  const form = useAppForm({
    defaultValues: { email: "", password: "" },
    // As in the signup form: validate every field on each submit.
    canSubmitWhenInvalid: true,
    onSubmit: async ({ value, formApi }) => {
      try {
        // The cookie comes back through the /api rewrite, so it belongs to this site (ADR 0020).
        await postAuthLogin.mutateAsync({
          data: value,
          params: { useCookies: true },
        });
        router.push("/");
        // The header is in the layout, which a client navigation keeps; refresh re-renders it as logged in.
        router.refresh();
      } catch (error) {
        formApi.setErrorMap({
          onSubmit: { form: loginError(error), fields: {} },
        });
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
        validators={{ onChange: PostAuthLoginBody.shape.email }}
      >
        {(field) => (
          <field.TextField label="Email" type="email" autoComplete="email" />
        )}
      </form.AppField>
      <form.AppField
        name="password"
        validators={{ onChange: PostAuthLoginBody.shape.password }}
      >
        {(field) => (
          <field.TextField
            label="Password"
            type="password"
            autoComplete="current-password"
          />
        )}
      </form.AppField>
      <form.AppForm>
        <form.SubmitButton>Log in</form.SubmitButton>
        <form.FormError />
      </form.AppForm>
    </form>
  );
}
