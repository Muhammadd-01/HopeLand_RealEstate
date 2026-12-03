import type { Metadata } from "next";
import { db } from "@/lib/data";
import { AdminHeader } from "@/components/admin/ui";
import { ServiceManager } from "@/components/admin/content-manager";

export const metadata: Metadata = { title: "Services" };

export default async function ServicesAdminPage() {
  const [services, media] = await Promise.all([db.listServices(true), db.listMedia()]);
  return (
    <>
      <AdminHeader title="Services" description="Services marked ‘Pending confirmation’ are labelled on the website until you confirm Hopeland offers them." />
      <ServiceManager services={services} media={media} />
    </>
  );
}
