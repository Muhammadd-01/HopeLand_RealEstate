import type { Metadata } from "next";
import { db } from "@/lib/data";
import { AdminHeader } from "@/components/admin/ui";
import { PropertyForm, emptyProperty } from "@/components/admin/property-form";

export const metadata: Metadata = { title: "Add property" };

export default async function NewPropertyPage() {
  const [categories, locations, amenities, media] = await Promise.all([db.listCategories(), db.listLocations(), db.listAmenities(), db.listMedia()]);
  const reference = `HL-${Date.now().toString(36).toUpperCase().slice(-6)}`;
  return (
    <>
      <AdminHeader title="Add property" description="New listings are saved as drafts until you publish them." />
      <PropertyForm initial={emptyProperty(reference)} categories={categories} locations={locations} amenities={amenities} media={media} />
    </>
  );
}
