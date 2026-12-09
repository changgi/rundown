/*!
 * app.js — Rundown 화면. 판정은 rundown.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, SIGNALS, MODES, fmtTime, VERSION, escapeHtml } from "./rundown.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";

const MODE_LABEL = {
  ko: { lecture: "강의", practice: "실습", discussion: "토론", share: "발표", break: "휴식", transit: "이동", wrap: "정리", other: "기타" },
  en: { lecture: "Lecture", practice: "Practice", discussion: "Discussion", share: "Sharing", break: "Break", transit: "Travel", wrap: "Wrap-up", other: "Other" },
};
const modeName = (m) => MODE_LABEL[EN ? "en" : "ko"][m] || m;

const OBJ = {
  ko: {
    heavy: [
      "1. 기록관리의 기본 원칙을 설명할 수 있다",
      "2. 생성형 AI의 한계를 인식한다",
      "3. 프롬프트를 직접 작성할 수 있다",
      "4. 기관 업무에 적용 계획을 세운다",
      "5. 평가와 환류를 설계한다",
    ],
    clean: [
      "1. 기록관리의 기본 원칙을 설명할 수 있다",
      "2. 생성형 AI의 한계를 인식한다",
      "3. 프롬프트를 직접 작성할 수 있다",
      "4. 기관 업무에 적용 계획을 세운다",
    ],
  },
  en: {
    heavy: [
      "1. Explain the basic principles of records management",
      "2. Recognise the limits of generative AI",
      "3. Write a prompt by hand",
      "4. Draft an application plan for the institution",
      "5. Design evaluation and feedback",
    ],
    clean: [
      "1. Explain the basic principles of records management",
      "2. Recognise the limits of generative AI",
      "3. Write a prompt by hand",
      "4. Draft an application plan for the institution",
    ],
  },
};

const START_END = {
  heavy: { start: "09:30", end: "17:30" },
  clean: { start: "09:30", end: "13:00" },
};

const T = {
  ko: {
    status: (s) => `${s.sessions}세션 · 배정 ${NF.format(s.assigned)}분 · 가용 ${NF.format(s.usable)}분`,
    empty: "세션을 기다리는 중입니다.",
    noDoc: "점검할 세션이 없습니다.",
    band: {
      ready: "시간 배분 양호 — 진행표를 그대로 쓸 수 있습니다",
      partial: "부분 정합 — 고칠 곳이 남아 있습니다",
      poor: "시간이 맞지 않음 — 진행표와 고칠 곳부터 보세요",
    },
    scoreNote: (v) => `기준 ${v}`,
    signalsNote: (n) => `${n} / 8 신호 충족`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "어긋난 곳을 찾지 못했습니다. 남은 것은 운영의 몫입니다.",
    kpi: {
      assigned: (v) => `${NF.format(v)}분`,
      usable: (v) => `${NF.format(v)}분`,
      left: (over, left) => (over > 0 ? `${NF.format(over)}분 초과` : `${NF.format(left)}분 남음`),
      practice: (r) => `${Math.round(r * 100)}%`,
    },
    timelineNote: (n) => `${n}개 세션 · 가로폭은 분에 비례`,
    scriptNote: (n) => `${n}줄`,
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 브라우저 권한을 확인해 주세요.",
    savedMd: "Markdown 파일을 저장했습니다.",
    savedCsv: "CSV 파일을 저장했습니다.",
    printTitle: "연수 진행 대본",
    minUnit: "분",
    objLabel: "목표",
    reportStatus: "인쇄 대화상자에서 PDF로 저장할 수 있습니다.",
    scriptHead: (a, b) => `진행 대본 — ${a}–${b}`,
    next: (name) => `다음: ${name}`,
    endLine: "끝.",
    scriptWarn: (n) => `고칠 곳 ${n}건은 보고서에서 확인하세요.`,
    findings: "고칠 곳",
    signals: {
      fit: { name: "시간 정합", ev: (s) => `가용 ${s.usable}분 · 배정 ${s.assigned}분 · 초과 ${s.over}분 · 잔여 ${s.leftover}분`, next: "세션 분을 줄이거나 종료 시각을 늦추세요." },
      practice: { name: "실습 비율", ev: (s) => `실습·토론·발표 ${s.active}분 · ${Math.round(s.ratio * 100)}%`, next: "듣기만 하는 시간을 실습·토론으로 바꾸세요. 기준은 30%입니다." },
      lecture: { name: "연속 강의", ev: (s) => `50분 넘는 구간 ${s.runs}곳`, next: "강의를 50분 이하로 끊고 그 사이에 질문·실습을 넣으세요." },
      breaks: { name: "휴식", ev: (s) => `90분 넘게 쉬지 않은 구간 ${s.noBreak}곳 · 점심 ${s.lunch ? "있음" : "없음"}`, next: "90분마다 10분, 점심은 40분 이상 확보하세요." },
      objectives: { name: "목표 커버", ev: (s) => `목표 ${s.total}개 · 어느 세션에도 없는 목표 ${s.uncovered}개`, next: "빠진 목표를 다루는 세션을 넣거나, 목표에서 빼세요." },
      balance: { name: "배분 균형", ev: (s) => (s.dominant ? `가장 긴 세션이 ${Math.round(s.dominant.share * 100)}%` : "한 세션이 45%를 넘지 않음"), next: "한 세션에 45% 이상 몰리면 두세 개로 나누세요." },
      wrap: { name: "마무리", ev: (s) => (s.ok ? "마지막 세션이 정리·질의" : "마지막 세션이 정리가 아님"), next: "마지막 10~20분은 정리·질의로 두세요." },
      input: { name: "입력", ev: (s) => `입력 문제 ${s.issues}건`, next: "빈 이름·중복 이름·0분 세션·알 수 없는 방식을 고치세요." },
    },
    code: {
      over_time: { title: "가용 시간을 넘김", fix: (d) => `배정한 시간이 가용 시간보다 ${NF.format(d.over)}분 많습니다(${NF.format(d.assigned)}분 / ${NF.format(d.usable)}분). 세션을 줄이거나 종료 시각을 ${NF.format(d.over)}분 늦추세요.` },
      unused_time: { title: "쓰지 않는 시간", fix: (d) => `가용 시간 중 ${NF.format(d.leftover)}분이 비어 있습니다. 질의·정리 시간을 넣거나 시작·종료 시각을 좁히세요.` },
      low_practice: { title: "실습이 적음", fix: (d) => `실습·토론·발표가 ${Math.round(d.ratio * 100)}%(${NF.format(d.active)}분)입니다. 기준 30%보다 낮습니다.` },
      long_lecture: { title: "50분 넘는 연속 강의", fix: (d) => `「${d.name}」까지 강의가 ${d.run}분 이어졌습니다. 50분마다 한 번 끊으세요.` },
      long_no_break: { title: "90분 넘게 쉬지 않음", fix: (d) => `「${d.name}」 전까지 ${d.run}분 동안 휴식이 없습니다. 10분이라도 넣으세요.` },
      lunch_missing: { title: "점심 시간 없음", fix: () => "하루가 4시간을 넘습니다. 40분 이상의 점심(또는 긴 휴식)을 11:30~13:30 사이에 두세요." },
      objective_uncovered: { title: "어느 세션에도 없는 목표", fix: (d) => `목표 ${d.n} 「${d.text}」을(를) 다루는 세션이 없습니다.` },
      objective_unknown: { title: "목록에 없는 목표 번호", fix: (d) => `세션이 목표 ${d.n}을(를) 가리키지만 목표 목록에 없습니다.` },
      session_dominant: { title: "한 세션에 몰린 시간", fix: (d) => `「${d.name}」이 ${NF.format(d.minutes)}분으로 전체의 ${Math.round(d.share * 100)}%입니다. 나누세요.` },
      no_wrap: { title: "마무리가 없음", fix: (d) => `마지막 세션이 「${d.name || "—"}」입니다. 정리·질의 세션을 마지막에 두세요.` },
      empty_name: { title: "이름 없는 세션", fix: () => "세션 이름을 적으세요." },
      dup_name: { title: "같은 이름의 세션", fix: (d) => `「${d.name}」이 두 번 있습니다. 구분되는 이름으로 바꾸세요.` },
      zero_minutes: { title: "0분 세션", fix: (d) => `「${d.name || "—"}」의 시간이 0이거나 숫자가 아닙니다.` },
      unknown_mode: { title: "알 수 없는 방식", fix: (d) => `방식 「${d.word || "—"}」을(를) 읽지 못했습니다. 강의·실습·토론·발표·휴식·이동·정리 중 하나로 적으세요.` },
      bad_time: { title: "시작·종료 시각 확인", fix: () => "시작과 종료 시각을 24시간제(HH:MM)로 적고, 종료가 시작보다 뒤인지 확인하세요." },
      parse_error: { title: "읽지 못한 줄", fix: (d) => `${d.line}번째 줄 「${d.text}」을(를) 읽지 못했습니다. 이름과 분을 쉼표로 나눠 적으세요.` },
      no_sessions: { title: "세션이 없음", fix: () => "한 줄에 하나씩 세션을 적으세요." },
    },
    where: (f) => (f.data && f.data.line ? `${f.data.line}번째 줄` : "전체"),
    report: (r) => [
      `세션 ${r.stats.sessions}개 · 배정 ${NF.format(r.stats.assigned)}분 · 가용 ${NF.format(r.stats.usable)}분(${fmtTime(r.start || 0)}–${fmtTime(r.end || 0)}) — 이 조건에서 검사했습니다.`,
      r.stats.over > 0
        ? `배정이 가용보다 ${NF.format(r.stats.over)}분 많습니다. 방식별로는 강의 ${r.byMode.lecture}분, 실습 ${r.byMode.practice}분, 토론 ${r.byMode.discussion}분, 발표 ${r.byMode.share}분, 휴식 ${r.byMode.break}분입니다.`
        : `배정이 가용보다 ${NF.format(r.stats.leftover)}분 적습니다. 방식별로는 강의 ${r.byMode.lecture}분, 실습 ${r.byMode.practice}분, 토론 ${r.byMode.discussion}분, 발표 ${r.byMode.share}분, 휴식 ${r.byMode.break}분입니다.`,
      `실습·토론·발표는 ${NF.format(r.signals.practice.active)}분으로 전체의 ${Math.round(r.stats.practiceRatio * 100)}%입니다(기준 30%).`,
      `50분을 넘긴 연속 강의 ${r.signals.lecture.runs}곳, 90분 넘게 쉬지 않은 구간 ${r.signals.breaks.noBreak}곳, 점심 ${r.signals.breaks.lunch ? "있음" : "없음"}.`,
      `학습목표 ${r.signals.objectives.total}개 중 ${r.signals.objectives.uncovered}개가 어느 세션에도 없습니다.`,
      r.stats.dominant
        ? `가장 긴 세션은 「${r.stats.dominant.name}」 ${NF.format(r.stats.dominant.minutes)}분(전체의 ${Math.round(r.stats.dominant.share * 100)}%)이고, 마지막 세션은 ${r.rows.length ? r.rows[r.rows.length - 1].name : "—"}입니다.`
        : `한 세션이 45%를 넘지 않습니다. 마지막 세션은 ${r.rows.length ? r.rows[r.rows.length - 1].name : "—"}입니다.`,
      `시간 배분 ${r.score.toFixed(1)}/100 (${r.grade}). 확인하지 못한 것: 교육 내용의 질, 참여자 수준, 강사 역량.`,
    ],
    scriptEmpty: "대본을 만들 세션이 없습니다.",
    fileTooBig: "1MB 이하 파일만 열 수 있습니다.",
    fileError: "파일을 읽지 못했습니다.",
  },
  en: {
    status: (s) => `${s.sessions} sessions · ${NF.format(s.assigned)} min planned · ${NF.format(s.usable)} min available`,
    empty: "Waiting for sessions.",
    noDoc: "No sessions to check.",
    band: {
      ready: "Well paced — the run sheet can be used as it is",
      partial: "Partly paced — some fixes remain",
      poor: "The day does not fit — start from the run sheet and the fixes",
    },
    scoreNote: (v) => `rules ${v}`,
    signalsNote: (n) => `${n} / 8 signals satisfied`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing out of place. What remains is delivery.",
    kpi: {
      assigned: (v) => `${NF.format(v)} min`,
      usable: (v) => `${NF.format(v)} min`,
      left: (over, left) => (over > 0 ? `${NF.format(over)} min over` : `${NF.format(left)} min left`),
      practice: (r) => `${Math.round(r * 100)}%`,
    },
    timelineNote: (n) => `${n} sessions · width is proportional to minutes`,
    scriptNote: (n) => `${n} lines`,
    copied: "Copied.",
    copyFail: "Could not copy. Check the browser permission.",
    savedMd: "Saved a Markdown file.",
    savedCsv: "Saved a CSV file.",
    printTitle: "Workshop run of show",
    minUnit: " min",
    objLabel: "Objective",
    reportStatus: "You can save a PDF from the print dialog.",
    scriptHead: (a, b) => `Run of show — ${a}–${b}`,
    next: (name) => `Next: ${name}`,
    endLine: "End.",
    scriptWarn: (n) => `${n} fixes are listed in the report.`,
    findings: "Fixes",
    signals: {
      fit: { name: "Time fit", ev: (s) => `${s.usable} min available · ${s.assigned} planned · ${s.over} over · ${s.leftover} spare`, next: "Cut session minutes or move the end time later." },
      practice: { name: "Practice share", ev: (s) => `${s.active} min of practice, discussion, sharing · ${Math.round(s.ratio * 100)}%`, next: "Turn listening time into practice or discussion. The benchmark is 30%." },
      lecture: { name: "Continuous lecture", ev: (s) => `${s.runs} runs over 50 minutes`, next: "Break lectures at 50 minutes and put questions or practice between them." },
      breaks: { name: "Breaks", ev: (s) => `${s.noBreak} runs without a break over 90 minutes · lunch ${s.lunch ? "yes" : "no"}`, next: "Ten minutes every 90 minutes; at least 40 minutes for lunch." },
      objectives: { name: "Objective cover", ev: (s) => `${s.total} objectives · ${s.uncovered} in no session`, next: "Add a session that covers the missing objective, or drop it." },
      balance: { name: "Balance", ev: (s) => (s.dominant ? `The longest session is ${Math.round(s.dominant.share * 100)}%` : "No session exceeds 45%"), next: "Split a session that takes more than 45% into two or three." },
      wrap: { name: "Closing", ev: (s) => (s.ok ? "The last session is a wrap-up" : "The last session is not a wrap-up"), next: "Keep the last 10–20 minutes for wrap-up and questions." },
      input: { name: "Input", ev: (s) => `${s.issues} input issues`, next: "Fix empty names, duplicates, zero-minute sessions and unknown modes." },
    },
    code: {
      over_time: { title: "More time planned than available", fix: (d) => `The plan is ${NF.format(d.over)} minutes longer than the day (${NF.format(d.assigned)} / ${NF.format(d.usable)} min). Cut sessions or move the end time ${NF.format(d.over)} minutes later.` },
      unused_time: { title: "Time left unused", fix: (d) => `${NF.format(d.leftover)} minutes of the day are unassigned. Add questions or wrap-up, or narrow the start and end times.` },
      low_practice: { title: "Little practice", fix: (d) => `Practice, discussion and sharing take ${Math.round(d.ratio * 100)}% (${NF.format(d.active)} min), below the 30% benchmark.` },
      long_lecture: { title: "Lecture over 50 minutes", fix: (d) => `The lecture runs ${d.run} minutes up to “${d.name}”. Break it every 50 minutes.` },
      long_no_break: { title: "Over 90 minutes without a break", fix: (d) => `${d.run} minutes pass without a break before “${d.name}”. Add ten minutes.` },
      lunch_missing: { title: "No lunch break", fix: () => "The day is longer than four hours. Put a 40-minute lunch (or long break) between 11:30 and 13:30." },
      objective_uncovered: { title: "Objective in no session", fix: (d) => `No session covers objective ${d.n}, “${d.text}”.` },
      objective_unknown: { title: "Objective number not in the list", fix: (d) => `A session points to objective ${d.n}, which is not in the list.` },
      session_dominant: { title: "One session takes too much", fix: (d) => `“${d.name}” takes ${NF.format(d.minutes)} minutes, ${Math.round(d.share * 100)}% of the day. Split it.` },
      no_wrap: { title: "No closing", fix: (d) => `The last session is “${d.name || "—"}”. Put a wrap-up or question session at the end.` },
      empty_name: { title: "Session without a name", fix: () => "Give the session a name." },
      dup_name: { title: "Duplicate session name", fix: (d) => `“${d.name}” appears twice. Make the names distinct.` },
      zero_minutes: { title: "Zero-minute session", fix: (d) => `“${d.name || "—"}” has 0 minutes or not a number.` },
      unknown_mode: { title: "Unknown mode", fix: (d) => `The mode “${d.word || "—"}” was not recognised. Use lecture, practice, discussion, share, break, transit or wrap.` },
      bad_time: { title: "Check the start and end times", fix: () => "Write the times as HH:MM (24-hour) and make sure the end is after the start." },
      parse_error: { title: "Line not read", fix: (d) => `Line ${d.line}, “${d.text}”, was not read. Separate the name and minutes with a comma.` },
      no_sessions: { title: "No sessions", fix: () => "Write one session per line." },
    },
    where: (f) => (f.data && f.data.line ? `line ${f.data.line}` : "whole plan"),
    report: (r) => [
      `${r.stats.sessions} sessions · ${NF.format(r.stats.assigned)} minutes planned · ${NF.format(r.stats.usable)} minutes available (${fmtTime(r.start || 0)}–${fmtTime(r.end || 0)}) — checked under these conditions.`,
      r.stats.over > 0
        ? `The plan is ${NF.format(r.stats.over)} minutes longer than the day. By mode: lecture ${r.byMode.lecture}, practice ${r.byMode.practice}, discussion ${r.byMode.discussion}, sharing ${r.byMode.share}, break ${r.byMode.break} minutes.`
        : `The plan is ${NF.format(r.stats.leftover)} minutes shorter than the day. By mode: lecture ${r.byMode.lecture}, practice ${r.byMode.practice}, discussion ${r.byMode.discussion}, sharing ${r.byMode.share}, break ${r.byMode.break} minutes.`,
      `Practice, discussion and sharing take ${NF.format(r.signals.practice.active)} minutes, ${Math.round(r.stats.practiceRatio * 100)}% of the plan (benchmark 30%).`,
      `${r.signals.lecture.runs} continuous lecture runs exceed 50 minutes, ${r.signals.breaks.noBreak} stretches go over 90 minutes without a break, and lunch is ${r.signals.breaks.lunch ? "present" : "missing"}.`,
      `Of ${r.signals.objectives.total} objectives, ${r.signals.objectives.uncovered} appear in no session.`,
      r.stats.dominant
        ? `The longest session is “${r.stats.dominant.name}” at ${NF.format(r.stats.dominant.minutes)} minutes (${Math.round(r.stats.dominant.share * 100)}% of the plan); the last session is ${r.rows.length ? r.rows[r.rows.length - 1].name : "—"}.`
        : `No session exceeds 45%. The last session is ${r.rows.length ? r.rows[r.rows.length - 1].name : "—"}.`,
      `Time allocation ${r.score.toFixed(1)}/100 (${r.grade}). Not checked: the quality of the content, the level of the participants, the skill of the instructor.`,
    ],
    scriptEmpty: "No sessions to script.",
    fileTooBig: "Only files up to 1MB can be opened.",
    fileError: "Could not read the file.",
  },
};

const t = T[EN ? "en" : "ko"];

/* ── 점검 ─────────────────────────────────────────────────────────────── */

