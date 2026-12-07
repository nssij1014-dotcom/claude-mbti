import type { Metadata } from "next";
import { TypeGrid } from "@/components/types/TypeGrid";
import { getAllTypes } from "@/lib/content";
import { COPY } from "@/lib/copy";

export const metadata: Metadata = {
  title: "16가지 유형 둘러보기",
  description: `16가지 성격 유형의 특징과 강점, 어울리는 직업을 한눈에 살펴보세요. ${COPY.ogSuffix}`,
};

export default function TypesPage() {
  return (
    <div className="container-wide page-x pt-12 lg:pt-20">
      <h1 className="text-display-sm font-black lg:text-display-lg">16가지 유형 둘러보기</h1>
      <TypeGrid types={getAllTypes()} />
    </div>
  );
}
