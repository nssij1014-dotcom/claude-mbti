// 그룹 라벨 — 자체 명칭 (PRD 5.2). 색상만으로 그룹을 구분하지 않도록 라벨을 함께 표시한다.
import type { TypeGroup } from "@core/types";

export const GROUP_LABELS: Record<TypeGroup, { label: string; short: string }> = {
  NT: { label: "탐구하는 사람들", short: "탐구" },
  NF: { label: "공감하는 사람들", short: "공감" },
  SJ: { label: "지키는 사람들", short: "지키는" },
  SP: { label: "즐기는 사람들", short: "즐기는" },
};
