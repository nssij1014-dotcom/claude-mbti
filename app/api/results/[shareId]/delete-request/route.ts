// POST /api/results/{shareId}/delete-request — 본인 결과 삭제 요청 (PRD 7.3, Should)

import { NextResponse } from "next/server";
import { DeleteRequestSchema, SHARE_ID_RE } from "@core/schemas/api";
import { apiError, readJson, validationError } from "@/lib/server/api";
import { requestDeletion } from "@/lib/server/results";

export const runtime = "nodejs";

export async function POST(req: Request, { params }: { params: Promise<{ shareId: string }> }) {
  const { shareId } = await params;
  if (!SHARE_ID_RE.test(shareId)) return apiError(404, "NOT_FOUND", "결과를 찾을 수 없어요.");
  const parsed = DeleteRequestSchema.safeParse(await readJson(req));
  if (!parsed.success) return validationError(parsed.error);

  const outcome = await requestDeletion(shareId, parsed.data.anonId);
  if (outcome === "not_found") return apiError(404, "NOT_FOUND", "결과를 찾을 수 없어요.");
  if (outcome === "forbidden") return apiError(403, "FORBIDDEN", "본인 결과만 삭제할 수 있어요.");
  return new NextResponse(null, { status: 202 });
}
