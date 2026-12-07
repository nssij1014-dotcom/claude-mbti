// 매직 문자열 단일 출처: localStorage 키, 분석 이벤트명, 시간 상수.

export const STORAGE_KEYS = {
  progress: "typelog_progress",
  lastResult: "typelog_last_result",
  pending: "typelog_pending",
  anonId: "typelog_anon_id",
  myResults: "typelog_my_results",
  referral: "typelog_ref",
  shortcutsOff: "typelog_shortcuts_off",
} as const;

export const EVENTS = {
  landingView: "landing_view",
  testStart: "test_start",
  questionAnswer: "question_answer",
  questionBack: "question_back",
  testComplete: "test_complete",
  resultView: "result_view",
  imageSave: "image_save",
  shareClick: "share_click",
  statsView: "stats_view",
  retake: "retake",
} as const;

export const PROGRESS_TTL_MS = 24 * 3600_000;
export const LAST_RESULT_TTL_MS = 90 * 24 * 3600_000;
export const AUTO_ADVANCE_MS = 350;
export const CALC_MIN_MS = 1200;
export const CALC_MAX_MS = 5000;
export const RETRY_DELAYS_MS = [2000, 4000, 8000];
