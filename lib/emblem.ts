// 유형별 추상 엠블럼 SVG(실제 캐릭터 일러스트가 나오기 전 임시 이미지).
// 4개 지표를 2x2 도형으로 표현한다: E=채운 원/I=고리, S=사각형/N=다이아몬드, T=삼각형/F=하트, J=격자/P=물결.
// 웹 정적 파일(public/images/types)과 결과 이미지(OG)가 같은 함수를 쓴다.

import type { TypeCode } from "@core/types";

type Theme = { primary: string; soft: string; onPrimary: string };

function shape(letter: string, cx: number, cy: number, c: string): string {
  const r = 78;
  switch (letter) {
    case "E": return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}"/>`;
    case "I": return `<circle cx="${cx}" cy="${cy}" r="${r - 14}" fill="none" stroke="${c}" stroke-width="28"/>`;
    case "S": return `<rect x="${cx - r + 6}" y="${cy - r + 6}" width="${(r - 6) * 2}" height="${(r - 6) * 2}" rx="18" fill="${c}"/>`;
    case "N": return `<path d="M${cx} ${cy - r - 8} L${cx + r + 8} ${cy} L${cx} ${cy + r + 8} L${cx - r - 8} ${cy} Z" fill="${c}"/>`;
    case "T": return `<path d="M${cx} ${cy - r} L${cx + r} ${cy + r - 10} L${cx - r} ${cy + r - 10} Z" fill="${c}" stroke="${c}" stroke-width="10" stroke-linejoin="round"/>`;
    case "F": return `<path d="M${cx} ${cy + 66} C ${cx - 120} ${cy - 10}, ${cx - 50} ${cy - 104}, ${cx} ${cy - 40} C ${cx + 50} ${cy - 104}, ${cx + 120} ${cy - 10}, ${cx} ${cy + 66} Z" fill="${c}"/>`;
    case "J": {
      const s = 44, g = 14, x0 = cx - s - g / 2 - s / 2 - 4, y0 = cy - s - g / 2 - s / 2 - 4;
      let out = "";
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) out += `<rect x="${x0 + i * (s + g) - 6}" y="${y0 + j * (s + g) - 6}" width="${s}" height="${s}" rx="8" fill="${c}"/>`;
      return out;
    }
    case "P": {
      let out = "";
      for (let k = -1; k <= 1; k++) {
        const y = cy + k * 50;
        out += `<path d="M${cx - r} ${y} q ${r / 2} -36 ${r} 0 t ${r} 0" fill="none" stroke="${c}" stroke-width="20" stroke-linecap="round"/>`;
      }
      return out;
    }
    default: return "";
  }
}

export function emblemSvg(code: TypeCode, theme: Theme): string {
  const pos: [number, number][] = [[210, 210], [430, 210], [210, 430], [430, 430]];
  const shapes = code.split("").map((l, i) => shape(l, pos[i]![0], pos[i]![1], theme.primary)).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" width="640" height="640"><rect width="640" height="640" rx="160" fill="${theme.soft}"/>${shapes}</svg>`;
}

/**
 * 배경 타일 없이 도형만 그린 엠블럼(웹 UI용, 에디토리얼 톤). 도형 영역만 남도록 잘라 낸다.
 * color에 "currentColor"를 주면 인라인 SVG가 주변 글자색(토큰)을 따른다.
 */
export function emblemMarkSvg(code: TypeCode, color: string): string {
  const pos: [number, number][] = [[210, 210], [430, 210], [210, 430], [430, 430]];
  const shapes = code.split("").map((l, i) => shape(l, pos[i]![0], pos[i]![1], color)).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="100 100 440 440" width="440" height="440">${shapes}</svg>`;
}

export function emblemDataUri(code: TypeCode, theme: Theme): string {
  return `data:image/svg+xml;base64,${Buffer.from(emblemSvg(code, theme)).toString("base64")}`;
}
