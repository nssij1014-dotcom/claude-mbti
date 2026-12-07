import "server-only";
// 결과 이미지 렌더러 (PRD F-08, S-06). Satori(next/og)로 PNG를 만든다.
// 형식: feed 1080x1350, story 1080x1920(상·하단 250px 안전 영역), og 1200x630(링크 미리보기)

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { Scores } from "@core/judge";
import { axesFromScores } from "@core/judge";
import type { TypeProfile } from "@core/schemas/content";
import { emblemDataUri } from "@/lib/emblem";
import { COPY, SITE_HOST } from "@/lib/copy";

export type OgFormat = "feed" | "story" | "og";
export const OG_SIZES: Record<OgFormat, { width: number; height: number }> = {
  feed: { width: 1080, height: 1350 },
  story: { width: 1080, height: 1920 },
  og: { width: 1200, height: 630 },
};

let fontsPromise: Promise<{ name: string; data: Buffer; weight: 400 | 700 | 800; style: "normal" }[]> | null = null;
function loadFonts() {
  fontsPromise ??= Promise.all(
    ([["Regular", 400], ["Bold", 700], ["ExtraBold", 800]] as const).map(async ([file, weight]) => ({
      name: "Pretendard",
      data: await readFile(join(process.cwd(), "assets/fonts", `Pretendard-${file}.otf`)),
      weight,
      style: "normal" as const,
    })),
  );
  return fontsPromise;
}

/** a에서 b 쪽으로 t만큼 섞은 HEX */
function mixHex(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (n: number, s: number) => (n >> s) & 255;
  const m = (s: number) => Math.round(ch(pa, s) + (ch(pb, s) - ch(pa, s)) * t).toString(16).padStart(2, "0");
  return `#${m(16)}${m(8)}${m(0)}`;
}

const AXIS_LABEL: Record<string, string> = { E: "E", I: "I", S: "S", N: "N", T: "T", F: "F", J: "J", P: "P" };

function AxisBar({ first, second, firstScore, onPrimary, width }: { first: string; second: string; firstScore: number; onPrimary: string; width: number }) {
  const pct = Math.round((firstScore / 3) * 100);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, width }}>
      <span style={{ fontSize: 34, fontWeight: firstScore >= 2 ? 800 : 400, width: 30, color: onPrimary }}>{AXIS_LABEL[first]}</span>
      <div style={{ display: "flex", flex: 1, height: 18, borderRadius: 9, background: "rgba(255,255,255,0.3)" }}>
        <div style={{ width: `${pct}%`, height: 18, borderRadius: 9, background: onPrimary }} />
      </div>
      <span style={{ fontSize: 34, fontWeight: firstScore <= 1 ? 800 : 400, width: 30, color: onPrimary }}>{AXIS_LABEL[second]}</span>
    </div>
  );
}

export async function renderResultImage(opts: { profile: TypeProfile; scores: Scores | null; format: OgFormat }) {
  const { profile, scores, format } = opts;
  const { width, height } = OG_SIZES[format];
  const { primary, onPrimary } = profile.theme;
  const fonts = await loadFonts();
  const emblem = emblemDataUri(profile.code, profile.theme);
  const headers = { "Cache-Control": "public, max-age=2592000, immutable" };

  if (format === "og") {
    return new ImageResponse(
      (
        <div style={{ width, height, display: "flex", alignItems: "center", padding: "0 80px", gap: 60, background: primary, fontFamily: "Pretendard", color: onPrimary }}>
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <span style={{ fontSize: 30, opacity: 0.9 }}>{scores ? "나의 유형은" : "16가지 성격 유형"}</span>
            <span style={{ fontSize: 150, fontWeight: 800, letterSpacing: 4, lineHeight: 1.05 }}>{profile.code}</span>
            <span style={{ fontSize: 52, fontWeight: 700 }}>{profile.nickname}</span>
            <span style={{ fontSize: 26, marginTop: 28, opacity: 0.9 }}>{`TypeLog · ${COPY.imageDisclaimer}`}</span>
          </div>
          <img src={emblem} width={380} height={380} alt="" style={{ borderRadius: 96 }} />
        </div>
      ),
      { width, height, fonts, headers },
    );
  }

  const isStory = format === "story";
  const safe = isStory ? 250 : 0;
  const axes = scores ? axesFromScores(scores) : null;

  return new ImageResponse(
    (
      <div
        style={{
          width, height, display: "flex", flexDirection: "column", alignItems: "center",
          paddingTop: 72 + safe, paddingBottom: 56 + safe, fontFamily: "Pretendard", color: onPrimary,
          // 위→아래로 soft 색을 10%만 섞는다 (PRD S-06). 하단 고지 문구 대비를 유지한다.
          background: `linear-gradient(180deg, ${primary} 0%, ${mixHex(primary, profile.theme.soft, 0.1)} 100%)`,
        }}
      >
        <span style={{ fontSize: 48, fontWeight: 800, letterSpacing: 1 }}>TypeLog</span>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: 1, justifyContent: "center", gap: isStory ? 18 : 6 }}>
          <span style={{ fontSize: 36 }}>나의 유형은</span>
          <span style={{ fontSize: 180, fontWeight: 800, letterSpacing: 6, lineHeight: 1 }}>{profile.code}</span>
          <span style={{ fontSize: 64, fontWeight: 700 }}>{profile.nickname}</span>
          <img src={emblem} width={isStory ? 420 : 340} height={isStory ? 420 : 340} alt="" style={{ marginTop: 20, borderRadius: 100 }} />
          <div style={{ display: "flex", gap: 16, marginTop: 28 }}>
            {profile.keywords.map((k) => (
              <span key={k} style={{ fontSize: 40, padding: "10px 28px", borderRadius: 40, background: "rgba(255,255,255,0.18)" }}>{`#${k}`}</span>
            ))}
          </div>
          {axes && (
            <div style={{ display: "flex", flexWrap: "wrap", width: 900, justifyContent: "space-between", rowGap: 22, marginTop: 40 }}>
              {axes.map((a) => (
                <AxisBar key={a.axis} first={a.first} second={a.second} firstScore={a.firstScore} onPrimary={onPrimary} width={420} />
              ))}
            </div>
          )}
        </div>
        <span style={{ fontSize: 24, opacity: 0.95, color: onPrimary }}>{`${COPY.imageDisclaimer} · ${SITE_HOST}`}</span>
      </div>
    ),
    { width, height, fonts, headers },
  );
}
