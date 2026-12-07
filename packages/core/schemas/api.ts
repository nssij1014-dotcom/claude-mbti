// API 요청/응답 스키마 (PRD 5.6, 7.3).

import { z } from "zod";
import { ANSWER_KEYS, QUESTIONS_PER_SET, TYPE_CODES } from "../types";

import { SHARE_CHANNELS, SHARE_ID_RE, STATS_PERIODS } from "../api-constants";
export * from "../api-constants";

export const ShareIdSchema = z.string().regex(SHARE_ID_RE);

export const SubmitResultRequestSchema = z.object({
  questionSetVersion: z.string().min(1).max(16),
  answers: z.array(z.enum(ANSWER_KEYS)).length(QUESTIONS_PER_SET),
  anonId: z.uuidv4(),
  durationMs: z.number().int().min(0).max(3_600_000),
  ref: z.object({ shareId: ShareIdSchema, channel: z.enum(SHARE_CHANNELS) }).optional(),
});
export type SubmitResultRequest = z.infer<typeof SubmitResultRequestSchema>;

const ScoresSchema = z.object({
  E: z.number(), I: z.number(), S: z.number(), N: z.number(),
  T: z.number(), F: z.number(), J: z.number(), P: z.number(),
});

export const SubmitResultResponseSchema = z.object({
  shareId: ShareIdSchema,
  typeCode: z.enum(TYPE_CODES),
  scores: ScoresSchema,
  counted: z.boolean(),
});
export type SubmitResultResponse = z.infer<typeof SubmitResultResponseSchema>;

export const ResultResponseSchema = z.object({
  shareId: ShareIdSchema,
  typeCode: z.enum(TYPE_CODES),
  scores: ScoresSchema,
  createdAt: z.string(),
  isOwner: z.boolean(),
});
export type ResultResponse = z.infer<typeof ResultResponseSchema>;


export const StatsResponseSchema = z.object({
  period: z.enum(STATS_PERIODS),
  total: z.number().int(),
  updatedAt: z.string().nullable(),
  minSampleMet: z.boolean(),
  types: z.array(z.object({ code: z.enum(TYPE_CODES), count: z.number(), ratio: z.number(), rank: z.number() })),
  axes: z.array(z.object({ axis: z.enum(["EI", "SN", "TF", "JP"]), first: z.number(), second: z.number() })),
});
export type StatsResponse = z.infer<typeof StatsResponseSchema>;

export const ShareEventRequestSchema = z.object({
  shareId: ShareIdSchema,
  action: z.enum(["share", "image_save"]),
  channel: z.enum(["kakao", "x", "link", "webshare", "feed", "story"]),
});

export const DeleteRequestSchema = z.object({ anonId: z.uuidv4() });

export const ERROR_CODES = {
  VALIDATION_ERROR: "VALIDATION_ERROR",
  INVALID_ANSWERS: "INVALID_ANSWERS",
  NOT_FOUND: "NOT_FOUND",
  RATE_LIMITED: "RATE_LIMITED",
  FORBIDDEN: "FORBIDDEN",
  INTERNAL: "INTERNAL",
} as const;
export type ErrorCode = keyof typeof ERROR_CODES;
export type ApiError = { error: { code: ErrorCode; message: string; firstMissingIndex?: number } };
