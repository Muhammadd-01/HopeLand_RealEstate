import type { Metadata } from "next";
import { db } from "@/lib/data";
import { AdminHeader } from "@/components/admin/ui";
import { LeadsManager } from "@/components/admin/leads-manager";

export const metadata: Metadata = { title: "Viewing requests" };

export default async function ViewingsPage() {
  const viewings = await db.listViewingRequests();
  return (
    <>
      <AdminHeader title="Viewing requests" description="Preferred dates are requests — confirm with the customer before marking them confirmed." />
      <LeadsManager kind="viewing" viewings={viewings} />
    </>
  );
}
