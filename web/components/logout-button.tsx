"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { postAuthLogout } from "@/lib/api/__generated__/auth/auth";

// The plain function, not the mutation hook: the header sits outside <Providers>, so it has no QueryClient.
export default function LogoutButton() {
  const router = useRouter();
  return (
    <Button
      onClick={async () => {
        await postAuthLogout();
        router.push("/");
        router.refresh();
      }}
    >
      Log out
    </Button>
  );
}
