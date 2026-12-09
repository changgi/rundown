import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { analyze, parseSessions, parseObjectives, parseTime, fmtTime, modeOf, gradeOf, bandOf, toCSV, SIGNALS } from "../assets/rundown.js";

const read = (f) => fs.readFileSync(path.join(process.cwd(), "data", f), "utf8");
const OBJ_KO = `1. 기록관리의 기본 원칙을 설명할 수 있다
2. 생성형 AI의 한계를 인식한다
3. 프롬프트를 직접 작성할 수 있다
4. 기관 업무에 적용 계획을 세운다
5. 평가와 환류를 설계한다`;
const OBJ_KO4 = OBJ_KO.split("\n").slice(0, 4).join("\n");
const OBJ_EN5 = `1. Explain the basic principles of records management
2. Recognise the limits of generative AI
3. Write a prompt by hand
4. Draft an application plan for the institution
5. Design evaluation and feedback`;
const OBJ_EN4 = OBJ_EN5.split("\n").slice(0, 4).join("\n");

const codes = (r) => r.findings.map((f) => f.code);
const has = (r, code) => codes(r).includes(code);

describe("시각·방식 읽기", () => {
  it("HH:MM을 분으로 바꾼다", () => {
    expect(parseTime("09:30")).toBe(570);
    expect(parseTime("9.05")).toBe(545);
    expect(parseTime("24:00")).toBe(null);
    expect(parseTime("9시")).toBe(null);
  });

  it("분을 다시 시각으로 쓴다", () => {
    expect(fmtTime(570)).toBe("09:30");
    expect(fmtTime(1025)).toBe("17:05");
  });

  it("방식을 한국어·영어로 읽는다", () => {
    expect(modeOf("강의")).toBe("lecture");
    expect(modeOf("실습")).toBe("practice");
    expect(modeOf("점심")).toBe("break");
    expect(modeOf("Wrap-up")).toBe("wrap");
    expect(modeOf("hands-on")).toBe("practice");
    expect(modeOf("알 수 없음")).toBe("other");
  });
});

describe("세션 파싱", () => {
  it("이름·분·방식·목표를 읽는다", () => {
    const { sessions, errors } = parseSessions("여는 말, 10, 강의, 1\n실습: 작성, 60분, 실습, 2·3");
    expect(errors.length).toBe(0);
    expect(sessions[0]).toMatchObject({ name: "여는 말", minutes: 10, mode: "lecture", objectives: [1] });
    expect(sessions[1]).toMatchObject({ name: "실습: 작성", minutes: 60, mode: "practice", objectives: [2, 3] });
  });

  it("주석·빈 줄은 건너뛴다", () => {
    const { sessions } = parseSessions("# 하루\n\n여는 말, 10, 강의");
    expect(sessions.length).toBe(1);
  });

  it("필드가 모자란 줄은 이유와 줄 번호로 남긴다", () => {
    const { errors } = parseSessions("여는 말, 10, 강의\n이름만");
    expect(errors[0].line).toBe(2);
    expect(errors[0].reason).toBe("fields");
  });

  it("목표 목록은 번호를 읽고, 없으면 순서를 쓴다", () => {
    expect(parseObjectives("1. 하나\n2) 둘\n셋")).toEqual([
      { n: 1, text: "하나" },
      { n: 2, text: "둘" },
      { n: 3, text: "셋" },
    ]);
  });
});

describe("시간 정합", () => {
  it("가용 시간을 넘기면 높은 심각도", () => {
    const r = analyze({ text: "강의, 300, 강의\n실습, 200, 실습", objectives: "", start: "09:00", end: "13:00" });
    expect(has(r, "over_time")).toBe(true);
    expect(r.signals.fit.score).toBeLessThan(20);
    expect(r.stats.over).toBe(260);
  });

  it("30분 넘게 비면 잔여 시간을 알린다", () => {
    const r = analyze({ text: "강의, 60, 강의", objectives: "", start: "09:00", end: "12:00" });
    expect(has(r, "unused_time")).toBe(true);
    expect(r.stats.leftover).toBe(120);
  });

  it("딱 맞으면 만점", () => {
    const r = analyze({ text: "강의, 60, 강의\n실습, 60, 실습\n정리, 20, 정리", objectives: "", start: "09:00", end: "11:20" });
    expect(r.signals.fit.score).toBe(20);
  });

  it("시작이 종료보다 늦으면 시간 문제로 센다", () => {
    const r = analyze({ text: "강의, 60, 강의", objectives: "", start: "14:00", end: "09:00" });
    expect(has(r, "bad_time")).toBe(true);
  });
});

describe("실습·연속 강의·휴식", () => {
  it("실습이 30% 미만이면 감점", () => {
    const r = analyze({ text: "강의, 100, 강의\n실습, 10, 실습\n휴식, 10, 휴식", objectives: "", start: "09:00", end: "11:00" });
    expect(has(r, "low_practice")).toBe(true);
    expect(r.signals.practice.ratio).toBeLessThan(0.3);
  });

  it("50분 넘는 연속 강의를 센다", () => {
    const r = analyze({ text: "강의1, 40, 강의\n강의2, 40, 강의", objectives: "", start: "09:00", end: "10:00" });
    expect(r.signals.lecture.runs).toBe(1);
  });

  it("실습이 끼면 연속이 끊긴다", () => {
    const r = analyze({ text: "강의1, 40, 강의\n실습, 20, 실습\n강의2, 40, 강의", objectives: "", start: "09:00", end: "10:00" });
    expect(r.signals.lecture.runs).toBe(0);
  });

  it("90분 넘게 쉬지 않으면 알린다", () => {
    const r = analyze({ text: "강의1, 60, 강의\n강의2, 40, 강의", objectives: "", start: "09:00", end: "11:00" });
    expect(has(r, "long_no_break")).toBe(true);
  });

  it("4시간이 넘는데 점심이 없으면 알린다", () => {
    const r = analyze({ text: "강의, 120, 강의\n휴식, 10, 휴식\n실습, 130, 실습", objectives: "", start: "09:00", end: "14:30" });
    expect(has(r, "lunch_missing")).toBe(true);
  });

  it("점심 40분이 있으면 통과", () => {
    const r = analyze({ text: "강의, 150, 강의\n점심, 40, 휴식\n실습, 110, 실습", objectives: "", start: "09:00", end: "14:00" });
    expect(has(r, "lunch_missing")).toBe(false);
  });
});

