import { expect, test } from "@playwright/test";
import { answer, completeTest, startTest } from "./helpers";

test("12문항을 모두 A로 답하면 ESTP 결과 페이지(본인 모드)로 이동한다", async ({ page }) => {
  await startTest(page);
  await completeTest(page, Array(12).fill("A"));
  await expect(page.getByRole("heading", { level: 1 })).toContainText("E S T P");
  await expect(page.getByRole("button", { name: "이미지 저장" }).first()).toBeVisible();
  await expect(page.getByText("12문항 기반의 비공식 테스트 결과로")).toBeVisible();
  // 결과 URL은 replace 이동이라 뒤로가기 시 Q12가 아니라 이전 페이지(랜딩)로 간다
  await page.goBack();
  await expect(page).not.toHaveURL(/\/test/);
});

test("프로그레스 바는 응답 수 기준이고 이전으로 가도 줄지 않는다", async ({ page }) => {
  await startTest(page);
  const bar = page.getByRole("progressbar");
  await expect(bar).toHaveAttribute("aria-valuenow", "0");
  for (let i = 0; i < 4; i++) await answer(page, "A");
  await expect(page.getByText("5 / 12")).toBeVisible();
  await expect(bar).toHaveAttribute("aria-valuenow", "4");
  await expect(bar).toContainText("33%");
  await page.getByRole("button", { name: "이전" }).click();
  await expect(page).toHaveURL(/q=4/);
  await expect(bar).toHaveAttribute("aria-valuenow", "4");
});

test("이전 문항으로 돌아가면 기존 선택이 유지되고, 브라우저 뒤로가기도 직전 문항으로 간다", async ({ page }) => {
  await startTest(page);
  await answer(page, "B");
  await answer(page, "A");
  await page.goBack();
  await expect(page).toHaveURL(/q=2/);
  await expect(page.getByRole("radio").nth(0)).toHaveAttribute("aria-checked", "true");
  await page.getByRole("button", { name: "이전" }).click();
  await expect(page).toHaveURL(/q=1/);
  await expect(page.getByRole("radio").nth(1)).toHaveAttribute("aria-checked", "true");
});

test("빠른 연타(100ms 간격 2회)에도 문항이 두 개 넘어가지 않는다", async ({ page }) => {
  await startTest(page);
  const a = page.getByRole("radio").nth(0);
  await a.click();
  await page.waitForTimeout(100);
  await a.click({ force: true });
  await expect(page).toHaveURL(/q=2/);
  await page.waitForTimeout(900);
  await expect(page).toHaveURL(/q=2/);
});

test("미응답 상태에서 ?q=10으로 들어가면 첫 미응답 문항으로 돌아간다", async ({ page }) => {
  await startTest(page);
  await answer(page, "A");
  await page.goto("/test?q=10");
  await expect(page).toHaveURL(/q=2/);
});

test("중간에 나갔다가 다시 들어오면 이어하기 모달로 Q7부터 재개한다", async ({ page }) => {
  await startTest(page);
  for (let i = 0; i < 6; i++) await answer(page, i % 2 ? "B" : "A");
  await page.goto("/");
  await page.getByRole("button", { name: "테스트 시작하기" }).first().click();
  const dialog = page.getByRole("dialog", { name: "이어서 할까요?" });
  await expect(dialog).toContainText("Q7");
  await expect(dialog.getByRole("button", { name: "이어서 하기" })).toBeFocused();
  await dialog.getByRole("button", { name: "이어서 하기" }).click();
  await expect(page).toHaveURL(/q=7/);
  await page.getByRole("button", { name: "이전" }).click();
  await expect(page.getByRole("radio").nth(1)).toHaveAttribute("aria-checked", "true");
});

test("Q1에서 응답이 있으면 나가기 전에 확인한다", async ({ page }) => {
  await startTest(page);
  await answer(page, "A");
  await page.getByRole("button", { name: "이전" }).click();
  await expect(page).toHaveURL(/q=1/);
  await page.getByRole("button", { name: "나가기" }).click();
  const dlg = page.getByRole("alertdialog", { name: "테스트를 그만둘까요?" });
  await expect(dlg.getByRole("button", { name: "계속하기" })).toBeFocused();
  await dlg.getByRole("button", { name: "나가기" }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("결과 저장 API가 실패해도 로컬 판정 결과를 보여 주고 공유는 비활성화한다", async ({ page }) => {
  await page.route("**/api/results", (route) =>
    route.request().method() === "POST" ? route.fulfill({ status: 500, body: "{}" }) : route.continue(),
  );
  await startTest(page);
  for (let i = 0; i < 12; i++) await answer(page, "B");
  await expect(page.getByText("공유 링크를 준비하고 있어요")).toBeVisible({ timeout: 10_000 });
  await expect(page.getByRole("heading", { level: 1 })).toContainText("I N F J");
  await expect(page.getByRole("button", { name: "공유하기" }).first()).toBeDisabled();
  // 재시도 성공 시 결과 URL로 바뀐다
  await page.unroute("**/api/results");
  await expect(page).toHaveURL(/\/result\/[A-Za-z0-9]{8}$/, { timeout: 20_000 });
});

test("친구의 결과 링크로 들어오면 친구 모드와 첫 화면 CTA를 보여 준다", async ({ page, browser }) => {
  await startTest(page);
  await completeTest(page, Array(12).fill("B"));
  const url = page.url();

  const friend = await browser.newContext({ viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true });
  const fp = await friend.newPage();
  await fp.goto(`${url}?ref=share&ch=kakao`);
  await expect(fp.getByText("친구의 결과예요")).toBeVisible();
  const cta = fp.getByRole("link", { name: /나도 테스트하기/ }).first();
  await expect(cta).toBeInViewport();
  await expect(fp.getByRole("button", { name: "이미지 저장" })).toHaveCount(0);
  await cta.click();
  await expect(fp).toHaveURL(/\/test\?q=1&ref=share/);
  await friend.close();
});
