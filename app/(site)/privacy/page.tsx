import type { Metadata } from "next";
import { DocPage } from "@/components/layout/DocPage";

export const metadata: Metadata = { title: "개인정보 처리 안내", description: "타입로그가 처리하는 정보의 항목, 보관 기간, 이용 목적과 결과 삭제 요청 방법을 안내해요." };

const CONTACT = "privacy@typelog.example";

export default function PrivacyPage() {
  return (
    <DocPage
      title="개인정보 처리 안내"
      toc={[
        { id: "items", label: "처리하는 정보" },
        { id: "retention", label: "보관 기간" },
        { id: "purpose", label: "이용 목적" },
        { id: "analytics", label: "분석 도구 사용" },
        { id: "delete", label: "결과 삭제 요청" },
      ]}
    >
      <section id="items">
        <h2>처리하는 정보</h2>
        <p>타입로그는 로그인 없이 쓸 수 있고, 이름·이메일·전화번호를 서버에 저장하지 않아요. 서비스 제공을 위해 아래 정보만 처리해요.</p>
        <ul>
          <li>익명 ID: 브라우저에 저장되는 무작위 값(UUID)으로, 개인을 식별할 수 없어요.</li>
          <li>테스트 응답(A/B 선택)과 판정 결과, 응답에 걸린 시간</li>
          <li>브라우저 종류(모바일·태블릿·데스크톱, 앱 내 브라우저 여부)</li>
          <li>IP 주소의 일 단위 해시값: IP 원문은 저장하지 않아요.</li>
          <li>구글 로그인(선택): 구글 계정의 이름·이메일·프로필 사진을 받아 내 브라우저의 암호화된 로그인 쿠키에만 담아요. 서버에는 저장하지 않아요.</li>
        </ul>
      </section>
      <section id="retention">
        <h2>보관 기간</h2>
        <ul>
          <li>테스트 결과: 생성일로부터 2년</li>
          <li>IP 해시값: 24시간이 지나면 삭제</li>
          <li>진행 중인 테스트 응답: 내 브라우저에만 24시간 저장</li>
          <li>지난 결과 바로가기: 내 브라우저에만 90일 저장</li>
          <li>로그인 쿠키: 로그인 후 30일, 로그아웃하면 바로 삭제</li>
        </ul>
      </section>
      <section id="purpose">
        <h2>이용 목적</h2>
        <ul>
          <li>결과 공유 링크와 결과 이미지 제공</li>
          <li>유형 분포 통계 산출(같은 브라우저의 반복 참여는 하루 1회만 반영)</li>
          <li>자동화된 반복 제출 등 남용 방지</li>
        </ul>
      </section>
      <section id="analytics">
        <h2>분석 도구 사용</h2>
        <p>서비스 개선을 위해 Google Analytics 4로 페이지 방문, 테스트 시작·완료, 공유 버튼 클릭 같은 이용 이벤트를 수집하고, Vercel Speed Insights로 페이지 로딩 성능을 측정해요. 익명 ID나 응답 내용은 분석 도구로 보내지 않아요.</p>
      </section>
      <section id="delete">
        <h2>결과 삭제 요청</h2>
        <p>결과를 만든 브라우저에서는 결과 페이지 하단의 &lsquo;내 결과 삭제하기&rsquo;로 바로 삭제할 수 있어요.</p>
        <p>
          다른 기기이거나 브라우저 데이터를 지운 경우, 결과 페이지 주소를 첨부해 <a className="ink-link font-bold" href={`mailto:${CONTACT}`}>{CONTACT}</a>로 요청해 주세요. 삭제된 결과는 30일 이내에 완전히 파기돼요.
        </p>
      </section>
    </DocPage>
  );
}
