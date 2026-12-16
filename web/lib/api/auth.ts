import { cookies } from "next/headers";
import { getAuthManageInfo } from "./__generated__/auth/auth";

// Server only: asks the API whether the visitor's cookie is a live session (ADR 0020). Any failure counts as logged
// out, so an API outage or a slow API never breaks a page.
export async function isLoggedIn(): Promise<boolean> {
  try {
    await getAuthManageInfo({
      headers: { cookie: (await cookies()).toString() },
      signal: AbortSignal.timeout(3000),
    });
    return true;
  } catch {
    return false;
  }
}
