"use client";
// 헤더 로그인 버튼. 랜딩·유형 페이지의 정적 생성(SSG)을 유지하려고 서버에서 세션을 읽지 않고,
// 브라우저에서 /api/auth/session 을 조회한다. next-auth/react 대신 직접 요청해 번들을 작게 유지한다.
// 로그인 설정이 없거나(404) 정적 배포(GitHub Pages)면 아무것도 그리지 않는다.

import { useEffect, useState } from "react";
import { cn } from "@/components/ui/cn";
import { COPY } from "@/lib/copy";
import { IS_STATIC_EXPORT } from "@/lib/deploy";
import { isObj } from "@/lib/guards";

type AuthState = { status: "loading" } | { status: "off" } | { status: "out" } | { status: "in"; name: string | null };

/**
 * 현재 로그인 상태를 조회한다.
 * 로그인 설정이 없거나 요청이 실패하면 "off", 세션이 없으면 "out", 있으면 "in"과 표시 이름을 돌려준다.
 */
async function readSession(): Promise<AuthState> {
  try {
    const res = await fetch("/api/auth/session", { cache: "no-store" });
    if (!res.ok) return { status: "off" };
    const body: unknown = await res.json();
    if (!isObj(body) || !isObj(body.user)) return { status: "out" };
    return { status: "in", name: typeof body.user.name === "string" ? body.user.name : null };
  } catch {
    return { status: "off" };
  }
}

/**
 * 구글 로그인 또는 로그아웃을 시작한다.
 * CSRF 토큰을 받아 숨은 폼을 만들고 POST로 제출해, Auth.js가 보내는 리디렉션을 브라우저가 그대로 따라가게 한다.
 * 끝나면 지금 보던 페이지(callbackUrl)로 돌아온다.
 */
async function postAuth(action: "signin/google" | "signout") {
  const res = await fetch("/api/auth/csrf", { cache: "no-store" });
  const body: unknown = await res.json();
  if (!isObj(body) || typeof body.csrfToken !== "string") throw new Error("csrf");
  const form = document.createElement("form");
  form.method = "POST";
  form.action = `/api/auth/${action}`;
  for (const [name, value] of [["csrfToken", body.csrfToken], ["callbackUrl", window.location.href]]) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = name!;
    input.value = value!;
    form.appendChild(input);
  }
  document.body.appendChild(form);
  form.submit();
}

/**
 * 헤더의 로그인 영역을 그린다. 로그아웃 상태면 '구글로 로그인' 버튼,
 * 로그인 상태면 이름과 '로그아웃' 버튼을 보여 주고, 확인 중에는 같은 크기의 빈 자리를 둔다.
 */
export function AuthButton({ className }: { className?: string }) {
  const [state, setState] = useState<AuthState>({ status: "loading" });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (IS_STATIC_EXPORT) return;
    void readSession().then(setState);
  }, []);

  if (IS_STATIC_EXPORT || state.status === "off") return null;

  /** 버튼을 비활성화하고 로그인·로그아웃을 시작한다. 실패하면 버튼을 다시 누를 수 있게 되돌린다. */
  const run = (action: "signin/google" | "signout") => {
    setBusy(true);
    postAuth(action).catch(() => setBusy(false));
  };
  const base = cn("inline-flex min-h-11 items-center gap-3 text-label font-bold", className);

  // 상태를 확인하는 동안 자리를 비워 두어 헤더가 흔들리지 않게 한다(CLS).
  if (state.status === "loading") return <span className={cn(base, "invisible")} aria-hidden="true">{COPY.signIn}</span>;

  if (state.status === "out") {
    return (
      <button type="button" className={cn(base, "ink-link")} disabled={busy} onClick={() => run("signin/google")}>
        {COPY.signIn}
      </button>
    );
  }

  return (
    <span className={base}>
      <span className="max-w-[10rem] truncate text-fg-muted">{state.name ?? COPY.signedInFallback}</span>
      <button type="button" className="ink-link" disabled={busy} onClick={() => run("signout")}>
        {COPY.signOut}
      </button>
    </span>
  );
}
