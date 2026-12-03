import type { Metadata } from "next";
import { db } from "@/lib/data";
import { AdminHeader } from "@/components/admin/ui";
import { SubscriberManager } from "@/components/admin/misc-managers";

export const metadata: Metadata = { title: "Newsletter" };

export default async function SubscribersPage() {
  const subscribers = await db.listSubscribers();
  return (
    <>
      <AdminHeader title="Newsletter subscribers" description="People who signed up for listing updates. Export to your email tool to send campaigns." />
      <SubscriberManager subscribers={subscribers} />
    </>
  );
}
