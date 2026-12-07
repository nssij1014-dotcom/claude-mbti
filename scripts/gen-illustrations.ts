// public/images 아래 유형 엠블럼(16)과 문항 장식 그림(12)을 생성한다: npm run illustrations
import { mkdirSync, writeFileSync } from "node:fs";
import { emblemSvg } from "../lib/emblem";
import { getAllTypes, getCurrentQuestionSet } from "../lib/content";

mkdirSync("public/images/types", { recursive: true });
mkdirSync("public/images/q", { recursive: true });

for (const t of getAllTypes()) {
  writeFileSync(`public/images/types/${t.code.toLowerCase()}.svg`, emblemSvg(t.code, t.theme));
}

// 문항 그림은 장식용(alt=""). 지표마다 색·모양을 달리한 단순 추상 패턴.
const AXIS_COLOR = { EI: "#5B4BDB", SN: "#1F7A5C", TF: "#B0244F", JP: "#8A4B12" } as const;
for (const q of getCurrentQuestionSet().questions) {
  const c = AXIS_COLOR[q.axis];
  const seed = q.order;
  const blobs = [0, 1, 2]
    .map((i) => {
      const cx = 50 + ((seed * 37 + i * 53) % 100);
      const cy = 50 + ((seed * 23 + i * 71) % 100);
      const r = 22 + ((seed + i * 11) % 18);
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}" fill-opacity="${0.25 + i * 0.25}"/>`;
    })
    .join("");
  writeFileSync(
    `public/images/q/${q.id}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200"><rect width="200" height="200" rx="48" fill="#F6F7F9"/>${blobs}</svg>`,
  );
}
console.log("일러스트 생성 완료");
