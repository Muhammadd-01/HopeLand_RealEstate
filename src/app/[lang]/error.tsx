"use client";

import { useEffect } from "react";
import { useSite } from "@/components/providers/site-provider";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { dict } = useSite();
  useEffect(() => console.error(error), [error]);
  return (
    <section role="alert" className="container-x flex min-h-[50vh] flex-col items-center justify-center py-20 text-center">
      <h1 className="text-4xl text-ink">{dict.errorPage.title}</h1>
      <p className="mt-3 text-muted">{dict.errorPage.body}</p>
      <Button className="mt-6" onClick={reset}>{dict.common.retry}</Button>
    </section>
  );
}
