// 404 (PRD S-11)
import { ErrorScreen } from "@/components/layout/ErrorScreen";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <ErrorScreen kind="404" />
      </main>
      <SiteFooter />
    </>
  );
}
