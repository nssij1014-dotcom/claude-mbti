import type { Metadata } from "next";
import { StatsView } from "@/components/stats/StatsView";
import { getAllTypes } from "@/lib/content";
import { COPY } from "@/lib/copy";

export const metadata: Metadata = {
  title: "유형 분포 통계",
  description: `타입로그 참여자들의 16가지 성격 유형 분포와 지표별 비율을 확인해 보세요. ${COPY.ogSuffix}`,
};

export default function StatsPage() {
  const meta = Object.fromEntries(
    getAllTypes().map((t) => [t.code, { nickname: t.nickname, group: t.group, primary: t.theme.primary, soft: t.theme.soft }]),
  );
  return <StatsView meta={meta} />;
}
