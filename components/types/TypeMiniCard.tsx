import Link from "next/link";
import type { TypeProfile } from "@core/schemas/content";
import { cn } from "@/components/ui/cn";
import { withBase } from "@/lib/deploy";

export function TypeMiniCard({ profile, size = "md", badge }: { profile: TypeProfile; size?: "sm" | "md"; badge?: React.ReactNode }) {
  return (
    <Link
      href={`/types/${profile.code}`}
      className={cn("relative flex flex-col items-center rounded-card border border-line text-center hover:bg-bg-subtle", size === "sm" ? "p-2" : "p-4")}
    >
      {badge}
      <img src={withBase(profile.illustration.src)} alt="" width={96} height={96} loading="lazy" className={size === "sm" ? "size-12" : "size-24"} />
      <span className={cn("font-bold", size === "sm" ? "mt-1 text-label" : "mt-2 text-h3 lg:text-h3-lg")}>{profile.code}</span>
      <span className={size === "md" ? "text-caption text-fg-muted" : "sr-only"}>{profile.nickname}</span>
    </Link>
  );
}
