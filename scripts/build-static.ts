// GitHub Pages용 정적 빌드. 정적 호스팅에서 동작할 수 없는 서버 전용 라우트를 빼고
// 정적 빌드 전용 라우트(static-export/app, 예: 미리 만드는 결과 이미지)를 더한 사본을
// 임시 폴더에 만들어 `output: "export"`로 빌드하고, 결과물을 out/ 으로 가져온다.
// 작업 트리는 건드리지 않으므로 개발 서버를 켜 둔 채로 실행해도 된다.
//   PAGES_BASE_PATH=/claude-mbti npm run build:static

import { spawnSync } from "node:child_process";
import { cpSync, existsSync, lstatSync, mkdtempSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const root = process.cwd();

// 서버(API·DB·미들웨어)가 필요해 정적 export에 넣을 수 없는 경로
const SERVER_ONLY = [
  "app/api",
  "middleware.ts",
  "app/(site)/result",
  "app/(site)/stats",
  "app/(site)/types/[code]/opengraph-image.tsx",
];
// 빌드에 필요 없는 산출물·데이터는 복사하지 않는다.
const SKIP = new Set([".git", "node_modules", ".next", ".data", "out", "playwright-report", "test-results"]);

const work = mkdtempSync(path.join(os.tmpdir(), "typelog-static-"));
let status = 1;
try {
  cpSync(root, work, {
    recursive: true,
    filter: (src) => path.relative(root, src).split(path.sep)[0] === "" || !SKIP.has(path.relative(root, src).split(path.sep)[0]!),
  });
  // 의존성은 다시 설치하지 않고 원본을 연결한다.
  symlinkSync(path.join(root, "node_modules"), path.join(work, "node_modules"), "junction");
  for (const rel of SERVER_ONLY) rmSync(path.join(work, rel), { recursive: true, force: true });
  cpSync(path.join(root, "static-export", "app"), path.join(work, "app"), { recursive: true });

  const result = spawnSync("npx", ["next", "build"], {
    cwd: work,
    stdio: "inherit",
    shell: process.platform === "win32",
    env: { ...process.env, STATIC_EXPORT: "1" },
  });
  status = result.status ?? 1;

  if (status === 0) {
    const out = path.join(root, "out");
    rmSync(out, { recursive: true, force: true });
    cpSync(path.join(work, "out"), out, { recursive: true });
    writeFileSync(path.join(out, ".nojekyll"), "");
    console.log(`\n정적 사이트를 ${out} 에 만들었어요.`);
  }
} finally {
  // node_modules 연결은 링크만 끊는다. 끊지 못하면 원본이 지워질 수 있으므로 임시 폴더를 남긴다.
  const link = path.join(work, "node_modules");
  let unlinked = true;
  try {
    if (existsSync(link) && lstatSync(link).isSymbolicLink()) unlinkSync(link);
  } catch {
    unlinked = false;
  }
  if (unlinked && !existsSync(link)) rmSync(work, { recursive: true, force: true });
  else console.warn(`임시 빌드 폴더를 지우지 못했어요: ${work}`);
}

process.exit(status);
