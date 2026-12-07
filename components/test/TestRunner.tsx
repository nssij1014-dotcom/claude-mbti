"use client";
// 테스트 진행 (PRD F-01~F-05, S-02, S-03). URL ?q=1~12가 현재 문항이며 브라우저 뒤로가기는 직전 문항으로 간다.

import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { InvalidAnswersError, judge, type Scores } from "@core/judge";
import type { SubmitResultRequest } from "@core/schemas/api";
import { QUESTIONS_PER_SET, type Answer, type TypeCode } from "@core/types";
import { cn } from "@/components/ui/cn";
import { toast } from "@/components/ui/Toast";
import { track, trackOnce } from "@/lib/analytics";
import { clearPending, clearReferral, getAnonId, getReferral, saveLastResult, savePending } from "@/lib/client-state";
import { AUTO_ADVANCE_MS, CALC_MAX_MS, CALC_MIN_MS, EVENTS, STORAGE_KEYS } from "@/lib/constants";
import { CURRENT_QUESTION_SET_VERSION, currentQuestionSet } from "@/lib/content-client";
import { COPY } from "@/lib/copy";
import { IS_STATIC_EXPORT, withBase } from "@/lib/deploy";
import { safeStorage } from "@/lib/storage";
import { submitResult } from "@/lib/submit";
import {
  answeredCount, clearProgress, firstUnanswered, hydrateProgress, isResumable, useTestStore,
} from "@/stores/test-store";
import { CalculatingView } from "./CalculatingView";
import { ChoiceGroup } from "./ChoiceGroup";
import { ProgressBar } from "./ProgressBar";

// 번들 예산(PRD 5.8): 실패 시 화면과 모달은 필요할 때만 불러온다.
const PendingResult = dynamic(() => import("./PendingResult").then((m) => m.PendingResult));
const StaticResult = dynamic(() => import("./StaticResult").then((m) => m.StaticResult));
const ResumeDialog = dynamic(() => import("./ResumeDialog").then((m) => m.ResumeDialog));
const ExitConfirm = dynamic(() => import("./ExitConfirm").then((m) => m.ExitConfirm));

const questions = [...currentQuestionSet.questions].sort((a, b) => a.order - b.order);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const TEST_PATH = IS_STATIC_EXPORT ? "/test/" : "/test";

type Phase = "loading" | "question" | "calculating" | "local-result";
type Anim = { dir: "fwd" | "back"; stage: "leave" | "enter" } | null;

