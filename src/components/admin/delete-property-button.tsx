"use client";

import { useRouter } from "next/navigation";
import { deletePropertyAction } from "@/app/admin/actions";
import { DeleteButton } from "./ui";
import { useAdminAction } from "./use-action";

export function DeletePropertyButton({ id, title }: { id: string; title: string }) {
  const { pending, run } = useAdminAction();
  const router = useRouter();
  return (
    <DeleteButton
      pending={pending}
      label="Delete property"
      confirmText={`Delete “${title}”? This cannot be undone.`}
      onConfirm={() => run(() => deletePropertyAction(id), "Property deleted.", () => router.push("/admin/properties"))}
    />
  );
}
