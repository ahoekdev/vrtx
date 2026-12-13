"use client";

import { useState } from "react";
import { usePostAuthRegister } from "@/lib/api/__generated__/auth/auth";
import { errorMessages } from "./error-messages";

const empty = { email: "", password: "" };

export default function RegisterForm() {
  const [fields, setFields] = useState(empty);
  const { mutate, isPending, isSuccess, isError, error, variables } =
    usePostAuthRegister({
      mutation: {
        onSuccess: () => setFields(empty),
      },
    });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        mutate({ data: fields });
      }}
    >
      <label htmlFor="email">Email</label>
      <input
        id="email"
        type="email"
        required
        autoComplete="email"
        value={fields.email}
        onChange={(e) => setFields({ ...fields, email: e.target.value })}
      />
      <label htmlFor="password">Password</label>
      <input
        id="password"
        type="password"
        required
        minLength={12}
        autoComplete="new-password"
        value={fields.password}
        onChange={(e) => setFields({ ...fields, password: e.target.value })}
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