async function loadSample(which) {
  try {
    const res = await fetch(`data/sample-${which}-${EN ? "en" : "ko"}.md`, { cache: "no-store" });
    if (!res.ok) throw new Error(String(res.status));
    return await res.text();
  } catch (e) {
    return "";
  }
}

async function useSample(which) {
  const text = await loadSample(which);
  $("#sessions-text").value = text;
  $("#objectives-text").value = (OBJ[EN ? "en" : "ko"][which] || []).join("\n");
  $("#start-time").value = START_END[which].start;
  $("#end-time").value = START_END[which].end;
  run();
}

function run() {
  const text = $("#sessions-text").value;
  if (!text.trim()) {
    state = null;
    renderEmpty();
    return;
  }
  state = analyze({
    text,
    objectives: $("#objectives-text").value,
    start: $("#start-time").value,
    end: $("#end-time").value,
  });
  render();
}

function count(r, sev) {
  return r.findings.filter((f) => f.severity === sev).length;
}

function renderEmpty() {
  $("#score").textContent = "—";
  $("#grade").textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#input-status").textContent = t.empty;
  $("#c-high").textContent = "0";
  $("#c-med").textContent = "0";
  $("#c-low").textContent = "0";
  $("#signal-bars").innerHTML = "";
  $("#signal-table tbody").innerHTML = "";
  $("#findings").innerHTML = "";
  $("#run-table tbody").innerHTML = "";
  $("#timeline").innerHTML = "";
  $("#legend").innerHTML = "";
  $("#script-body").innerHTML = "";
  $("#report-body").innerHTML = "";
  for (const id of ["#kpi-assigned", "#kpi-usable", "#kpi-left", "#kpi-practice"]) $(id).textContent = "—";
}