describe("목표·균형·마무리", () => {
  it("어느 세션에도 없는 목표를 찾는다", () => {
    const r = analyze({ text: "강의, 60, 강의, 1\n실습, 40, 실습, 2", objectives: "1. 하나\n2. 둘\n3. 셋", start: "09:00", end: "10:40" });
    const f = r.findings.find((x) => x.code === "objective_uncovered");
    expect(f.data.n).toBe(3);
  });

  it("목표를 안 적으면 커버 신호는 만점", () => {
    const r = analyze({ text: "강의, 60, 강의", objectives: "", start: "09:00", end: "10:00" });
    expect(r.signals.objectives.score).toBe(14);
  });

  it("한 세션이 45%를 넘으면 알린다", () => {
    const r = analyze({ text: "긴 강의, 100, 강의\n실습, 40, 실습\n정리, 10, 정리", objectives: "", start: "09:00", end: "11:30" });
    expect(has(r, "session_dominant")).toBe(true);
  });

  it("마무리 세션이 없으면 알린다", () => {
    const r = analyze({ text: "강의, 60, 강의\n실습, 60, 실습", objectives: "", start: "09:00", end: "11:00" });
    expect(has(r, "no_wrap")).toBe(true);
  });

  it("마무리가 있으면 통과", () => {
    const r = analyze({ text: "강의, 60, 강의\n실습, 60, 실습\n정리, 20, 정리", objectives: "", start: "09:00", end: "11:20" });
    expect(has(r, "no_wrap")).toBe(false);
  });
});

describe("입력 문제", () => {
  it("이름 없는 세션·0분·모르는 방식을 센다", () => {
    const r = analyze({ text: ", 0, 이상한방식", objectives: "", start: "09:00", end: "10:00" });
    const c = codes(r);
    expect(c).toContain("empty_name");
    expect(c).toContain("zero_minutes");
    expect(c).toContain("unknown_mode");
  });

  it("휴식은 이름이 같아도 문제가 아니다", () => {
    const r = analyze({ text: "강의, 40, 강의\n휴식, 10, 휴식\n실습, 40, 실습\n휴식, 10, 휴식\n정리, 10, 정리", objectives: "", start: "09:00", end: "10:50" });
    expect(codes(r)).not.toContain("dup_name");
  });

  it("세션이 없으면 알린다", () => {
    const r = analyze({ text: "", objectives: "", start: "09:00", end: "10:00" });
    expect(has(r, "no_sessions")).toBe(true);
  });
});

describe("표본", () => {
  it("시간이 넘치는 표본", () => {
    const r = analyze({ text: read("sample-heavy-ko.md"), objectives: OBJ_KO, start: "09:30", end: "17:30" });
    expect(r.score).toBe(43);
    expect(r.grade).toBe("F");
    expect(r.stats.over).toBe(20);
    expect(r.signals.practice.ratio).toBeLessThan(0.1);
  });

  it("균형이 맞은 표본", () => {
    const r = analyze({ text: read("sample-clean-ko.md"), objectives: OBJ_KO4, start: "09:30", end: "13:00" });
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.findings.length).toBe(0);
  });

  it("영문 표본", () => {
    expect(analyze({ text: read("sample-heavy-en.md"), objectives: OBJ_EN5, start: "09:30", end: "17:30" }).score).toBe(43);
    expect(analyze({ text: read("sample-clean-en.md"), objectives: OBJ_EN4, start: "09:30", end: "13:00" }).score).toBe(100);
  });

  it("신호 가중치 합이 100", () => {
    expect(SIGNALS.reduce((a, s) => a + s.max, 0)).toBe(100);
  });

  it("등급 경계", () => {
    expect(gradeOf(90)).toBe("A+");
    expect(gradeOf(89.9)).toBe("A");
    expect(gradeOf(45)).toBe("D");
    expect(gradeOf(44.9)).toBe("F");
    expect(bandOf(90)).toBe("ready");
    expect(bandOf(70)).toBe("partial");
    expect(bandOf(69.9)).toBe("poor");
  });
});

describe("진행표 내보내기", () => {
  it("CSV는 BOM으로 시작하고 시각을 담는다", () => {
    const r = analyze({ text: "여는 말, 10, 강의, 1\n정리, 20, 정리", objectives: "1. 하나", start: "09:30", end: "10:30" });
    const csv = toCSV(r);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv).toContain("09:30");
    expect(csv).toContain("09:40");
    expect(csv.split("\r\n").length).toBe(4);
  });

  it("시각이 순서대로 붙는다", () => {
    const r = analyze({ text: "여는 말, 10, 강의\n강의, 50, 강의\n휴식, 10, 휴식\n정리, 20, 정리", objectives: "", start: "09:30", end: "11:00" });
    expect(r.rows.map((s) => [fmtTime(s.from), fmtTime(s.to)])).toEqual([
      ["09:30", "09:40"],
      ["09:40", "10:30"],
      ["10:30", "10:40"],
      ["10:40", "11:00"],
    ]);
  });
});
