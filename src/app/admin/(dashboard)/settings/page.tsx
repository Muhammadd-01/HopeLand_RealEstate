import type { Metadata } from "next";
import { db } from "@/lib/data";
import { AdminHeader } from "@/components/admin/ui";
import { SettingsForm } from "@/components/admin/settings-form";

export const metadata: Metadata = { title: "Website settings" };

export default async function SettingsPage() {
  const [settings, media] = await Promise.all([db.getSettings(), db.listMedia()]);
  return (
    <>
      <AdminHeader title="Website settings" description="Contact details, opening hours, social links and homepage content." />
      <SettingsForm key={settings.updatedAt} settings={settings} media={media} />
    </>
  );
}
