"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";
import FormError from "@/components/form/form-error";
import SubmitButton from "@/components/form/submit-button";
import TextField from "@/components/form/text-field";
import { usePostAuthRegister } from "@/lib/api/__generated__/auth/auth";
import { PostAuthRegisterBody } from "@/lib/api/__generated__/auth/auth.zod";
import { setServerErrors } from "@/lib/form";

export default function SignupForm() {
  const postAuthRegister = usePostAuthRegister();
  const form = useForm({
    defaultValues: { email: "", password: "" },
    resolver: zodResolver(PostAuthRegisterBody),
    // Errors from a field's first blur on, then on every change.
    mode: "onTouched",
  });

  const onSubmit = form.handleSubmit(async (value) => {
    try {
      await postAuthRegister.mutateAsync({ data: value });
      form.reset();
    } catch (error) {
      setServerErrors(error, value, form.setError);
    }
  });

  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={(e) => void onSubmit(e)}>
        <TextField
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
        />
        <TextField
          name="password"
          label="Password"
          type="password"
          autoComplete="new-password"
        />
        <SubmitButton>Sign up</SubmitButton>
        <FormError />
      </form>
      {postAuthRegister.isSuccess && (
        <p role="status">
          Check your inbox at {postAuthRegister.variables.data.email}
        </p>
      )}
    </FormProvider>
  );
}
