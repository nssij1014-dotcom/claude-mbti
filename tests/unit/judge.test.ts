import { describe, expect, it } from "vitest";
import { InvalidAnswersError, judge, judgePoles, fromFirstPoleScores, toFirstPoleScores } from "@core/judge";
import type { Pole } from "@core/types";
import { getCurrentQuestionSet } from "@/lib/content";

// PRD 3.1 판정 테스트 케이스. 각 지표 응답을 출제 순서(EI,SN,TF,JP 교차)대로 펼친다.
function interleave(ei: Pole[], sn: Pole[], tf: Pole[], jp: Pole[]): Pole[] {
  const out: Pole[] = [];
  for (let i = 0; i < 3; i++) out.push(ei[i]!, sn[i]!, tf[i]!, jp[i]!);
  return out;
}

describe("judgePoles — PRD 3.1 테스트 케이스", () => {
  it("TC-1: 모두 3:0 → ESTJ", () => {
    const r = judgePoles(interleave(["E", "E", "E"], ["S", "S", "S"], ["T", "T", "T"], ["J", "J", "J"]));
    expect(r.typeCode).toBe("ESTJ");
    expect(r.axes.every((a) => a.strength === "clear")).toBe(true);
  });
  it("TC-2: INFP", () => {
    expect(judgePoles(interleave(["I", "I", "I"], ["N", "N", "N"], ["F", "F", "F"], ["P", "P", "P"])).typeCode).toBe("INFP");
  });
  it("TC-3: INTP (모두 2:1)", () => {
    const r = judgePoles(interleave(["E", "I", "I"], ["N", "S", "N"], ["T", "F", "T"], ["J", "P", "P"]));
    expect(r.typeCode).toBe("INTP");
    expect(r.axes.every((a) => a.strength === "slight")).toBe(true);
    expect(r.scores).toMatchObject({ I: 2, E: 1, N: 2, S: 1, T: 2, F: 1, P: 2, J: 1 });
  });
  it("TC-4: ESFJ", () => {
    expect(judgePoles(interleave(["E", "E", "I"], ["S", "N", "S"], ["F", "F", "T"], ["J", "J", "P"])).typeCode).toBe("ESFJ");
  });
  it("TC-5: 응답 11개 → INVALID_ANSWERS", () => {
    const poles = interleave(["E", "E", "E"], ["S", "S", "S"], ["T", "T", "T"], ["J", "J", "J"]).slice(0, 11);
    expect(() => judgePoles(poles)).toThrow(InvalidAnswersError);
  });
  it("TC-6: E/I 지표에 4개 응답 → INVALID_ANSWERS", () => {
    const poles: Pole[] = ["E", "E", "I", "I", "S", "S", "N", "T", "T", "F", "J", "J", "P"];
    expect(() => judgePoles(poles)).toThrow(InvalidAnswersError);
  });
});

describe("judge — 문항 세트 매핑", () => {
  const qs = getCurrentQuestionSet();
  it("모두 A 선택 시 ESTP (PRD 3.2)", () => {
    expect(judge(qs, Array(12).fill("A")).typeCode).toBe("ESTP");
  });
  it("모두 B 선택 시 INFJ", () => {
    expect(judge(qs, Array(12).fill("B")).typeCode).toBe("INFJ");
  });
  it("미응답이 있으면 첫 미응답 인덱스를 알려 준다", () => {
    const answers = Array(12).fill("A");
    answers[4] = null;
    try {
      judge(qs, answers);
      expect.unreachable();
    } catch (e) {
      expect(e).toBeInstanceOf(InvalidAnswersError);
      expect((e as InvalidAnswersError).firstMissingIndex).toBe(4);
    }
  });
  it("길이가 12가 아니면 거부", () => {
    expect(() => judge(qs, Array(13).fill("A"))).toThrow(InvalidAnswersError);
  });
  it("DB 점수 저장·복원이 왕복한다", () => {
    const r = judge(qs, ["A", "B", "A", "B", "A", "B", "A", "B", "A", "B", "A", "B"]);
    expect(fromFirstPoleScores(toFirstPoleScores(r.scores))).toEqual(r.scores);
  });
});
