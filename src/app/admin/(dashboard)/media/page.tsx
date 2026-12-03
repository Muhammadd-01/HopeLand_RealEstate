import type { Metadata } from "next";
import { db } from "@/lib/data";
import { AdminHeader } from "@/components/admin/ui";
import { MediaManager } from "@/components/admin/misc-managers";

export const metadata: Metadata = { title: "Media library" };

export default async function MediaPage() {
  const media = await db.listMedia();
  return (
    <>
      <AdminHeader title="Media library" description="Uploaded images available for listings, locations, services and branding." />
      <MediaManager media={media} />
    </>
  );
}
