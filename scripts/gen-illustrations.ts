// public/images 아래 유형 엠블럼(16)과 문항 장식 그림(12)을 생성한다: npm run illustrations
import { mkdirSync, writeFileSync } from "node:fs";
import { emblemMarkSvg } from "../lib/emblem";
import { getAllTypes, getCurrentQuestionSet } from "../lib/content";

mkdirSync("public/images/types", { recursive: true });
mkdirSync("public/images/q", { recursive: true });

// 웹 UI 팔레트(app/globals.css)의 잉크·옐로우. <img>로 불러오는 SVG라 CSS 변수를 쓸 수 없어 값을 그대로 둔다.
const INK = "#1B1B19";
const YELLOW = "#F5E27D";

// 유형 엠블럼: 배경 타일 없이 잉크 도형만 (지면 위에 그대로 놓이도록)
for (const t of getAllTypes()) {
  writeFileSync(`public/images/types/${t.code.toLowerCase()}.svg`, emblemMarkSvg(t.code, INK));
}

// 문항 그림은 장식용(alt=""). 잉크 선 원 두 개와 옐로우 원 하나로 된 단순한 구성, 문항마다 배치만 다르다.
for (const q of getCurrentQuestionSet().questions) {
  const seed = q.order;
  const circles = [0, 1, 2]
    .map((i) => {
      const cx = 60 + ((seed * 37 + i * 53) % 80);
      const cy = 60 + ((seed * 23 + i * 71) % 80);
      const r = 26 + ((seed + i * 11) % 18);
      return i === 0
        ? `<circle cx="${cx}" cy="${cy}" r="${r + 6}" fill="${YELLOW}"/>`
        : `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${INK}" stroke-width="3"/>`;
    })
    .join("");
  writeFileSync(
    `public/images/q/${q.id}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">${circles}</svg>`,
  );
}
console.log("일러스트 생성 완료");
