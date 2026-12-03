import type { Metadata } from "next";
import { db } from "@/lib/data";
import { AdminHeader } from "@/components/admin/ui";
import { LeadsManager } from "@/components/admin/leads-manager";

export const metadata: Metadata = { title: "Customer messages" };

export default async function MessagesPage() {
  const enquiries = await db.listEnquiries({ kind: "contact" });
  return (
    <>
      <AdminHeader title="Customer messages" description="Sent from the Contact page." />
      <LeadsManager kind="contact" enquiries={enquiries} />
    </>
  );
}
