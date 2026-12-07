// 클라이언트 번들용 경량 검사. /test 번들 예산(PRD 5.8: 120KB) 때문에 브라우저에서는 zod 대신 이 함수들을 쓴다.
// 서버 입력 검증은 계속 @core/schemas(zod)가 담당한다.

import { SHARE_CHANNELS, SHARE_ID_RE, type ShareChannel } from "@core/api-constants";
import { TYPE_CODES, type TypeCode } from "@core/types";

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;
export const isUuidV4 = (v: unknown): v is string => typeof v === "string" && UUID_V4.test(v);
export const isShareId = (v: unknown): v is string => typeof v === "string" && SHARE_ID_RE.test(v);
export const isTypeCodeValue = (v: unknown): v is TypeCode => typeof v === "string" && (TYPE_CODES as readonly string[]).includes(v);
export const isChannel = (v: unknown): v is ShareChannel => typeof v === "string" && (SHARE_CHANNELS as readonly string[]).includes(v);
export const isAnswers = (v: unknown): v is ("A" | "B")[] => Array.isArray(v) && v.length === 12 && v.every((a) => a === "A" || a === "B");
