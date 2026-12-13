"use client";

import { useState } from "react";
import { usePostAuthRegister } from "@/lib/api/__generated__/auth/auth";
import { errorMessages } from "./error-messages";

export default function RegisterForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { mutate, isPending, isSuccess, isError, error, variables } =
    usePostAuthRegister({
      mutation: {
        onSuccess: () => {
          setEmail("");
          setPassword("");
        },
      },
    });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        mutate({ data: { email, password } });
      }}
    >
      <label htmlFor="email">Email</label>
      <input
        id="email"
        type="email"
        required
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <label htmlFor="password">Password</label>
      <input
        id="password"
        type="password"
        required
        minLength={12}
        autoComplete="new-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button type="submit" disabled={isPending}>
        Register
      </button>
      {isSuccess && (
        <p role="status">Check your inbox at {variables.data.email}</p>
      )}
      {isError && (
        <ul role="alert">
          {errorMessages(error).map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      )}
    </form>
  );
}
