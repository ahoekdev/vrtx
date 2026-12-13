"use client";

import { useState } from "react";
import { usePostAuthRegister } from "@/lib/api/__generated__/auth/auth";
import { errorMessages } from "./error-messages";

const empty = { email: "", password: "" };

export default function RegisterForm() {
  const [fields, setFields] = useState(empty);
  const postAuthRegister = usePostAuthRegister({
    mutation: {
      onSuccess: () => setFields(empty),
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        postAuthRegister.mutate({ data: fields });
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
      <button type="submit" disabled={postAuthRegister.isPending}>
        Register
      </button>
      {postAuthRegister.isSuccess && (
        <p role="status">
          Check your inbox at {postAuthRegister.variables.data.email}
        </p>
      )}
      {postAuthRegister.isError && (
        <ul role="alert">
          {errorMessages(postAuthRegister.error).map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      )}
    </form>
  );
}
