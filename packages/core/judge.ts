// 결과 판정 로직 — 클라이언트·서버가 공유하는 유일한 구현 (PRD 3.1, F-05).
// 판정은 UI 위치(A/B)가 아니라 문항 데이터의 options[].pole로 한다.

import {
  AXES,
  AXIS_POLES,
  QUESTIONS_PER_AXIS,
  QUESTIONS_PER_SET,
  type Answer,
  type Axis,
  type Pole,
  type TypeCode,
} from "./types";
import type { QuestionSet } from "./schemas/content";

export type Scores = Record<Pole, number>;

export type AxisResult = {
  axis: Axis;
  first: Pole;
  second: Pole;
  firstScore: number;
  secondScore: number;
  winner: Pole;
  /** 3:0 → "clear"(뚜렷함), 2:1 → "slight"(약간) */
  strength: "clear" | "slight";
};

export type JudgeResult = {
  typeCode: TypeCode;
  scores: Scores;
  axes: AxisResult[];
};

export class InvalidAnswersError extends Error {
  readonly code = "INVALID_ANSWERS";
  constructor(
    message: string,
    /** 클라이언트가 이동할 첫 미응답 문항 인덱스(0부터). 알 수 없으면 0. */
    readonly firstMissingIndex = 0,
  ) {
    super(message);
    this.name = "InvalidAnswersError";
  }
}

function emptyScores(): Scores {
  return { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };
}

/** 극(pole) 목록을 직접 받아 판정한다. 문항 순서와 무관하다. */
export function judgePoles(poles: readonly Pole[]): JudgeResult {
  const scores = emptyScores();
  for (const pole of poles) scores[pole] += 1;

  const axes: AxisResult[] = AXES.map((axis) => {
    const [first, second] = AXIS_POLES[axis];
    const firstScore = scores[first];
    const secondScore = scores[second];
    if (firstScore + secondScore !== QUESTIONS_PER_AXIS) {
      throw new InvalidAnswersError(
        `${axis} 지표 응답 수가 ${firstScore + secondScore}개입니다(기대값 ${QUESTIONS_PER_AXIS}).`,
      );
    }
    if (firstScore === secondScore) {
      // 구조상 발생하지 않지만, 임의의 기본 극으로 처리하지 않는다.
      throw new InvalidAnswersError(`${axis} 지표가 동점입니다.`);
    }
    const winner = firstScore > secondScore ? first : second;
    const diff = Math.abs(firstScore - secondScore);
    return {
      axis,
      first,
      second,
      firstScore,
      secondScore,
      winner,
      strength: diff === QUESTIONS_PER_AXIS ? "clear" : "slight",
    };
  });

  const typeCode = axes.map((a) => a.winner).join("") as TypeCode;
  return { typeCode, scores, axes };
}

/** 응답(A/B 배열)을 문항 세트의 pole 매핑으로 변환해 판정한다. */
export function judge(questionSet: QuestionSet, answers: readonly (Answer | null | undefined)[]): JudgeResult {
  const questions = [...questionSet.questions].sort((a, b) => a.order - b.order);
  if (questions.length !== QUESTIONS_PER_SET) {
    throw new InvalidAnswersError(`문항 세트의 문항 수가 ${questions.length}개입니다.`);
  }
  const missing = questions.findIndex((_, i) => answers[i] !== "A" && answers[i] !== "B");
  if (missing !== -1 || answers.length !== QUESTIONS_PER_SET) {
    throw new InvalidAnswersError("응답하지 않은 문항이 있습니다.", missing === -1 ? 0 : missing);
  }

  const poles = questions.map((q, i) => {
    const option = q.options.find((o) => o.key === answers[i]);
    if (!option) throw new InvalidAnswersError(`${q.id} 문항의 선택지를 찾을 수 없습니다.`, i);
    if (!(AXIS_POLES[q.axis] as readonly Pole[]).includes(option.pole)) {
      throw new InvalidAnswersError(`${q.id} 문항의 극이 지표와 맞지 않습니다.`, i);
    }
    return option.pole;
  });

  return judgePoles(poles);
}

/** DB 저장용: 각 지표 첫 번째 극 득점(반대 극 = 3 - 값). */
export function toFirstPoleScores(scores: Scores) {
  return { scoreE: scores.E, scoreS: scores.S, scoreT: scores.T, scoreJ: scores.J };
}

/** DB의 첫 번째 극 득점으로부터 전체 점수를 복원한다. */
export function fromFirstPoleScores(s: { scoreE: number; scoreS: number; scoreT: number; scoreJ: number }): Scores {
  const n = QUESTIONS_PER_AXIS;
  return { E: s.scoreE, I: n - s.scoreE, S: s.scoreS, N: n - s.scoreS, T: s.scoreT, F: n - s.scoreT, J: s.scoreJ, P: n - s.scoreJ };
}

/** 점수로부터 지표별 결과를 만든다(결과 페이지 표시용). */
export function axesFromScores(scores: Scores): AxisResult[] {
  const poles: Pole[] = [];
  for (const pole of Object.keys(scores) as Pole[]) {
    for (let i = 0; i < scores[pole]; i++) poles.push(pole);
  }
  return judgePoles(poles).axes;
}
