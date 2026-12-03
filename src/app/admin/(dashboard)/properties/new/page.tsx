import type { Metadata } from "next";
import { db } from "@/lib/data";
import { AdminHeader } from "@/components/admin/ui";
import { PropertyForm } from "@/components/admin/property-form";
import { emptyProperty } from "@/components/admin/property-defaults";

export const metadata: Metadata = { title: "Add property" };

/** Unique-enough suggestion; admins can edit it and the database enforces uniqueness. */
function newReference() {
  return `HL-${Date.now().toString(36).toUpperCase().slice(-6)}`;
}

export default async function NewPropertyPage() {
  const [categories, locations, amenities, media] = await Promise.all([db.listCategories(), db.listLocations(), db.listAmenities(), db.listMedia()]);
  const reference = newReference();
  return (
    <>
      <AdminHeader title="Add property" description="New listings are saved as drafts until you publish them." />
      <PropertyForm initial={emptyProperty(reference)} categories={categories} locations={locations} amenities={amenities} media={media} />
    </>
  );
}
