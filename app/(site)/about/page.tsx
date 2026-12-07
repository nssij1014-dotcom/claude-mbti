import type { Metadata } from "next";
import { DocPage } from "@/components/layout/DocPage";
import { COPY } from "@/lib/copy";

export const metadata: Metadata = { title: "이용 안내", description: `타입로그 서비스 소개, 비공식 테스트 고지, 결과의 한계와 판정 방식 안내. ${COPY.ogSuffix}` };

const CONTACT = "contact@typelog.example";

export default function AboutPage() {
  return (
    <DocPage
      title="이용 안내"
      toc={[
        { id: "intro", label: "서비스 소개" },
        { id: "notice", label: "비공식 테스트·상표 고지" },
        { id: "limits", label: "결과의 한계" },
        { id: "method", label: "판정 방식" },
        { id: "contact", label: "문의" },
      ]}
    >
      <section id="intro">
        <h2>서비스 소개</h2>
        <p>타입로그는 12개 질문으로 16가지 성격 유형 중 나와 가까운 유형을 알아보는 무료 테스트예요. 회원가입이나 이름·이메일 입력 없이 이용할 수 있고, 결과는 이미지로 저장하거나 링크로 친구와 공유할 수 있어요.</p>
      </section>
      <section id="notice">
        <h2>비공식 테스트·상표 고지</h2>
        <p>{COPY.footerDisclaimer}</p>
        <p>타입로그의 유형 별칭, 설명, 색상은 모두 자체적으로 작성했어요. 다른 성격 유형 서비스의 콘텐츠를 사용하지 않아요.</p>
      </section>
      <section id="limits">
        <h2>결과의 한계</h2>
        <ul>
          <li>12문항으로 이루어진 오락용 테스트이며, 심리측정학적 타당도 검증을 거치지 않았어요.</li>
          <li>결과는 그날의 기분이나 상황에 따라 달라질 수 있어요. 재미로 참고해 주세요.</li>
          <li>결과를 채용, 진단, 치료, 평가 등의 목적으로 사용하지 마세요.</li>
          <li>추천 직업은 이런 일에서 강점을 발휘할 수 있다는 참고용 예시이며, 적성을 판단하지 않아요.</li>
        </ul>
      </section>
      <section id="method">
        <h2>판정 방식</h2>
        <p>4개 지표(에너지 방향 E/I, 인식 방식 S/N, 판단 기준 T/F, 생활 양식 J/P)마다 3문항씩, 모두 12문항이에요. 각 선택지는 지표의 한쪽 극에 1점을 더하고, 지표별로 점수가 높은 쪽을 골라 4글자 유형 코드를 만들어요.</p>
        <p>지표당 문항이 3개라 동점이 생기지 않아요. 3:0이면 &lsquo;뚜렷함&rsquo;, 2:1이면 &lsquo;약간&rsquo;으로 표시하고, 결과 화면에서 지표별 응답 수를 그대로 보여 드려요.</p>
        <p>항상 같은 위치(A 또는 B)만 고르는 응답이 한 유형으로 쏠리지 않도록, 지표마다 A 선택지에 놓이는 성향을 번갈아 배치했어요.</p>
      </section>
      <section id="contact">
        <h2>문의</h2>
        <p>
          서비스 관련 문의는 <a className="font-semibold text-primary underline" href={`mailto:${CONTACT}`}>{CONTACT}</a>로 보내 주세요.
        </p>
      </section>
    </DocPage>
  );
}
