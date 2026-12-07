// User-Agent 기반 환경 판별. 클라이언트·서버 공용(순수 함수).

export type InApp = "kakao" | "instagram" | "facebook" | "naver" | "line" | "none";
export type DeviceClass = "mobile" | "tablet" | "desktop";

export function detectInApp(ua: string): InApp {
  if (/KAKAOTALK/i.test(ua)) return "kakao";
  if (/Instagram/i.test(ua)) return "instagram";
  if (/FBAN|FBAV|FB_IAB/i.test(ua)) return "facebook";
  if (/NAVER\(inapp/i.test(ua)) return "naver";
  if (/\bLine\//i.test(ua)) return "line";
  return "none";
}

export function detectDeviceClass(ua: string): DeviceClass {
  if (/iPad|Tablet|(Android(?!.*Mobile))/i.test(ua)) return "tablet";
  if (/Mobi|iPhone|Android/i.test(ua)) return "mobile";
  return "desktop";
}

export function isIOS(ua: string) {
  return /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && /Mobile/i.test(ua));
}
