import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = ["/", "/test", "/stats", "/types", "/types/INTJ", "/about", "/privacy", "/없는-페이지"];

for (const path of PAGES) {
  test(`axe WCAG 2.2 AA 위반 없음: ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  });
}

test("결과 페이지도 axe 위반 없음(친구 모드)", async ({ page, request }) => {
  const res = await request.post("/api/results", {
    data: { questionSetVersion: "qs-v1", answers: Array(12).fill("A"), anonId: crypto.randomUUID(), durationMs: 30000 },
  });
  const { shareId } = await res.json();
  await page.goto(`/result/${shareId}`);
  await page.waitForLoadState("networkidle");
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(results.violations.map((v) => v.id)).toEqual([]);
});

test("모든 공개 페이지 푸터에 비공식·상표 고지가 있다 (PRD 1.8)", async ({ page }) => {
  for (const path of ["/", "/stats", "/types", "/types/ENFP", "/about", "/privacy"]) {
    await page.goto(path);
    await expect(page.locator("#site-footer")).toContainText("MBTI® 공식 검사가 아닌 비공식 성격 유형 테스트");
  }
});

test("<title>이 MBTI로 시작하지 않는다 (PRD 1.8 L-01)", async ({ page }) => {
  for (const path of ["/", "/stats", "/types", "/types/INTJ"]) {
    await page.goto(path);
    expect(await page.title()).not.toMatch(/^MBTI/i);
  }
});
