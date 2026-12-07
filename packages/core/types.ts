// 도메인 기본 타입과 상수. 클라이언트·서버 공용이므로 순수 값만 둔다.

export const AXES = ["EI", "SN", "TF", "JP"] as const;
export type Axis = (typeof AXES)[number];

export const POLES = ["E", "I", "S", "N", "T", "F", "J", "P"] as const;
export type Pole = (typeof POLES)[number];

/** 지표별 [첫 번째 극, 두 번째 극]. DB의 score_e/s/t/j는 첫 번째 극 득점이다. */
export const AXIS_POLES = {
  EI: ["E", "I"],
  SN: ["S", "N"],
  TF: ["T", "F"],
  JP: ["J", "P"],
} as const satisfies Record<Axis, readonly [Pole, Pole]>;

export const ANSWER_KEYS = ["A", "B"] as const;
export type Answer = (typeof ANSWER_KEYS)[number];

export const TYPE_CODES = [
  "ESTJ", "ESTP", "ESFJ", "ESFP", "ENTJ", "ENTP", "ENFJ", "ENFP",
  "ISTJ", "ISTP", "ISFJ", "ISFP", "INTJ", "INTP", "INFJ", "INFP",
] as const;
export type TypeCode = (typeof TYPE_CODES)[number];

export const TYPE_GROUPS = ["NT", "NF", "SJ", "SP"] as const;
export type TypeGroup = (typeof TYPE_GROUPS)[number];

export const QUESTIONS_PER_SET = 12;
export const QUESTIONS_PER_AXIS = 3;

export function isTypeCode(value: string): value is TypeCode {
  return (TYPE_CODES as readonly string[]).includes(value);
}

/** 유형 코드의 그룹(NT/NF/SJ/SP). */
export function groupOf(code: TypeCode): TypeGroup {
  const n = code[1] === "N";
  if (n) return code[2] === "T" ? "NT" : "NF";
  return code[3] === "J" ? "SJ" : "SP";
}
