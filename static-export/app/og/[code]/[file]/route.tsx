// GitHub Pages 정적 빌드 전용 라우트(scripts/build-static.ts가 app/ 아래로 복사한다). 기본 빌드(Vercel)에는 포함되지 않는다.
// 서버가 없으므로 결과 이미지를 빌드 시점에 유형별로 미리 만든다: /og/{CODE}/{feed|story|og}.png (16유형 × 3 = 48장)
// 응답 점수를 알 수 없어 지표 막대는 빠지고 유형 정보만 들어간다.

import { IMAGE_FORMATS } from "@core/api-constants";
import { TYPE_CODES, type TypeCode } from "@core/types";
import { getTypeProfile } from "@/lib/content";
import { renderResultImage, type OgFormat } from "@/lib/server/og-render";

export const dynamic = "force-static";
export const dynamicParams = false;

const FORMATS: OgFormat[] = [...IMAGE_FORMATS, "og"];

export function generateStaticParams() {
  return TYPE_CODES.flatMap((code) => FORMATS.map((f) => ({ code, file: `${f}.png` })));
}

export async function GET(_req: Request, { params }: { params: Promise<{ code: string; file: string }> }) {
  const { code, file } = await params;
  const format = file.replace(/\.png$/, "") as OgFormat;
  if (!(TYPE_CODES as readonly string[]).includes(code) || !FORMATS.includes(format)) return new Response("Not found", { status: 404 });
  return renderResultImage({ profile: getTypeProfile(code as TypeCode), scores: null, format });
}
