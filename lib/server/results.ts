import "server-only";
// 결과 저장·조회 (PRD F-05, F-13, 7.3). DB ↔ API 필드 변환은 여기서만 한다.

import { and, eq, gte, isNull, sql } from "drizzle-orm";
import { customAlphabet } from "nanoid";
import { decideCounted } from "@core/counting";
import { fromFirstPoleScores, judge, toFirstPoleScores, type JudgeResult, type Scores } from "@core/judge";
import type { SubmitResultRequest } from "@core/schemas/api";
import type { TypeCode } from "@core/types";
import { testResults, shareEvents } from "@/db/schema";
import { getQuestionSet } from "@/lib/content";
import { getDb } from "./db";

const newShareId = customAlphabet("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz", 8);

export class UnsupportedVersionError extends Error {}

export type StoredResult = {
  shareId: string;
  typeCode: TypeCode;
  scores: Scores;
  createdAt: string;
  anonId: string;
};

export async function createResult(
  input: SubmitResultRequest,
  meta: { ipHash: string | null; deviceClass: string; inApp: string; clientTypeCode?: string },
): Promise<{ shareId: string; judged: JudgeResult; counted: boolean; mismatch: boolean }> {
  const questionSet = getQuestionSet(input.questionSetVersion);
  if (!questionSet) throw new UnsupportedVersionError(input.questionSetVersion);

  // 클라이언트 판정을 믿지 않고 서버가 재계산한다. InvalidAnswersError는 호출자가 422로 처리.
  const judged = judge(questionSet, input.answers);
  const mismatch = !!meta.clientTypeCode && meta.clientTypeCode !== judged.typeCode;

  const db = await getDb();
  const now = Date.now();
  const dayAgo = new Date(now - 24 * 3600_000);
  const hourAgo = new Date(now - 3600_000);

  const [anonRow] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(testResults)
    .where(and(eq(testResults.anonId, input.anonId), eq(testResults.counted, true), gte(testResults.createdAt, dayAgo)));
  const [ipRow] = meta.ipHash
    ? await db
        .select({ n: sql<number>`count(*)::int` })
        .from(testResults)
        .where(and(eq(testResults.ipHash, meta.ipHash), eq(testResults.counted, true), gte(testResults.createdAt, hourAgo)))
    : [{ n: 0 }];

  const decision = decideCounted({
    durationMs: input.durationMs,
    anonCountedWithin24h: (anonRow?.n ?? 0) > 0,
    ipCountedLastHour: ipRow?.n ?? 0,
  });

  // 존재하지 않는 공유 ID를 참조하면 FK 오류가 나므로 확인 후 연결한다.
  let refShareId: string | null = null;
  if (input.ref) {
    const [ref] = await db.select({ id: testResults.shareId }).from(testResults).where(eq(testResults.shareId, input.ref.shareId));
    refShareId = ref?.id ?? null;
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    const shareId = newShareId();
    try {
      await db.insert(testResults).values({
        shareId,
        anonId: input.anonId,
        questionSetVersion: input.questionSetVersion,
        answers: input.answers.join(""),
        typeCode: judged.typeCode,
        ...toFirstPoleScores(judged.scores),
        durationMs: input.durationMs,
        counted: decision.counted,
        excludeReason: decision.excludeReason,
        refShareId,
        refChannel: refShareId ? (input.ref?.channel ?? null) : null,
        ipHash: meta.ipHash,
        deviceClass: meta.deviceClass,
        inApp: meta.inApp,
      });
      return { shareId, judged, counted: decision.counted, mismatch };
    } catch (e) {
      // share_id 충돌(62^8 공간이라 극히 드묾)만 재시도
      if (!/share_id|unique|duplicate/i.test(String((e as Error)?.message) + String((e as { cause?: Error })?.cause?.message))) throw e;
    }
  }
  throw new Error("공유 ID 생성 재시도 한도 초과");
}

export async function findResult(shareId: string): Promise<StoredResult | null> {
  const db = await getDb();
  const [row] = await db
    .select()
    .from(testResults)
    .where(and(eq(testResults.shareId, shareId), isNull(testResults.deletedAt)));
  if (!row) return null;
  return {
    shareId: row.shareId,
    typeCode: row.typeCode as TypeCode,
    scores: fromFirstPoleScores(row),
    createdAt: row.createdAt.toISOString(),
    anonId: row.anonId,
  };
}

export async function requestDeletion(shareId: string, anonId: string): Promise<"ok" | "forbidden" | "not_found"> {
  const found = await findResult(shareId);
  if (!found) return "not_found";
  if (found.anonId !== anonId) return "forbidden";
  const db = await getDb();
  await db.update(testResults).set({ deletedAt: new Date() }).where(eq(testResults.shareId, shareId));
  return "ok";
}

export async function recordShareEvent(shareId: string, action: string, channel: string) {
  const db = await getDb();
  const found = await findResult(shareId);
  if (!found) return false;
  await db.insert(shareEvents).values({ shareId, action, channel });
  return true;
}
