import type { PostAuthRegisterMutationError } from "@/lib/api/__generated__/auth/auth";

// Identity groups its messages by code: { PasswordTooShort: ["…"], DuplicateUserName: ["…"] }.
export function errorMessages(error: PostAuthRegisterMutationError): string[] {
  const messages = Object.values(error.info?.errors ?? {}).flat();
  return messages.length > 0 ? messages : ["Something went wrong."];
}
