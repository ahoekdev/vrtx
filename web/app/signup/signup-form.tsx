"use client";

import { useState } from "react";
import TextField from "@/components/form/text-field";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import type { RegisterRequest } from "@/lib/api/__generated__/api.schemas";
import {
  usePostAuthRegister,
  type PostAuthRegisterMutationError,
} from "@/lib/api/__generated__/auth/auth";
import { PostAuthRegisterBody } from "@/lib/api/__generated__/auth/auth.zod";

export default function SignupForm() {
  const postAuthRegister = usePostAuthRegister();
  // The API keys errors by field (ADR 0014), the shape <Form errors> takes.
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>();
  const [formError, setFormError] = useState<string>();
  // A new key remounts the form, which empties its fields after a signup.
  const [formKey, setFormKey] = useState(0);

  return (
    <>
      <Form<RegisterRequest>
        key={formKey}
        errors={fieldErrors}
        onFormSubmit={async (values) => {
          setFormError(undefined);
          try {
            await postAuthRegister.mutateAsync({ data: values });
            setFieldErrors(undefined);
            setFormKey((key) => key + 1);
          } catch (error) {
            const errors = (error as PostAuthRegisterMutationError).info
              ?.errors;
            // shortcut: errors for a name that isn't a field are dropped; show them at form level if an endpoint sends any.
            if (errors && Object.keys(errors).length > 0)
              setFieldErrors(errors);
            else setFormError("Something went wrong.");
          }
        }}
      >
        <TextField
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          schema={PostAuthRegisterBody.shape.email}
        />
        <TextField
          name="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          schema={PostAuthRegisterBody.shape.password}
        />
        <Button type="submit" disabled={postAuthRegister.isPending}>
          Sign up
        </Button>
        {formError && <p role="alert">{formError}</p>}
      </Form>
      {postAuthRegister.isSuccess && (
        <p role="status">
          Check your inbox at {postAuthRegister.variables.data.email}
        </p>
      )}
    </>
  );
}
