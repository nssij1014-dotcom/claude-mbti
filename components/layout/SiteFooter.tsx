import Link from "next/link";
import { FooterDisclaimer } from "./Disclaimer";

export function SiteFooter() {
  return (
    <footer id="site-footer" className="mt-14 border-t border-line bg-bg-subtle">
      <div className="container-wide page-x flex flex-col gap-3 py-8 md:flex-row md:items-start md:justify-between md:gap-10">
        <nav aria-label="정책" className="flex shrink-0 gap-4 text-label font-semibold">
          <Link href="/about" className="hover:underline">이용 안내</Link>
          <Link href="/privacy" className="hover:underline">개인정보 처리 안내</Link>
        </nav>
        <div className="flex flex-col gap-2 md:max-w-[560px]">
          <FooterDisclaimer />
          <p className="text-caption text-fg-muted">© 2026 TypeLog</p>
        </div>
      </div>
    </footer>
  );
}
