"use client";
// 500 (PRD S-11)
import { useEffect } from "react";
import { ErrorScreen } from "@/components/layout/ErrorScreen";
import { reportClientError } from "@/lib/analytics";

export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => reportClientError("page", error), [error]);
  return (
    <main id="main">
      <ErrorScreen kind="500" />
    </main>
  );
}
