"use client";
// 테스트 진행 상태 (PRD F-02, F-04). localStorage.typelog_progress에 저장한다.

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { QUESTIONS_PER_SET, type Answer } from "@core/types";
import { CURRENT_QUESTION_SET_VERSION } from "@/lib/content-client";
import { PROGRESS_TTL_MS, STORAGE_KEYS } from "@/lib/constants";
import { safeStorage } from "@/lib/storage";

export type Progress = {
  questionSetVersion: string;
  answers: (Answer | null)[];
  currentIndex: number;
  updatedAt: number;
  /** Q1 노출 시각 — durationMs 계산용 */
  startedAt: number | null;
};

type Actions = {
  answer: (index: number, choice: Answer) => void;
  setCurrentIndex: (index: number) => void;
  markStarted: () => void;
  reset: () => void;
};

const empty = (): Progress => ({
  questionSetVersion: CURRENT_QUESTION_SET_VERSION,
  answers: Array<Answer | null>(QUESTIONS_PER_SET).fill(null),
  currentIndex: 0,
  updatedAt: Date.now(),
  startedAt: null,
});

export const useTestStore = create<Progress & Actions>()(
  persist(
    (set) => ({
      ...empty(),
      answer: (index, choice) =>
        set((s) => {
          const answers = [...s.answers];
          answers[index] = choice;
          return { answers, updatedAt: Date.now(), startedAt: s.startedAt ?? Date.now() };
        }),
      setCurrentIndex: (currentIndex) => set({ currentIndex, updatedAt: Date.now() }),
      markStarted: () => set((s) => (s.startedAt ? s : { startedAt: Date.now() })),
      reset: () => set(empty()),
    }),
    {
      name: STORAGE_KEYS.progress,
      storage: createJSONStorage(() => safeStorage),
      skipHydration: true,
      partialize: ({ questionSetVersion, answers, currentIndex, updatedAt, startedAt }) => ({
        questionSetVersion, answers, currentIndex, updatedAt, startedAt,
      }),
    },
  ),
);

export function answeredCount(answers: readonly (Answer | null)[]) {
  return answers.filter((a) => a !== null).length;
}

export function firstUnanswered(answers: readonly (Answer | null)[]) {
  const i = answers.findIndex((a) => a === null);
  return i === -1 ? answers.length : i;
}

/** 24시간 이내 + 버전 일치 + 응답 1개 이상이면 이어하기 대상 (PRD F-04) */
export function isResumable(p: Pick<Progress, "questionSetVersion" | "answers" | "updatedAt">) {
  return (
    p.questionSetVersion === CURRENT_QUESTION_SET_VERSION &&
    Date.now() - p.updatedAt < PROGRESS_TTL_MS &&
    p.answers.length === QUESTIONS_PER_SET &&
    answeredCount(p.answers) > 0
  );
}

let hydrated: Promise<void> | null = null;
/** 저장된 진행 상태를 읽고, 만료·버전 불일치면 폐기한다. */
export function hydrateProgress(): Promise<void> {
  hydrated ??= Promise.resolve(useTestStore.persist.rehydrate()).then(() => {
    const s = useTestStore.getState();
    if (!isResumable(s)) s.reset();
  });
  return hydrated;
}

export function clearProgress() {
  useTestStore.getState().reset();
  safeStorage.removeItem(STORAGE_KEYS.progress);
}
