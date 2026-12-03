import type { Metadata } from "next";
import { db } from "@/lib/data";
import { AdminHeader } from "@/components/admin/ui";
import { LinkButton } from "@/components/ui/button";
import { PropertyTable } from "@/components/admin/property-table";

export const metadata: Metadata = { title: "Properties" };

export default async function AdminPropertiesPage() {
  const [{ items }, categories, locations] = await Promise.all([
    db.listProperties({ includeUnpublished: true, pageSize: 1000, sort: "newest" }),
    db.listCategories(),
    db.listLocations(),
  ]);
  return (
    <>
      <AdminHeader
        title="Properties"
        description={`${items.length} listing${items.length === 1 ? "" : "s"} · drafts are hidden from the public site.`}
        actions={<LinkButton href="/admin/properties/new" size="sm">Add property</LinkButton>}
      />
      <PropertyTable properties={items} categories={categories} locations={locations} />
    </>
  );
}
