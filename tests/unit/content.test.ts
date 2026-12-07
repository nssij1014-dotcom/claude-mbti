import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { QuestionSetSchema, TypeProfileSchema } from "@core/schemas/content";
import { TYPE_CODES } from "@core/types";
import { contrastRatio } from "@core/contrast";

const root = join(__dirname, "../../content");
const readJson = (p: string) => JSON.parse(readFileSync(p, "utf8")) as unknown;

function issues(result: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }) {
  return result.success ? [] : result.error!.issues.map((i) => `${i.path.join(".")}: ${i.message}`);
}

describe("문항 세트", () => {
  for (const file of readdirSync(join(root, "questions"))) {
    it(`${file} 스키마`, () => {
      expect(issues(QuestionSetSchema.safeParse(readJson(join(root, "questions", file))))).toEqual([]);
    });
  }
});

describe("16유형 콘텐츠", () => {
  const files = readdirSync(join(root, "types"));
  it("16개 유형이 모두 있다", () => {
    expect(files.map((f) => f.replace(".json", "")).sort()).toEqual([...TYPE_CODES].sort());
  });
  for (const file of files) {
    it(`${file} 스키마`, () => {
      const data = readJson(join(root, "types", file));
      expect(issues(TypeProfileSchema.safeParse(data))).toEqual([]);
      expect((data as { code: string }).code).toBe(file.replace(".json", ""));
    });
  }
  it("별칭이 서로 겹치지 않는다", () => {
    const nicknames = files.map((f) => (readJson(join(root, "types", f)) as { nickname: string }).nickname);
    expect(new Set(nicknames).size).toBe(16);
  });
});

describe("디자인 토큰 대비 (PRD 5.2)", () => {
  const css = readFileSync(join(__dirname, "../../app/globals.css"), "utf8");
  const token = (name: string) => {
    const m = css.match(new RegExp(`--color-${name}:\\s*(#[0-9A-Fa-f]{6})`));
    if (!m) throw new Error(`토큰 없음: ${name}`);
    return m[1]!;
  };
  it.each([
    ["primary", "bg", 4.5],
    ["fg", "bg", 4.5],
    ["fg-muted", "bg", 4.5],
    ["fg-muted", "bg-subtle", 4.5],
    ["error", "bg", 4.5],
    ["info", "info-bg", 4.5],
    ["success", "bg", 4.5],
    ["line-strong", "bg", 3],
    ["focus", "bg", 3],
    // 옐로우는 면으로만 쓰고 그 위 글자는 잉크 (PRD 5.2)
    ["fg", "accent", 4.5],
    ["fg", "accent-hover", 4.5],
    ["fg", "primary-soft", 4.5],
    ["focus", "accent", 3],
    ["accent", "fg", 4.5],
    ["warn", "warn-bg", 4.5],
    ["toast-success", "fg", 4.5],
    ["toast-error", "fg", 4.5],
    ["toast-info", "fg", 4.5],
  ])("%s on %s ≥ %d:1", (fg, bg, min) => {
    expect(contrastRatio(token(fg), token(bg))).toBeGreaterThanOrEqual(min);
  });
});
