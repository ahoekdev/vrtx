import { redirect } from "next/navigation";
import { isLoggedIn } from "@/lib/api/auth";

interface LoggedOutOnlyProps {
  children: React.ReactNode;
}

// Pages for visitors only (login, signup): a logged-in user goes to the homepage. Render it inside Suspense.
export default async function LoggedOutOnly({ children }: LoggedOutOnlyProps) {
  if (await isLoggedIn()) redirect("/");
  return children;
}
