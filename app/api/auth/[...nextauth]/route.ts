// /api/auth/* — Auth.js 엔드포인트(로그인·콜백·세션·로그아웃). 설정이 없으면 404로 응답해 클라이언트가 로그인 버튼을 숨긴다.
import { apiError } from "@/lib/server/api";
import { authEnabled, handlers } from "@/lib/server/auth";

export const runtime = "nodejs";

/** 로그인 설정이 없을 때 모든 인증 요청에 404 NOT_FOUND로 응답한다. */
const disabled = () => apiError(404, "NOT_FOUND", "로그인을 사용할 수 없어요.");

/** GET /api/auth/* — 세션·CSRF 토큰 조회, 구글 로그인 콜백 처리. 설정이 없으면 404. */
export const GET = authEnabled ? handlers.GET : disabled;
/** POST /api/auth/* — 로그인 시작, 로그아웃. 설정이 없으면 404. */
export const POST = authEnabled ? handlers.POST : disabled;
