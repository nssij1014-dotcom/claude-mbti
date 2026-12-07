import "server-only";
// DB 연결. DATABASE_URL이 있으면 Postgres(postgres-js), 없으면 로컬 내장 Postgres(PGlite)를 쓴다.
// PGlite는 로컬 개발·E2E 전용이며 첫 연결 시 마이그레이션을 적용한다.

import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "@/db/schema";

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

const globalForDb = globalThis as unknown as { __typelogDb?: Promise<Db> };

async function connect(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { default: postgres } = await import("postgres");
    const { drizzle } = await import("drizzle-orm/postgres-js");
    // 서버리스 환경: 함수 인스턴스당 커넥션 1개, 풀러(PgBouncer) 호환을 위해 prepare 비활성
    const client = postgres(url, { max: 1, prepare: false });
    return drizzle(client, { schema }) as unknown as Db;
  }

  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const { mkdir } = await import("node:fs/promises");
  const dataDir = process.env.PGLITE_DIR ?? ".data/pglite";
  await mkdir(dataDir, { recursive: true });
  const client = new PGlite(dataDir);
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: "db/migrations" });
  return db as unknown as Db;
}

/** 프로세스당 하나의 연결을 재사용한다(개발 서버 HMR에서도 유지). */
export function getDb(): Promise<Db> {
  globalForDb.__typelogDb ??= connect().catch((e) => {
    globalForDb.__typelogDb = undefined;
    throw e;
  });
  return globalForDb.__typelogDb;
}
