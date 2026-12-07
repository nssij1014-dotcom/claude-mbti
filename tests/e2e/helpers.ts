import { expect, type Page } from "@playwright/test";

/** 현재 문항에서 선택지를 고르고 다음 문항(또는 결과)으로 넘어갈 때까지 기다린다. */
export async function answer(page: Page, choice: "A" | "B") {
  const before = page.url();
  const q = Number(new URL(before).searchParams.get("q"));
  await page.getByRole("radio").nth(choice === "A" ? 0 : 1).click();
  if (q < 12) await expect(page).toHaveURL(new RegExp(`q=${q + 1}`));
}

export async function startTest(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "테스트 시작하기" }).first().click();
  await expect(page).toHaveURL(/\/test\?q=1/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}

export async function completeTest(page: Page, answers: ("A" | "B")[]) {
  for (const a of answers) await answer(page, a);
  await expect(page).toHaveURL(/\/result\/[A-Za-z0-9]{8}$/, { timeout: 15_000 });
}
