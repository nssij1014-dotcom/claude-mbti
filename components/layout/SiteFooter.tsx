import Link from "next/link";
import { FooterDisclaimer } from "./Disclaimer";
import { Logo } from "./SiteHeader";

export function SiteFooter() {
  return (
    <footer id="site-footer" className="mt-28 border-t border-fg lg:mt-40">
      <div className="container-wide page-x grid gap-8 py-12 md:grid-cols-[1fr_minmax(0,520px)] md:gap-16 md:py-16">
        <div className="flex flex-col gap-5">
          <Logo />
          <nav aria-label="정책" className="flex flex-wrap gap-x-6 gap-y-2 text-label font-bold">
            <Link href="/about" className="ink-link">이용 안내</Link>
            <Link href="/privacy" className="ink-link">개인정보 처리 안내</Link>
          </nav>
        </div>
        <div className="flex flex-col gap-3">
          <FooterDisclaimer />
          <p className="text-caption text-fg-muted">© 2026 TypeLog</p>
        </div>
      </div>
    </footer>
  );
}
