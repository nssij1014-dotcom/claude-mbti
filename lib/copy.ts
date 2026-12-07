// 마이크로카피·고지 문구 단일 출처 (PRD 1.8, 5.5). 상표 이슈 시 이 파일만 고치면 된다.
// 톤: 해요체, 한 문장 40자 이내, 사용자를 탓하지 않음, 느낌표는 화면당 최대 1개.

export const SITE_NAME = "타입로그";
export const SITE_NAME_EN = "TypeLog";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
export const SITE_HOST = SITE_URL.replace(/^https?:\/\//, "");

export const COPY = {
  // 고지 (PRD 1.8)
  footerDisclaimer:
    "타입로그는 MBTI® 공식 검사가 아닌 비공식 성격 유형 테스트입니다. MBTI, Myers-Briggs Type Indicator는 The Myers-Briggs Company의 등록 상표이며, 본 서비스는 해당 기관과 관련이 없습니다.",
  landingDisclaimer: "오락용 비공식 테스트예요. 결과는 재미로 참고해 주세요.",
  resultDisclaimer: "이 결과는 12문항 기반의 비공식 테스트 결과로, 공식 검사 결과와 다를 수 있어요.",
  imageDisclaimer: "비공식 성격 유형 테스트",
  ogSuffix: "(비공식 테스트)",
  testFooter: "비공식 테스트 · 정답은 없어요",

  // 랜딩
  heroTitle: ["12문항으로 알아보는", "나의 성격 유형"],
  heroSub: "3분이면 충분해요. 가입은 필요 없어요.",
  startCta: "테스트 시작하기",
  metaDuration: "12문항 · 약 2분",
  emptyStats: "첫 번째 참여자들이 되어 주세요",

  // 테스트
  q1Hint: "너무 고민하지 말고 먼저 떠오르는 쪽을 골라 주세요",
  halfway: "벌써 절반이에요",
  lastQuestion: "마지막 질문이에요",
  exitConfirmTitle: "테스트를 그만둘까요?",
  exitConfirmBody: "답한 내용은 24시간 동안 저장돼요.",
  calculating: "당신의 성향을 정리하고 있어요",
  offline: "인터넷 연결이 끊겼어요. 테스트는 계속할 수 있어요.",
  chunkError: "문항을 불러오지 못했어요",

  // 이어하기
  resumeTitle: "이어서 할까요?",
  resumeCta: "이어서 하기",
  restartCta: "처음부터 다시 하기",

  // 결과
  slightNote: "약간으로 나온 지표는 상황에 따라 반대 성향도 자주 나타날 수 있어요.",
  careerNote: "※ 참고용 추천이며 적성을 판단하지 않아요",
  pendingLink: "공유 링크를 준비하고 있어요",
  pendingFailed: "공유 링크를 준비하지 못했어요",
  friendLabel: "친구의 결과예요",
  friendCta: "나도 테스트하기",
  retake: "다시 테스트하기",

  // 피드백
  linkCopied: "링크를 복사했어요",
  signIn: "구글로 로그인",
  signOut: "로그아웃",
  signedInFallback: "로그인됨",
  linkCopyFailed: "복사하지 못했어요. 주소를 길게 눌러 복사해 주세요.",
  imageSaved: "이미지를 저장했어요",
  imageFailed: "이미지를 만들지 못했어요. 다시 시도해 주세요.",
  imageMaking: "이미지를 만들고 있어요",
  longPressSave: "이미지를 길게 눌러 저장하세요",
  inAppSaveHint: "인앱 브라우저에서는 저장이 안 될 수 있어요.",
  missingAnswers: "응답 중 빠진 문항이 있어요. 다시 확인해 주세요.",
  statsCollecting: "아직 데이터를 모으는 중이에요.",
  statsError: "통계를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.",
  notFound: "페이지를 찾을 수 없어요",
  serverError: "일시적인 문제가 생겼어요",

  shareText: (code: string, nickname: string) => `나는 ${code} · ${nickname}! 너는? (비공식 성격 유형 테스트)`,
} as const;

export const AXIS_NAMES: Record<string, { name: string; first: string; second: string }> = {
  EI: { name: "에너지 방향", first: "외향", second: "내향" },
  SN: { name: "인식 방식", first: "감각", second: "직관" },
  TF: { name: "판단 기준", first: "사고", second: "감정" },
  JP: { name: "생활 양식", first: "판단", second: "인식" },
};
