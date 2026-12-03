import type { Metadata } from "next";
import { db } from "@/lib/data";
import { AdminHeader } from "@/components/admin/ui";
import { LeadsManager } from "@/components/admin/leads-manager";

export const metadata: Metadata = { title: "Enquiries" };

export default async function EnquiriesPage() {
  const enquiries = await db.listEnquiries({ kind: "property" });
  return (
    <>
      <AdminHeader title="Property enquiries" description="Sent from the ‘Enquire about this property’ form on listing pages." />
      <LeadsManager kind="property" enquiries={enquiries} />
    </>
  );
}
