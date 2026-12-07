import { expect, test } from "@playwright/test";

test("키보드만으로 테스트를 완주할 수 있다(Tab·Space, 단축키 1/2)", async ({ page }) => {
  await page.goto("/test");
  await expect(page).toHaveURL(/q=1/);
  // 문항 전환 시 질문 제목으로 포커스가 이동한다
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  // Q1: Tab으로 선택지에 이동 → 화살표로 B → Space로 선택
  await page.keyboard.press("Tab");
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("radio").nth(1)).toBeFocused();
  await page.keyboard.press("Space");
  await expect(page).toHaveURL(/q=2/);
  for (let q = 2; q <= 12; q++) {
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
    await page.keyboard.press(q % 2 ? "2" : "1");
    if (q < 12) await expect(page).toHaveURL(new RegExp(`q=${q + 1}`));
  }
  await expect(page).toHaveURL(/\/result\//, { timeout: 15_000 });
});

test("단축키 끄기 토글을 켜면 A/B 키가 동작하지 않는다", async ({ page }) => {
  await page.goto("/test");
  await page.getByRole("button", { name: "단축키 끄기" }).click();
  await page.keyboard.press("a");
  await page.waitForTimeout(700);
  await expect(page).toHaveURL(/q=1/);
});
