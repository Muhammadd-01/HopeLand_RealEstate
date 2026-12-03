"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import type { ActionResult } from "@/app/admin/actions";
import { useToast } from "./toast";

/** Runs a server action with pending state, a toast, and a router refresh. */
export function useAdminAction() {
  const [pending, startTransition] = useTransition();
  const toast = useToast();
  const router = useRouter();

  function run<T>(action: () => Promise<ActionResult<T>>, success: string, after?: (data?: T) => void) {
    startTransition(async () => {
      try {
        const result = await action();
        if (result.ok) {
          toast("success", success);
          after?.(result.data);
          router.refresh();
        } else toast("error", result.error);
      } catch {
        toast("error", "Request failed. Check your connection and try again.");
      }
    });
  }
  return { pending, run };
}
