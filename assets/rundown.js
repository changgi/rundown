/*!
 * rundown.js — 연수·강연 하루의 시간 배분 검사 엔진 (의존 0, 브라우저·Node 공용)
 *
 * 세션 목록(이름·분·방식·목표)을 읽어 시작·종료 시각을 계산하고,
 * 가용 시간과의 정합, 실습 비율, 연속 강의, 휴식·점심, 목표 커버, 배분 균형, 마무리를 셉니다.
 * 교육 내용의 질은 판정하지 않습니다 — 시간과 구성만 셉니다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const SIGNALS = [
  { key: "fit", max: 20 },
  { key: "practice", max: 14 },
  { key: "lecture", max: 14 },
  { key: "breaks", max: 12 },
  { key: "objectives", max: 14 },
  { key: "balance", max: 8 },
  { key: "wrap", max: 8 },
  { key: "input", max: 10 },
];

export const MODES = ["lecture", "practice", "discussion", "share", "break", "transit", "wrap", "other"];

const MODE_WORDS = {
  lecture: ["강의", "이론", "설명", "특강", "lecture", "talk", "theory"],
  practice: ["실습", "연습", "실기", "워크숍", "workshop", "practice", "hands-on", "exercise", "lab"],
  discussion: ["토론", "토의", "조별", "discussion", "debate", "group"],
  share: ["발표", "공유", "사례", "share", "presentation", "showcase"],
  break: ["휴식", "쉼", "점심", "식사", "break", "lunch", "recess", "coffee"],
  transit: ["이동", "이동시간", "move", "transit", "travel"],
  wrap: ["정리", "마무리", "질의응답", "질의", "종합", "wrap", "closing", "summary", "q&a", "feedback"],
};

const ACTIVE = new Set(["practice", "discussion", "share"]);
const PASSIVE = new Set(["lecture", "share"]);

function clamp(n, lo, hi) {
  return Math.max(lo, Math.min(hi, n));
}

export function gradeOf(score) {
  if (score >= 90) return "A+";
  if (score >= 80) return "A";
  if (score >= 70) return "B";
  if (score >= 60) return "C";
  if (score >= 45) return "D";
  return "F";
}

export function bandOf(score) {
  if (score >= 90) return "ready";
  if (score >= 70) return "partial";
  return "poor";
}

export function parseTime(s) {
  const m = /^(\d{1,2})\s*[:.]\s*(\d{2})$/.exec(String(s || "").trim());
  if (!m) return null;
  const h = Number(m[1]);
  const mi = Number(m[2]);
  if (h > 23 || mi > 59) return null;
  return h * 60 + mi;
}

export function fmtTime(min) {
  const t = ((Math.round(min) % 1440) + 1440) % 1440;
  const h = Math.floor(t / 60);
  const m = t % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function modeOf(word) {
  const w = String(word || "").trim().toLowerCase();
  for (const [mode, words] of Object.entries(MODE_WORDS)) {
    if (words.some((x) => w === x || w.includes(x))) return mode;
  }
  return "other";
}

export function parseSessions(text) {
  const lines = String(text || "").replace(/\r\n?/g, "\n").split("\n");
  const sessions = [];
  const errors = [];
  lines.forEach((raw, i) => {
    const line = raw.trim();
    if (!line || line.startsWith("#") || line.startsWith("//")) return;
    const parts = line.split(/\s*[,|\t]\s*/).map((s) => s.trim()).filter((s, idx, arr) => !(idx === arr.length - 1 && s === ""));
    if (parts.length < 2) {
      errors.push({ line: i + 1, text: line, reason: "fields" });
      return;
    }
    const name = parts[0];
    const minutesRaw = String(parts[1] || "").replace(/\s*(분|min|minutes?)\s*$/i, "");
    const minutes = Number(minutesRaw);
    const mode = modeOf(parts[2] || "");
    const objRaw = parts.slice(3).join(" ");
    const objectives = (objRaw.match(/\d+/g) || []).map(Number);
    sessions.push({
      index: sessions.length,
      line: i + 1,
      name,
      minutes: Number.isFinite(minutes) ? minutes : 0,
      minutesBad: !Number.isFinite(minutes) || minutes <= 0,
      modeRaw: parts[2] || "",
      mode,
      objectives,
    });
  });
  return { sessions, errors };
}

export function parseObjectives(text) {
  const lines = String(text || "").replace(/\r\n?/g, "\n").split("\n").map((s) => s.trim()).filter(Boolean);
  return lines.map((line, i) => {
    const m = /^(\d{1,2})[.)]\s*(.+)$/.exec(line);
    return m ? { n: Number(m[1]), text: m[2] } : { n: i + 1, text: line };
  });
}

