import { cookies } from "next/headers";
import { getAuthManageInfo } from "./__generated__/auth/auth";

// ASP.NET Identity's default name; AuthServices.cs doesn't change it. Rename both together.
const sessionCookie = ".AspNetCore.Identity.Application";

// Server only: asks the API whether the visitor's cookie is a live session (ADR 0016). Any failure counts as logged
// out, so an API outage or a slow API never breaks a page.
export async function isLoggedIn(): Promise<boolean> {
  const cookieStore = await cookies();
  // No session cookie can't be a session: skip the API, so visitors never wait on it.
  if (!cookieStore.has(sessionCookie)) {
    return false;
  }
  try {
    await getAuthManageInfo({
      headers: { cookie: cookieStore.toString() },
      signal: AbortSignal.timeout(3000),
    });
    return true;
  } catch {
    return false;
  }
}
