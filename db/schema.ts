// DB 스키마 (PRD 7.1). 정적 콘텐츠(문항·유형)는 DB에 두지 않는다.

import { sql } from "drizzle-orm";
import {
  bigserial, boolean, char, check, index, integer, numeric, pgTable, primaryKey,
  smallint, timestamp, uuid, varchar, type AnyPgColumn,
} from "drizzle-orm/pg-core";

export const testResults = pgTable(
  "test_results",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    shareId: char("share_id", { length: 8 }).notNull().unique(),
    anonId: uuid("anon_id").notNull(),
    questionSetVersion: varchar("question_set_version", { length: 16 }).notNull(),
    answers: char("answers", { length: 12 }).notNull(),
    typeCode: char("type_code", { length: 4 }).notNull(),
    scoreE: smallint("score_e").notNull(),
    scoreS: smallint("score_s").notNull(),
    scoreT: smallint("score_t").notNull(),
    scoreJ: smallint("score_j").notNull(),
    durationMs: integer("duration_ms"),
    counted: boolean("counted").notNull().default(false),
    excludeReason: varchar("exclude_reason", { length: 32 }),
    refShareId: char("ref_share_id", { length: 8 }).references((): AnyPgColumn => testResults.shareId),
    refChannel: varchar("ref_channel", { length: 16 }),
    ipHash: char("ip_hash", { length: 64 }),
    deviceClass: varchar("device_class", { length: 8 }),
    inApp: varchar("in_app", { length: 16 }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => [
    index("test_results_anon_id_idx").on(t.anonId),
    index("test_results_type_code_idx").on(t.typeCode),
    index("test_results_created_at_idx").on(t.createdAt),
    index("test_results_ip_hash_idx").on(t.ipHash),
    check("share_id_format", sql`${t.shareId} ~ '^[A-Za-z0-9]{8}$'`),
    check("answers_format", sql`${t.answers} ~ '^[AB]{12}$'`),
    check("type_code_valid", sql`${t.typeCode} ~ '^[EI][SN][TF][JP]$'`),
    check("scores_range", sql`${t.scoreE} BETWEEN 0 AND 3 AND ${t.scoreS} BETWEEN 0 AND 3 AND ${t.scoreT} BETWEEN 0 AND 3 AND ${t.scoreJ} BETWEEN 0 AND 3`),
    check("duration_range", sql`${t.durationMs} IS NULL OR ${t.durationMs} BETWEEN 0 AND 3600000`),
  ],
);

export const typeStats = pgTable(
  "type_stats",
  {
    period: varchar("period", { length: 8 }).notNull(),
    typeCode: char("type_code", { length: 4 }).notNull(),
    count: integer("count").notNull(),
    ratio: numeric("ratio", { precision: 5, scale: 2, mode: "number" }).notNull(),
    rank: smallint("rank").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.period, t.typeCode] })],
);

export const axisStats = pgTable(
  "axis_stats",
  {
    period: varchar("period", { length: 8 }).notNull(),
    axis: char("axis", { length: 2 }).notNull(),
    firstPoleCount: integer("first_pole_count").notNull(),
    secondPoleCount: integer("second_pole_count").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.period, t.axis] })],
);

export const shareEvents = pgTable("share_events", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  shareId: char("share_id", { length: 8 }).notNull().references(() => testResults.shareId),
  action: varchar("action", { length: 16 }).notNull(),
  channel: varchar("channel", { length: 16 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
