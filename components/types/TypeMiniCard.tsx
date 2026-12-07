import Link from "next/link";
import type { TypeProfile } from "@core/schemas/content";
import { cn } from "@/components/ui/cn";
import { withBase } from "@/lib/deploy";

export function TypeMiniCard({ profile, size = "md", badge }: { profile: TypeProfile; size?: "sm" | "md"; badge?: React.ReactNode }) {
  return (
    <Link
      href={`/types/${profile.code}`}
      className={cn(
        "relative flex h-full flex-col transition-colors duration-150 hover:bg-accent",
        size === "sm" ? "items-center gap-2 px-2 py-4" : "items-start gap-4 p-5 lg:p-6",
      )}
    >
      {badge}
      <img src={withBase(profile.illustration.src)} alt="" width={96} height={96} loading="lazy" className={size === "sm" ? "size-9" : "size-14"} />
      <span className="flex flex-col">
        <span className={cn("font-black tracking-[-0.01em]", size === "sm" ? "text-label" : "text-h2 lg:text-h2-lg")}>{profile.code}</span>
        <span className={size === "md" ? "mt-0.5 text-label text-fg-muted" : "sr-only"}>{profile.nickname}</span>
      </span>
    </Link>
  );
}