export function TestRunner() {
  const router = useRouter();
  const params = useSearchParams();
  const fromShare = params.get("ref") === "share";
  const qParam = Number(params.get("q"));

  const answers = useTestStore((s) => s.answers);
  const answer = useTestStore((s) => s.answer);

  const [phase, setPhase] = useState<Phase>("loading");
  const [resumeOpen, setResumeOpen] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const [anim, setAnim] = useState<Anim>(null);
  const [online, setOnline] = useState(true);
  const [halfwayChip, setHalfwayChip] = useState(false);
  const [q1Hint, setQ1Hint] = useState(false);
  const [shortcutsOff, setShortcutsOff] = useState(false);
  const [localResult, setLocalResult] = useState<{ typeCode: TypeCode; scores: Scores; request: SubmitResultRequest } | null>(null);

  const lockRef = useRef(false);
  const depthRef = useRef(0);
  const shownAtRef = useRef(Date.now());
  const halfwayShownRef = useRef(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const firstFocusRef = useRef(true);

  const answered = answeredCount(answers);
  const maxIndex = Math.min(firstUnanswered(answers), QUESTIONS_PER_SET - 1);
  const index = Number.isInteger(qParam) && qParam >= 1 ? Math.min(qParam - 1, maxIndex) : 0;
  const question = questions[index]!;

  // history API는 basePath·trailingSlash를 붙여 주지 않는다 (GitHub Pages 정적 빌드)
  const urlFor = useCallback((n: number) => withBase(`${TEST_PATH}?q=${n}${fromShare ? "&ref=share" : ""}`), [fromShare]);
  const pushQ = useCallback((n: number) => {
    window.history.pushState(null, "", urlFor(n));
    depthRef.current += 1;
  }, [urlFor]);
  const replaceQ = useCallback((n: number) => window.history.replaceState(null, "", urlFor(n)), [urlFor]);

  const beginFresh = useCallback(() => {
    clearProgress();
    if (!fromShare) clearReferral();
    useTestStore.getState().markStarted();
    trackOnce("test_start", EVENTS.testStart, { ref: fromShare ? "share" : "direct" });
    replaceQ(1);
    setPhase("question");
  }, [fromShare, replaceQ]);

  // 진입: 저장된 진행 상태 복원 → 이어하기 모달 또는 새로 시작 (PRD F-04, 4.3)
  useEffect(() => {
    let cancelled = false;
    setShortcutsOff(safeStorage.getItem(STORAGE_KEYS.shortcutsOff) === "1");
    hydrateProgress().then(() => {
      if (cancelled) return;
      const s = useTestStore.getState();
      const hasQ = Number.isInteger(qParam) && qParam >= 1;
      if (!hasQ) {
        if (isResumable(s)) {
          setResumeOpen(true);
          setPhase("question");
        } else beginFresh();
        return;
      }
      // ?q= 조작(미응답 상태로 앞 문항 진입) → 첫 미응답 문항으로 (PRD S-02)
      const max = Math.min(firstUnanswered(s.answers), QUESTIONS_PER_SET - 1);
      if (qParam - 1 > max) replaceQ(max + 1);
      if (answeredCount(s.answers) === 0) {
        useTestStore.getState().markStarted();
        trackOnce("test_start", EVENTS.testStart, { ref: fromShare ? "share" : "direct" });
      }
      setPhase("question");
    });
    return () => {
      cancelled = true;
    };
    // 최초 진입 시 한 번만
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 브라우저 뒤로가기/앞으로가기
  useEffect(() => {
    const onPop = () => {
      depthRef.current = Math.max(0, depthRef.current - 1);
      lockRef.current = false;
      setAnim({ dir: "back", stage: "enter" });
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // 문항 전환 시: 진행 위치 저장, 제목 포커스, 안내 칩
  useEffect(() => {
    if (phase !== "question") return;
    useTestStore.getState().setCurrentIndex(index);
    shownAtRef.current = Date.now();
    if (firstFocusRef.current) firstFocusRef.current = false;
    titleRef.current?.focus({ preventScroll: true });
    if (index === 5 && !halfwayShownRef.current) {
      halfwayShownRef.current = true;
      setHalfwayChip(true);
      const t = setTimeout(() => setHalfwayChip(false), 1500);
      return () => clearTimeout(t);
    }
  }, [index, phase]);

  useEffect(() => {
    if (phase !== "question" || index !== 0 || answers[0] !== null) return;
    setQ1Hint(true);
    const t = setTimeout(() => setQ1Hint(false), 3000);
    return () => clearTimeout(t);
  }, [phase, index, answers]);

  // 오프라인 배너 (PRD 4.5)
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  /**
   * 문항마다 쌓인 히스토리를 첫 테스트 항목까지 되감는다. 결과 페이지로 replace 이동한 뒤
   * 뒤로가기를 누르면 Q12가 아니라 테스트 이전 페이지(랜딩)로 가게 하기 위함이다 (PRD 4.1 단계 5).
   */
  const rewindHistory = useCallback(async () => {
    const depth = depthRef.current;
    if (depth <= 0) return;
    await new Promise<void>((resolve) => {
      const done = () => {
        window.removeEventListener("popstate", done);
        resolve();
      };
      window.addEventListener("popstate", done);
      setTimeout(done, 500);
      window.history.go(-depth);
    });
    depthRef.current = 0;
  }, []);

  const transition = useCallback((dir: "fwd" | "back", navigate: () => void) => {
    setAnim({ dir, stage: "leave" });
    setTimeout(() => {
      navigate();
      setAnim({ dir, stage: "enter" });
      lockRef.current = false;
    }, 150);
  }, []);

  const complete = useCallback(async () => {
    setPhase("calculating");
    await rewindHistory();
    const s = useTestStore.getState();
    let local;
    try {
      local = judge(currentQuestionSet, s.answers);
    } catch (e) {
      const missing = e instanceof InvalidAnswersError ? e.firstMissingIndex : 0;
      toast.error(COPY.missingAnswers);
      replaceQ(missing + 1);
      lockRef.current = false;
      setPhase("question");
      return;
    }
    const ref = getReferral();
    const request: SubmitResultRequest = {
      questionSetVersion: CURRENT_QUESTION_SET_VERSION,
      answers: s.answers as Answer[],
      anonId: getAnonId(),
      durationMs: Math.min(3_600_000, Math.max(0, Date.now() - (s.startedAt ?? Date.now()))),
      ...(ref ? { ref: { shareId: ref.shareId, channel: ref.channel } } : {}),
    };
    track(EVENTS.testComplete, { type_code: local.typeCode, ref: ref ? "share" : "direct" });

    // 정적 배포(GitHub Pages)에는 결과 저장 API가 없으므로 로컬 판정 결과를 바로 보여 준다.
    if (IS_STATIC_EXPORT) {
      await sleep(CALC_MIN_MS);
      clearProgress();
      setLocalResult({ typeCode: local.typeCode, scores: local.scores, request });
      setPhase("local-result");
      return;
    }

    const started = Date.now();
    const outcome = await submitResult(request, local.typeCode, CALC_MAX_MS - 200);
    const wait = CALC_MIN_MS - (Date.now() - started);
    if (wait > 0) await sleep(wait);

    if (outcome.kind === "ok") {
      saveLastResult({ shareId: outcome.data.shareId, typeCode: outcome.data.typeCode });
      clearProgress();
      clearPending();
      router.replace(`/result/${outcome.data.shareId}`);
      return;
    }
    if (outcome.kind === "invalid") {
      toast.error(COPY.missingAnswers);
      replaceQ(outcome.firstMissingIndex + 1);
      lockRef.current = false;
      setPhase("question");
      return;
    }
    // 저장 실패: 로컬 판정으로 결과를 먼저 보여 주고 백그라운드 재시도 (PRD 4.5)
    savePending(request);
    clearProgress();
    setLocalResult({ typeCode: local.typeCode, scores: local.scores, request });
    setPhase("local-result");
  }, [replaceQ, router, rewindHistory]);

  const select = useCallback(
    (choice: Answer) => {
      if (lockRef.current || phase !== "question" || resumeOpen || exitOpen) return;
      lockRef.current = true;
      const i = index;
      answer(i, choice);
      track(EVENTS.questionAnswer, { index: i + 1, choice, ms: Date.now() - shownAtRef.current });

      setTimeout(() => {
        const s = useTestStore.getState();
        if (i === QUESTIONS_PER_SET - 1) {
          const missing = firstUnanswered(s.answers);
          if (missing < QUESTIONS_PER_SET) transition("back", () => replaceQ(missing + 1));
          else void complete();
          return;
        }
        transition("fwd", () => pushQ(i + 2));
      }, AUTO_ADVANCE_MS);
    },
    [phase, resumeOpen, exitOpen, index, answer, transition, complete, replaceQ, pushQ],
  );

  const goBack = useCallback(() => {
    if (lockRef.current) return;
    if (index === 0) {
      if (answered > 0) setExitOpen(true);
      else router.push("/");
      return;
    }
    lockRef.current = true;
    track(EVENTS.questionBack, { index: index + 1 });
    transition("back", () => {
      if (depthRef.current > 0) window.history.back();
      else replaceQ(index);
    });
  }, [index, answered, router, transition, replaceQ]);

  // 키보드 단축키 A/1, B/2 (PRD S-02, 5.7 — 끄기 토글 제공)
  useEffect(() => {
    if (shortcutsOff) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName))) return;
      const k = e.key.toLowerCase();
      if (k === "a" || k === "1") select("A");
      else if (k === "b" || k === "2") select("B");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [select, shortcutsOff]);

  const toggleShortcuts = () => {
    const next = !shortcutsOff;
    setShortcutsOff(next);
    if (next) safeStorage.setItem(STORAGE_KEYS.shortcutsOff, "1");
    else safeStorage.removeItem(STORAGE_KEYS.shortcutsOff);
  };

  if (phase === "calculating") return <CalculatingView />;
  if (phase === "local-result" && localResult && IS_STATIC_EXPORT) {
    return (
      <StaticResult
        typeCode={localResult.typeCode}
        scores={localResult.scores}
        onRetake={() => {
          setLocalResult(null);
          beginFresh();
          window.scrollTo(0, 0);
        }}
      />
    );
  }
  if (phase === "local-result" && localResult) {
    return (
      <PendingResult
        typeCode={localResult.typeCode}
        scores={localResult.scores}
        request={localResult.request}
        onSaved={(shareId, typeCode) => {
          saveLastResult({ shareId, typeCode });
          clearPending();
          router.replace(`/result/${shareId}`);
        }}
      />
    );
  }

  const resumeIndex = Math.min(firstUnanswered(answers), QUESTIONS_PER_SET - 1);
  const animClass = anim ? `q-${anim.stage}-${anim.dir}` : "";

  return (
    <div className="flex min-h-dvh flex-col">
      {!online && (
        <div role="status" className="bg-fg px-5 py-2 text-center text-label font-semibold text-bg">
          {COPY.offline}
        </div>
      )}
      <header className="sticky top-0 z-30 bg-bg">
        <div className="container-test page-x relative flex h-16 items-center justify-between">
          <button type="button" onClick={goBack} className="-ml-2 flex h-11 items-center gap-1 rounded-full px-2 text-label font-bold transition-colors hover:bg-bg-subtle" disabled={phase === "loading"}>
            <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true">
              <path d="M12.5 4.5L7 10l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {index === 0 ? "나가기" : "이전"}
          </button>
          <p className="absolute left-1/2 -translate-x-1/2 text-label font-bold tabular-nums" aria-hidden="true">
            {phase === "loading" ? "" : (
              <>
                {index + 1}<span className="text-fg-muted"> / {QUESTIONS_PER_SET}</span>
              </>
            )}
          </p>
          <span className="w-16" />
        </div>
        <div className="container-test page-x relative pb-1">
          <ProgressBar answered={answered} />
          {halfwayChip && (
            <span className="anim-fade absolute right-6 top-4 rounded-full bg-accent px-3 py-1 text-caption font-bold text-fg md:right-12">
              {COPY.halfway}
            </span>
          )}
        </div>
      </header>

      <main className="container-test page-x flex flex-1 flex-col pb-[calc(20px+env(safe-area-inset-bottom))]">
        <p className="sr-only" aria-live="polite">
          {phase === "question" ? `${index + 1}번째 질문` : ""}
        </p>
        {phase === "loading" ? (
          <div className="flex flex-1 flex-col gap-6 pt-10" aria-hidden="true">
            <div className="skeleton size-24 rounded-full" />
            <div className="skeleton h-10 w-3/4" />
          </div>
        ) : (
          <div key={index} className={cn("flex flex-1 flex-col", animClass)}>
            <div className="flex items-end justify-between gap-6 pt-8 lg:pt-12">
              <p className="text-display-sm font-black leading-none lg:text-display">
                Q{index + 1}
              </p>
              <img src={withBase(question.illustration)} alt="" width={200} height={200} className="size-24 lg:size-28 [@media(max-height:500px)]:hidden" />
            </div>
            <div className="relative mt-6 border-t border-fg pt-6">
              {index === QUESTIONS_PER_SET - 1 && <p className="mb-2 text-label font-bold text-fg-muted">{COPY.lastQuestion}</p>}
              <h1 ref={titleRef} id="question-title" tabIndex={-1} className="text-h1 font-extrabold outline-none lg:text-h1-lg">
                {question.text}
              </h1>
              {q1Hint && (
                <p className="anim-fade mt-4 border-l-2 border-accent pl-3 text-label text-fg-muted">{COPY.q1Hint}</p>
              )}
            </div>
            <div className="min-h-8 flex-1" />
            <ChoiceGroup question={question} selected={answers[index] ?? null} onSelect={select} labelledBy="question-title" />
            <div className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-caption text-fg-muted">
              <p>{COPY.testFooter}</p>
              <div className="flex items-center gap-2">
              <span className="hidden lg:inline">{shortcutsOff ? "" : "키보드 A/B 또는 1/2로 선택"}</span>
              <button type="button" onClick={toggleShortcuts} className="ink-link h-8 px-1 font-semibold">
                {shortcutsOff ? "단축키 켜기" : "단축키 끄기"}
              </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {resumeOpen && <ResumeDialog
        open={resumeOpen}
        nextQuestion={resumeIndex + 1}
        answered={answered}
        onOpenChange={(o) => {
          if (!o) {
            setResumeOpen(false);
            replaceQ(resumeIndex + 1);
          }
        }}
        onResume={() => {
          setResumeOpen(false);
          replaceQ(resumeIndex + 1);
        }}
        onRestart={() => {
          setResumeOpen(false);
          beginFresh();
        }}
      />}

      {exitOpen && <ExitConfirm
        open={exitOpen}
        onCancel={() => setExitOpen(false)}
        onExit={() => {
          setExitOpen(false);
          router.push("/");
        }}
      />}
    </div>
  );
}
