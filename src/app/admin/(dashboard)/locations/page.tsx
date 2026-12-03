import type { Metadata } from "next";
import { db } from "@/lib/data";
import { AdminHeader } from "@/components/admin/ui";
import { LocationManager } from "@/components/admin/taxonomy-manager";

export const metadata: Metadata = { title: "Locations" };

export default async function LocationsPage() {
  const [locations, media, { items }] = await Promise.all([db.listLocations(), db.listMedia(), db.listProperties({ includeUnpublished: true, pageSize: 1000 })]);
  const usage: Record<string, number> = {};
  items.forEach((p) => (usage[p.locationId] = (usage[p.locationId] ?? 0) + 1));
  return (
    <>
      <AdminHeader title="Locations" description="Areas used for search filters and the homepage locations section." />
      <LocationManager locations={locations} usage={usage} media={media} />
    </>
  );
}
