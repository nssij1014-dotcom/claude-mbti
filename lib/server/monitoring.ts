import "server-only";
// 서버 오류 보고. Sentry 연동 시 이 함수 내부만 교체한다.
// anonId, IP, 응답 원문 같은 식별 가능 정보는 context에 넣지 않는다.

export function reportServerError(tag: string, error: unknown, context?: Record<string, string | number | boolean>) {
  console.error(`[typelog:${tag}]`, error instanceof Error ? error.message : error, context ?? {});
}
