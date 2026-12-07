// 정적 콘텐츠(문항·유형) 스키마 (PRD 3.2, 3.3). CI에서 content/ 전체를 이 스키마로 검증한다.

import { z } from "zod";
import { AXES, AXIS_POLES, POLES, QUESTIONS_PER_AXIS, QUESTIONS_PER_SET, TYPE_CODES, TYPE_GROUPS } from "../types";
import { contrastRatio } from "../contrast";

const hex = z.string().regex(/^#[0-9A-Fa-f]{6}$/, "HEX 색상(#RRGGBB)이어야 합니다");
const len = (min: number, max: number) => z.string().min(min).max(max);

export const OptionSchema = z.object({
  key: z.enum(["A", "B"]),
  label: len(1, 28),
  pole: z.enum(POLES),
});

export const QuestionSchema = z
  .object({
    id: z.string().regex(/^q\d{2}$/),
    order: z.number().int().min(1).max(QUESTIONS_PER_SET),
    axis: z.enum(AXES),
    text: len(1, 40),
    options: z.tuple([OptionSchema, OptionSchema]),
    illustration: z.string().startsWith("/"),
  })
  .superRefine((q, ctx) => {
    const [a, b] = q.options;
    const allowed = AXIS_POLES[q.axis] as readonly string[];
    if (a.key !== "A" || b.key !== "B") ctx.addIssue({ code: "custom", message: `${q.id}: 선택지 순서는 A, B` });
    if (!allowed.includes(a.pole) || !allowed.includes(b.pole) || a.pole === b.pole) {
      ctx.addIssue({ code: "custom", message: `${q.id}: 두 pole은 ${q.axis}의 서로 다른 극이어야 합니다` });
    }
  });

export const QuestionSetSchema = z
  .object({
    questionSetVersion: z.string().regex(/^qs-v\d+$/),
    activeFrom: z.string().optional(),
    questions: z.array(QuestionSchema).length(QUESTIONS_PER_SET),
  })
  .superRefine((set, ctx) => {
    const orders = new Set(set.questions.map((q) => q.order));
    if (orders.size !== QUESTIONS_PER_SET) ctx.addIssue({ code: "custom", message: "order 1~12 중복 없음" });
    for (const axis of AXES) {
      const n = set.questions.filter((q) => q.axis === axis).length;
      if (n !== QUESTIONS_PER_AXIS) ctx.addIssue({ code: "custom", message: `${axis} 문항이 ${n}개` });
    }
  });

export const TypeProfileSchema = z
  .object({
    code: z.enum(TYPE_CODES),
    nickname: len(4, 10),
    tagline: len(20, 40),
    keywords: z.tuple([len(2, 6), len(2, 6), len(2, 6)]),
    group: z.enum(TYPE_GROUPS),
    summary: len(120, 200),
    traits: z.array(z.object({ title: len(1, 15), body: len(60, 120) })).min(3).max(5),
    strengths: z.array(len(15, 40)).length(4),
    weaknesses: z.array(len(15, 40)).length(4),
    careers: z.array(z.object({ name: len(1, 12), reason: len(1, 30) })).length(6),
    goodMatches: z.array(z.object({ code: z.enum(TYPE_CODES), reason: len(1, 40) })).length(2),
    growthTips: z.array(len(20, 50)).length(3),
    theme: z.object({ primary: hex, soft: hex, onPrimary: hex }),
    illustration: z.object({ src: z.string().startsWith("/"), alt: z.string().min(1) }),
    seo: z.object({ title: len(1, 30), description: len(80, 120) }),
    contentVersion: z.string().regex(/^tc-v\d+$/),
  })
  .superRefine((t, ctx) => {
    if (t.goodMatches.some((m) => m.code === t.code)) {
      ctx.addIssue({ code: "custom", message: `${t.code}: goodMatches에 자기 자신 포함` });
    }
    const ratio = contrastRatio(t.theme.primary, t.theme.onPrimary);
    if (ratio < 4.5) {
      ctx.addIssue({ code: "custom", message: `${t.code}: onPrimary 대비 ${ratio.toFixed(2)}:1 (4.5:1 미만)` });
    }
    if (/MBTI/i.test(t.seo.title)) ctx.addIssue({ code: "custom", message: `${t.code}: seo.title에 MBTI 사용 금지` });
  });

export type Question = z.infer<typeof QuestionSchema>;
export type QuestionSet = z.infer<typeof QuestionSetSchema>;
export type TypeProfile = z.infer<typeof TypeProfileSchema>;
