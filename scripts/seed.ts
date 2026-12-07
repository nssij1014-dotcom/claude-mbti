// 로컬 개발용 시드: 통계 화면(최소 표본 1,000건)을 확인할 수 있도록 가짜 결과를 PGlite에 넣는다.
// 사용: npm run db:seed [건수]  — 개발 서버를 끈 상태에서 실행한다(PGlite는 한 프로세스만 접근 가능).
// 운영 DB(DATABASE_URL)에는 실행하지 않는다.

import { mkdir } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { customAlphabet } from "nanoid";
import { judge, toFirstPoleScores } from "../packages/core/judge";
import { testResults } from "../db/schema";
import { getCurrentQuestionSet } from "../lib/content";

if (process.env.DATABASE_URL) throw new Error("시드는 로컬 PGlite 전용입니다. DATABASE_URL을 비우고 실행하세요.");

const count = Number(process.argv[2] ?? 3000);
const dir = process.env.PGLITE_DIR ?? ".data/pglite";
await mkdir(dir, { recursive: true });
const client = new PGlite(dir);
const db = drizzle(client);
await migrate(db, { migrationsFolder: "db/migrations" });

const qs = getCurrentQuestionSet();
const shareId = customAlphabet("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz", 8);
// 문항별 A 선택 확률을 조금씩 다르게 줘서 분포가 고르지 않게 만든다
const pA = qs.questions.map((_, i) => 0.35 + ((i * 37) % 30) / 100);

const rows = Array.from({ length: count }, () => {
  const answers = pA.map((p) => (Math.random() < p ? "A" : "B")) as ("A" | "B")[];
  const r = judge(qs, answers);
  return {
    shareId: shareId(),
    anonId: randomUUID(),
    questionSetVersion: qs.questionSetVersion,
    answers: answers.join(""),
    typeCode: r.typeCode,
    ...toFirstPoleScores(r.scores),
    durationMs: 40_000 + Math.floor(Math.random() * 120_000),
    counted: true,
    deviceClass: "mobile",
    inApp: "none",
    createdAt: new Date(Date.now() - Math.random() * 30 * 86400_000),
  };
});

for (let i = 0; i < rows.length; i += 500) await db.insert(testResults).values(rows.slice(i, i + 500));
// 다음 조회 때 통계를 다시 집계하도록 스냅샷을 비운다
await client.exec("DELETE FROM type_stats; DELETE FROM axis_stats;");
await client.close();
console.log(`시드 ${count}건 완료`);
