import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/data";
import { AdminHeader } from "@/components/admin/ui";
import { PropertyForm } from "@/components/admin/property-form";
import { DeletePropertyButton } from "@/components/admin/delete-property-button";

export const metadata: Metadata = { title: "Edit property" };

export default async function EditPropertyPage({ params }: PageProps<"/admin/properties/[id]">) {
  const { id } = await params;
  const [property, categories, locations, amenities, media] = await Promise.all([
    db.getPropertyById(id),
    db.listCategories(),
    db.listLocations(),
    db.listAmenities(),
    db.listMedia(),
  ]);
  if (!property) notFound();
  const { createdAt: _c, updatedAt: _u, ...draft } = property;
  void _c; void _u;
  return (
    <>
      <AdminHeader title={property.title.en} description={`${property.reference} · last updated ${new Date(property.updatedAt).toLocaleString("en-GB", { timeZone: "Asia/Qatar" })}`} actions={<DeletePropertyButton id={property.id} title={property.title.en} />} />
      <PropertyForm key={property.updatedAt} initial={draft} categories={categories} locations={locations} amenities={amenities} media={media} />
    </>
  );
}
