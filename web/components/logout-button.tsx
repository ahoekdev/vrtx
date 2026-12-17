"use client";

import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Toast } from "@/components/ui/toast";
import { usePostAuthLogout } from "@/lib/api/__generated__/auth/auth";

export default function LogoutButton() {
  const router = useRouter();
  const toastManager = Toast.useToastManager();
  const postAuthLogout = usePostAuthLogout({
    mutation: {
      onSuccess: () => {
        router.push("/");
        router.refresh();
      },
      // The cookie is still there, so stay on the page and keep the button.
      onError: () =>
        toastManager.add({ description: "Couldn't log out. Try again." }),
    },
  });
  return (
    <Button
      disabled={postAuthLogout.isPending}
      onClick={() => postAuthLogout.mutate()}
    >
      Log out
    </Button>
  );
}