export function analyze(input) {
  const startRaw = input && input.start;
  const endRaw = input && input.end;
  const start = parseTime(startRaw);
  const end = parseTime(endRaw);
  const { sessions, errors } = parseSessions(input && input.text);
  const objectives = parseObjectives(input && input.objectives);
  const findings = [];
  const add = (f) => findings.push(f);

  const stats = {
    sessions: sessions.length,
    teaching: sessions.filter((s) => s.mode !== "break" && s.mode !== "transit").length,
    assigned: 0,
    usable: 0,
    leftover: 0,
    over: 0,
    practiceRatio: 0,
    objectives: objectives.length,
    longRuns: 0,
    noBreak: 0,
    lunchMissing: false,
    dominant: null,
    parseErrors: errors.length,
  };

  if (start == null || end == null) {
    add({ code: "bad_time", severity: "high", data: { start: startRaw, end: endRaw } });
  } else if (end <= start) {
    add({ code: "bad_time", severity: "high", data: { start: startRaw, end: endRaw } });
  }
  if (!sessions.length) add({ code: "no_sessions", severity: "high", data: {} });
  for (const e of errors) add({ code: "parse_error", severity: "high", data: e });

  // 시각 배치
  let cursor = start == null ? 0 : start;
  const assigned = sessions.reduce((a, s) => a + Math.max(0, s.minutes), 0);
  stats.assigned = assigned;
  const usable = start != null && end != null && end > start ? end - start : 0;
  stats.usable = usable;
  const rows = sessions.map((s) => {
    const from = cursor;
    const to = cursor + Math.max(0, s.minutes);
    cursor = to;
    return { ...s, from, to };
  });
  stats.over = Math.max(0, assigned - usable);
  stats.leftover = Math.max(0, usable - assigned);

  // 방식별 합계
  const byMode = {};
  for (const m of MODES) byMode[m] = 0;
  for (const s of sessions) byMode[s.mode] += Math.max(0, s.minutes);
  const active = [...ACTIVE].reduce((a, m) => a + byMode[m], 0);
  stats.practiceRatio = assigned ? active / assigned : 0;

  // 입력 점검
  const inputIssues = [];
  const names = new Set();
  for (const s of sessions) {
    if (s.mode === "break" || s.mode === "transit") continue;
    if (!s.name) inputIssues.push({ type: "empty_name", line: s.line });
    if (names.has(s.name) && s.name) inputIssues.push({ type: "dup_name", line: s.line, name: s.name });
    names.add(s.name);
    if (s.minutesBad) inputIssues.push({ type: "zero_minutes", line: s.line, name: s.name });
    if (s.mode === "other") inputIssues.push({ type: "unknown_mode", line: s.line, name: s.name, word: s.modeRaw });
  }
  for (const it of inputIssues) {
    add({ code: it.type, severity: "med", data: it });
  }

  // ① 시간 정합
  if (stats.over > 0) add({ code: "over_time", severity: "high", data: { over: stats.over, assigned, usable } });
  else if (stats.leftover > 30) add({ code: "unused_time", severity: "med", data: { leftover: stats.leftover, assigned, usable } });

  // ② 실습 비율
  if (assigned > 0 && stats.practiceRatio < 0.3) {
    add({ code: "low_practice", severity: "med", data: { ratio: stats.practiceRatio, active, assigned } });
  }

  // ③ 연속 강의
  let run = 0;
  const longRuns = [];
  for (const s of rows) {
    if (PASSIVE.has(s.mode)) {
      run += s.minutes;
    } else if (s.mode === "break" || s.mode === "transit") {
      run = 0;
    } else {
      run = 0; // 실습·토론이 끼면 호흡이 바뀐다
    }
    if (run > 50) longRuns.push({ name: s.name, run });
  }
  // 세션 중간에서 50분을 넘긴 경우 한 번만 센다
  const uniqueRuns = [];
  for (const r of longRuns) {
    if (!uniqueRuns.length || uniqueRuns[uniqueRuns.length - 1].name !== r.name) uniqueRuns.push(r);
  }
  stats.longRuns = uniqueRuns.length;
  for (const r of uniqueRuns) add({ code: "long_lecture", severity: "med", data: { name: r.name, run: r.run } });

  // ④ 휴식·점심
  let sinceBreak = 0;
  const noBreak = [];
  for (const s of rows) {
    if (s.mode === "break") {
      sinceBreak = 0;
      continue;
    }
    if (s.mode === "transit") continue;
    sinceBreak += s.minutes;
    if (sinceBreak > 90) noBreak.push({ name: s.name, run: sinceBreak });
  }
  stats.noBreak = noBreak.length;
  for (const nb of noBreak) add({ code: "long_no_break", severity: "med", data: { name: nb.name, run: nb.run } });

  const lunchBreaks = rows.filter((s) => s.mode === "break" && s.minutes >= 40 && s.from >= 11 * 60 + 30 && s.from <= 13 * 60 + 30);
  if (usable > 240 && lunchBreaks.length === 0 && start != null && end != null) {
    stats.lunchMissing = true;
    add({ code: "lunch_missing", severity: "med", data: { usable } });
  }

  // ⑤ 목표 커버
  const referenced = new Set();
  for (const s of sessions) for (const n of s.objectives) referenced.add(n);
  const uncovered = objectives.filter((o) => !referenced.has(o.n));
  for (const o of uncovered) add({ code: "objective_uncovered", severity: "med", data: o });
  const unknownRefs = [...referenced].filter((n) => objectives.length && !objectives.some((o) => o.n === n));
  for (const n of unknownRefs) add({ code: "objective_unknown", severity: "low", data: { n } });

  // ⑥ 배분 균형
  const teaching = sessions.filter((s) => s.mode !== "break" && s.mode !== "transit");
  const biggest = teaching.slice().sort((a, b) => b.minutes - a.minutes)[0];
  if (assigned > 0 && biggest && biggest.minutes / assigned > 0.45) {
    stats.dominant = { name: biggest.name, share: biggest.minutes / assigned, minutes: biggest.minutes };
    add({ code: "session_dominant", severity: "med", data: stats.dominant });
  }

  // ⑦ 마무리
  const last = [...sessions].reverse().find((s) => s.mode !== "break" && s.mode !== "transit");
  const wraps = last && (last.mode === "wrap" || MODE_WORDS.wrap.some((w) => last.name.toLowerCase().includes(w)));
  if (sessions.length && !wraps) add({ code: "no_wrap", severity: "low", data: last ? { name: last.name } : {} });

  // 점수
  const sig = {};
  sig.fit = {
    max: 20,
    score: start == null || end == null || end <= start ? 0 : stats.over > 0 ? clamp(20 - Math.ceil(stats.over / 5) * 4, 0, 20) : stats.leftover > 30 ? clamp(20 - Math.min(8, Math.ceil((stats.leftover - 30) / 10)), 0, 20) : 20,
    over: stats.over,
    leftover: stats.leftover,
    usable: stats.usable,
    assigned,
  };
  sig.practice = {
    max: 14,
    score: assigned ? Math.round(14 * Math.min(1, stats.practiceRatio / 0.3)) : 0,
    ratio: stats.practiceRatio,
    active,
  };
  sig.lecture = { max: 14, score: clamp(14 - 5 * uniqueRuns.length, 0, 14), runs: uniqueRuns.length };
  sig.breaks = {
    max: 12,
    score: clamp(12 - 4 * noBreak.length - (stats.lunchMissing ? 4 : 0), 0, 12),
    noBreak: noBreak.length,
    lunch: !stats.lunchMissing,
  };
  sig.objectives = {
    max: 14,
    score: objectives.length ? clamp(14 - 5 * uncovered.length, 0, 14) : 14,
    uncovered: uncovered.length,
    total: objectives.length,
  };
  sig.balance = { max: 8, score: stats.dominant ? 4 : 8, dominant: stats.dominant };
  sig.wrap = { max: 8, score: sessions.length ? (wraps ? 8 : 2) : 0, ok: !!wraps };
  sig.input = { max: 10, score: clamp(10 - 3 * inputIssues.length, 0, 10), issues: inputIssues.length };

  let total = 0;
  for (const s of SIGNALS) total += sig[s.key].score;
  total = Math.round(total * 10) / 10;

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    score: total,
    grade: gradeOf(total),
    band: bandOf(total),
    signals: sig,
    findings,
    rows,
    sessions,
    objectives,
    byMode,
    stats,
    start,
    end,
    version: VERSION,
    ruleDate: RULE_DATE,
  };
}

/* ── 내보내기 ───────────────────────────────────────────────────────────── */

export function toCSV(r) {
  const head = ["order", "start", "end", "session", "mode", "minutes", "objectives"];
  const rows = r.rows.map((s, i) => [String(i + 1), fmtTime(s.from), fmtTime(s.to), s.name, s.mode, String(s.minutes), s.objectives.join("·")]);
  const esc = (v) => '"' + String(v).replace(/"/g, '""') + '"';
  return "\uFEFF" + [head, ...rows].map((row) => row.map(esc).join(",")).join("\r\n") + "\r\n";
}

export function escapeHtml(s) {
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
