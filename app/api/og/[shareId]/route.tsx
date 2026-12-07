// GET /api/og/{shareId}?format=feed|story|og — 결과 이미지 PNG (PRD F-08)
// PRD는 Edge 런타임을 제시하지만, 결과 조회가 DB(Node 드라이버)에 의존하므로 Node 런타임에서 생성하고
// 같은 효과(CDN 캐시 30일)를 Cache-Control로 얻는다.

import { IMAGE_FORMATS, SHARE_ID_RE } from "@core/schemas/api";
import { getTypeProfile } from "@/lib/content";
import { apiError } from "@/lib/server/api";
import { findResult } from "@/lib/server/results";
import { renderResultImage, type OgFormat } from "@/lib/server/og-render";
import { reportServerError } from "@/lib/server/monitoring";

export const runtime = "nodejs";

export async function GET(req: Request, { params }: { params: Promise<{ shareId: string }> }) {
  const { shareId } = await params;
  if (!SHARE_ID_RE.test(shareId)) return apiError(404, "NOT_FOUND", "결과를 찾을 수 없어요.");
  const raw = new URL(req.url).searchParams.get("format") ?? "og";
  const format: OgFormat = (IMAGE_FORMATS as readonly string[]).includes(raw) ? (raw as OgFormat) : "og";

  const found = await findResult(shareId);
  if (!found) return apiError(404, "NOT_FOUND", "결과를 찾을 수 없어요.");
  try {
    return await renderResultImage({ profile: getTypeProfile(found.typeCode), scores: found.scores, format });
  } catch (e) {
    reportServerError("og.render", e, { format });
    return apiError(500, "INTERNAL", "이미지를 만들지 못했어요.");
  }
}
