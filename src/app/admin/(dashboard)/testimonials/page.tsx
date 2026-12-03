import type { Metadata } from "next";
import { db } from "@/lib/data";
import { AdminHeader } from "@/components/admin/ui";
import { TestimonialManager } from "@/components/admin/content-manager";

export const metadata: Metadata = { title: "Testimonials" };

export default async function TestimonialsAdminPage() {
  const testimonials = await db.listTestimonials(true);
  return (
    <>
      <AdminHeader title="Testimonials" description="Reviews shown on the homepage." />
      <TestimonialManager testimonials={testimonials} />
    </>
  );
}
