// 클라이언트 번들용 콘텐츠 접근. /test 번들 예산(120KB) 때문에 문항만 정적으로 포함하고
// 유형 콘텐츠는 필요할 때 동적으로 불러온다.

import type { QuestionSet, TypeProfile } from "@core/schemas/content";
import type { TypeCode } from "@core/types";
import qsV1 from "@/content/questions/qs-v1.json";

export const CURRENT_QUESTION_SET_VERSION = "qs-v1";
// 서버(lib/content.ts)와 CI에서 Zod 검증을 거친 JSON이므로 클라이언트에서는 재검증하지 않는다(번들 절약).
export const currentQuestionSet = qsV1 as QuestionSet;

export async function loadTypeProfile(code: TypeCode): Promise<TypeProfile> {
  const mod = (await import(`@/content/types/${code}.json`)) as { default: TypeProfile };
  return mod.default;
}
