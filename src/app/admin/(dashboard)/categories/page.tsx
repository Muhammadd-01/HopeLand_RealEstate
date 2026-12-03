import type { Metadata } from "next";
import { db } from "@/lib/data";
import { AdminHeader } from "@/components/admin/ui";
import { AmenityManager, CategoryManager } from "@/components/admin/taxonomy-manager";

export const metadata: Metadata = { title: "Categories & amenities" };

export default async function CategoriesPage() {
  const [categories, amenities, { items }] = await Promise.all([db.listCategories(), db.listAmenities(), db.listProperties({ includeUnpublished: true, pageSize: 1000 })]);
  const usage: Record<string, number> = {};
  items.forEach((p) => (usage[p.categoryId] = (usage[p.categoryId] ?? 0) + 1));
  return (
    <>
      <AdminHeader title="Categories & amenities" description="Categories in use by listings can't be deleted until those listings are moved." />
      <div className="grid gap-6 lg:grid-cols-2">
        <CategoryManager categories={categories} usage={usage} />
        <AmenityManager amenities={amenities} />
      </div>
    </>
  );
}