function render() {
  const r = state;
  $("#input-status").textContent = t.status(r.stats);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  $("#signals-note").textContent = t.signalsNote(SIGNALS.filter((s) => r.signals[s.key].score >= s.max * 0.9).length);
  $("#c-high").textContent = String(count(r, "high"));
  $("#c-med").textContent = String(count(r, "med"));
  $("#c-low").textContent = String(count(r, "low"));

  $("#kpi-assigned").textContent = t.kpi.assigned(r.stats.assigned);
  $("#kpi-usable").textContent = t.kpi.usable(r.stats.usable);
  $("#kpi-left").textContent = t.kpi.left(r.stats.over, r.stats.leftover);
  $("#kpi-practice").textContent = t.kpi.practice(r.stats.practiceRatio);

  renderBars(r);
  renderFindings(r);
  renderTimeline(r);
  renderTable(r);
  renderSignals(r);
  renderScript(r);
  renderReport(r);
}

function renderBars(r) {
  const box = $("#signal-bars");
  box.innerHTML = "";
  for (const s of SIGNALS) {
    const v = r.signals[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = t.signals[s.key].name;
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = Math.max(3, Math.round((v.score / v.max) * 100)) + "%";
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${Math.round(v.score)}/${v.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function renderFindings(r) {
  const ul = $("#findings");
  ul.innerHTML = "";
  const list = filter === "all" ? r.findings : r.findings.filter((f) => f.severity === filter);
  if (r.findings.length === 0 || (filter !== "all" && list.length === 0)) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    ul.appendChild(li);
    return;
  }
  for (const f of list) {
    const c = t.code[f.code] || { title: f.code, fix: () => "" };
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = c.title;
    const where = document.createElement("span");
    where.className = "finding__line";
    where.textContent = t.where(f);
    head.append(h, where);
    const text = document.createElement("p");
    text.className = "finding__text";
    text.textContent = c.fix(f.data);
    body.append(head, text);
    li.append(badge, body);
    ul.appendChild(li);
  }
}

function renderTimeline(r) {
  const box = $("#timeline");
  box.innerHTML = "";
  const total = Math.max(1, r.stats.over > 0 ? r.stats.assigned : r.stats.usable);
  const present = new Set();
  for (const s of r.sessions) present.add(s.mode);
  r.rows.forEach((s, i) => {
    const seg = document.createElement("div");
    seg.className = "tl-seg";
    seg.dataset.mode = s.mode;
    seg.style.flexGrow = String(Math.max(1, s.minutes));
    seg.style.flexBasis = "0";
    seg.setAttribute("role", "listitem");
    seg.setAttribute("title", `${fmtTime(s.from)}–${fmtTime(s.to)} · ${s.name} · ${s.minutes}${t.minUnit}`);
    seg.setAttribute("aria-label", `${i + 1}. ${s.name} ${fmtTime(s.from)}–${fmtTime(s.to)} ${s.minutes}${t.minUnit}`);
    const label = document.createElement("span");
    label.textContent = String(i + 1);
    seg.appendChild(label);
    if (s.to > (r.end || 0) && r.stats.over > 0) seg.dataset.over = "1";
    box.appendChild(seg);
  });
  $("#timeline-note").textContent = t.timelineNote(r.sessions.length);
  const legend = $("#legend");
  legend.innerHTML = "";
  for (const m of MODES) {
    if (!present.has(m)) continue;
    const li = document.createElement("li");
    li.dataset.mode = m;
    const dot = document.createElement("i");
    const span = document.createElement("span");
    span.textContent = `${modeName(m)} ${Math.round((r.byMode[m] / Math.max(1, r.stats.assigned)) * 100)}%`;
    li.append(dot, span);
    legend.appendChild(li);
  }
  void total;
}

function renderTable(r) {
  const tb = $("#run-table tbody");
  tb.innerHTML = "";
  r.rows.forEach((s, i) => {
    const tr = document.createElement("tr");
    if (r.stats.over > 0 && s.to > r.end) tr.dataset.over = "1";
    const cells = [
      String(i + 1),
      `${fmtTime(s.from)}–${fmtTime(s.to)}`,
      s.name || "—",
      modeName(s.mode),
      String(s.minutes),
      s.objectives.length ? s.objectives.join("·") : "—",
    ];
    cells.forEach((c, ci) => {
      const td = document.createElement(ci === 0 || ci === 4 ? "td" : "td");
      td.textContent = c;
      if (ci === 1 || ci === 4) td.className = "num";
      tr.appendChild(td);
    });
    tb.appendChild(tr);
  });
}

function renderSignals(r) {
  const tb = $("#signal-table tbody");
  tb.innerHTML = "";
  for (const s of SIGNALS) {
    const v = r.signals[s.key];
    const meta = t.signals[s.key];
    const tr = document.createElement("tr");
    const name = document.createElement("td");
    name.textContent = meta.name;
    const sc = document.createElement("td");
    sc.className = "num";
    sc.textContent = `${Math.round(v.score)} / ${v.max}`;
    const ev = document.createElement("td");
    ev.textContent = meta.ev(v);
    const nx = document.createElement("td");
    nx.textContent = meta.next;
    tr.append(name, sc, ev, nx);
    tb.appendChild(tr);
  }
}

/* ── 대본 ─────────────────────────────────────────────────────────────── */

function scriptLines() {
  if (!state) return [];
  const r = state;
  const out = [t.scriptHead(fmtTime(r.start || 0), fmtTime(r.end || 0))];
  r.rows.forEach((s, i) => {
    const parts = [`${fmtTime(s.from)}–${fmtTime(s.to)} · ${s.name || "—"} — ${s.minutes}${t.minUnit} · ${modeName(s.mode)}`];
    if (s.objectives.length) parts.push(`${t.objLabel} ${s.objectives.join("·")}`);
    out.push(parts.join(" · "));
    const next = r.rows[i + 1];
    out.push(next ? t.next(next.name || "—") : t.endLine);
  });
  if (r.findings.length) out.push(t.scriptWarn(r.findings.length));
  return out;
}

function renderScript(r) {
  const ol = $("#script-body");
  ol.innerHTML = "";
  const lines = scriptLines();
  if (!lines.length) {
    const li = document.createElement("li");
    li.textContent = t.scriptEmpty;
    ol.appendChild(li);
    return;
  }
  lines.forEach((line) => {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  });
  $("#script-note").textContent = t.scriptNote(lines.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

/* ── 내보내기 ─────────────────────────────────────────────────────────── */

function reportText() {
  if (!state) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function scriptText() {
  if (!state) return "";
  return [`# ${t.printTitle}`, ""].concat(scriptLines()).join("\n\n") + "\n";
}

function scheduleCsv() {
  if (!state) return "";
  const rows = [["order", "start", "end", "session", "mode", "minutes", "objectives"]];
  state.rows.forEach((s, i) => rows.push([String(i + 1), fmtTime(s.from), fmtTime(s.to), s.name, s.mode, String(s.minutes), s.objectives.join("·")]));
  const esc = (v) => '"' + String(v).replace(/"/g, '""') + '"';
  return "\uFEFF" + rows.map((row) => row.map(esc).join(",")).join("\r\n") + "\r\n";
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

/* ── 이벤트 ───────────────────────────────────────────────────────────── */

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#start-time").addEventListener("change", run);
  $("#end-time").addEventListener("change", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#sessions-text").value = "";
    $("#objectives-text").value = "";
    state = null;
    renderEmpty();
    $("#sessions-text").focus();
  });
  $("#sample-heavy").addEventListener("click", () => useSample("heavy"));
  $("#sample-heavy-2").addEventListener("click", () => useSample("heavy"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 1024 * 1024) {
      $("#input-status").textContent = t.fileTooBig;
      return;
    }
    try {
      $("#sessions-text").value = await file.text();
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state) renderFindings(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    download("rundown-report.md", reportText() + "\n", "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    download("rundown-schedule.csv", scheduleCsv(), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());

  $("#copy-script").addEventListener("click", () => copyText(scriptText(), $("#script-status")));
  $("#export-script").addEventListener("click", () => {
    download("rundown-script.md", scriptText(), "text/markdown;charset=utf-8");
    $("#script-status").textContent = t.savedMd;
  });
  $("#print-plan").addEventListener("click", () => window.print());
}

wire();
useSample("heavy");
