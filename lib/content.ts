// 정적 콘텐츠 로더. 문항·유형 콘텐츠는 content/ JSON에만 존재한다.
// 모듈 로드 시 Zod로 검증하므로 스키마 위반 콘텐츠는 빌드 단계에서 실패한다.

import { QuestionSetSchema, TypeProfileSchema, type QuestionSet, type TypeProfile } from "@core/schemas/content";
import { TYPE_CODES, type TypeCode } from "@core/types";
import qsV1 from "@/content/questions/qs-v1.json";
import ESTJ from "@/content/types/ESTJ.json";
import ESTP from "@/content/types/ESTP.json";
import ESFJ from "@/content/types/ESFJ.json";
import ESFP from "@/content/types/ESFP.json";
import ENTJ from "@/content/types/ENTJ.json";
import ENTP from "@/content/types/ENTP.json";
import ENFJ from "@/content/types/ENFJ.json";
import ENFP from "@/content/types/ENFP.json";
import ISTJ from "@/content/types/ISTJ.json";
import ISTP from "@/content/types/ISTP.json";
import ISFJ from "@/content/types/ISFJ.json";
import ISFP from "@/content/types/ISFP.json";
import INTJ from "@/content/types/INTJ.json";
import INTP from "@/content/types/INTP.json";
import INFJ from "@/content/types/INFJ.json";
import INFP from "@/content/types/INFP.json";

/** 서버가 받아들이는 문항 세트 버전 목록. 새 버전은 여기에 추가하고 기존 파일은 수정하지 않는다. */
const QUESTION_SETS: Record<string, QuestionSet> = {
  "qs-v1": QuestionSetSchema.parse(qsV1),
};
export { CURRENT_QUESTION_SET_VERSION } from "./content-client";
import { CURRENT_QUESTION_SET_VERSION } from "./content-client";

export function getQuestionSet(version: string): QuestionSet | undefined {
  return QUESTION_SETS[version];
}
export function getCurrentQuestionSet(): QuestionSet {
  return QUESTION_SETS[CURRENT_QUESTION_SET_VERSION]!;
}

const RAW_TYPES = { ESTJ, ESTP, ESFJ, ESFP, ENTJ, ENTP, ENFJ, ENFP, ISTJ, ISTP, ISFJ, ISFP, INTJ, INTP, INFJ, INFP };
const TYPES = Object.fromEntries(
  TYPE_CODES.map((code) => [code, TypeProfileSchema.parse(RAW_TYPES[code])]),
) as Record<TypeCode, TypeProfile>;

export function getTypeProfile(code: TypeCode): TypeProfile {
  return TYPES[code];
}
/** 코드 알파벳순 */
export function getAllTypes(): TypeProfile[] {
  return [...TYPE_CODES].sort().map((c) => TYPES[c]);
}

export { GROUP_LABELS } from "./groups";
