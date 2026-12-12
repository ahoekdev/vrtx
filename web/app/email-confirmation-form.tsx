"use client";

import { useState } from "react";
import { usePostAuthEmailConfirmations } from "@/lib/api/__generated__/auth/auth";

export default function EmailConfirmationForm() {
  const [email, setEmail] = useState("");
  const { mutate, isPending, isSuccess, isError, error, variables } =
    usePostAuthEmailConfirmations({
      mutation: { onSuccess: () => setEmail("") },
    });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        mutate({ data: { email } });
      }}
    >
      <label htmlFor="email">Email</label>
      <input
        id="email"
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <button type="submit" disabled={isPending}>
        Submit
      </button>
      {isSuccess && (
        <p role="status">Check your inbox at {variables.data.email}</p>
      )}
      {isError && (
        <p role="alert">{error.info?.detail ?? "Something went wrong."}</p>
      )}
    </form>
  );
}
