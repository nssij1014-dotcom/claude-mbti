"use client";
// Kakao JS SDK 지연 로드 (PRD 5.8: 공유 시트를 열 때 로드). 키가 없거나 로드 실패 시 null.

type KakaoSDK = {
  isInitialized: () => boolean;
  init: (key: string) => void;
  Share: { sendDefault: (opts: unknown) => void };
};
declare global {
  interface Window {
    Kakao?: KakaoSDK;
  }
}

const KEY = process.env.NEXT_PUBLIC_KAKAO_JS_KEY;
let loading: Promise<KakaoSDK | null> | null = null;

export const kakaoConfigured = Boolean(KEY);

export function loadKakao(): Promise<KakaoSDK | null> {
  if (!KEY) return Promise.resolve(null);
  loading ??= new Promise<KakaoSDK | null>((resolve) => {
    if (window.Kakao) return resolve(window.Kakao);
    const s = document.createElement("script");
    s.src = "https://t1.kakaocdn.net/kakao_js_sdk/2.7.4/kakao.min.js";
    s.async = true;
    s.crossOrigin = "anonymous";
    s.onload = () => resolve(window.Kakao ?? null);
    s.onerror = () => resolve(null);
    document.head.appendChild(s);
  }).then((k) => {
    if (k && !k.isInitialized()) k.init(KEY);
    if (!k) loading = null;
    return k;
  });
  return loading;
}
