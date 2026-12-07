import "server-only";
// 구글 로그인 (PRD 1.5 변경: 로그인은 선택 기능. 익명 이용 흐름은 그대로 둔다).
// 사용자 테이블 없이 JWT 세션 쿠키로만 상태를 유지한다. 서버 DB에 이메일·이름을 저장하지 않는다.
// AUTH_SECRET, AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET 이 모두 있어야 활성화된다.

import NextAuth, { type NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";

/** 구글 로그인에 필요한 환경 변수 3개(AUTH_SECRET, AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET)가 모두 있는지 나타낸다. */
export const authEnabled = Boolean(process.env.AUTH_SECRET && process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);

const config: NextAuthConfig = {
  providers: [Google],
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 30 },
  trustHost: true,
  callbacks: {
    /**
     * 브라우저(/api/auth/session)로 내보낼 세션 정보를 만든다.
     * 개인정보 최소 수집 원칙(CLAUDE.md 4.4, 7.5)에 따라 헤더 표시에 쓰는 이름만 남기고
     * 이메일·프로필 사진은 내보내지 않는다.
     */
    session({ session }) {
      return { ...session, user: { name: session.user?.name ?? null } };
    },
  },
};

/** Auth.js 인스턴스: 라우트 핸들러(handlers)와 서버용 세션 조회(auth)·로그인(signIn)·로그아웃(signOut) 함수. */
export const { handlers, auth, signIn, signOut } = NextAuth(config);
