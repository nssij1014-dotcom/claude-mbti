// 배포 형태 구분. GitHub Pages용 정적 빌드(scripts/build-static.ts)에서는 서버(API·DB)가 없으므로
// 결과 저장·공유 링크·통계를 끄고, 저장소 하위 경로(basePath)를 직접 붙여야 하는 URL에 base를 붙인다.

export const IS_STATIC_EXPORT = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** next/link·router가 처리하지 않는 경로(<img src>, history API)에 basePath를 붙인다. */
export function withBase(path: string): string {
  return path.startsWith("/") ? `${BASE_PATH}${path}` : path;
}
