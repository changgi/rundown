/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 입력": "01 — Input",
"02 — 점수": "02 — Score",
"03 — 진행표": "03 — Run sheet",
"04 — 신호": "04 — Signals",
"05 — 대본": "05 — Script",
"06 — 보고서": "06 — Report",
"07 — 규칙": "07 — Rules",
"4시간 연수, 시간은 어디로 갔나": "A four-hour workshop, where did the time go?",
"50분 넘는 연속 강의": "Lecture runs over 50 min",
"5개": "5",
"5곳": "5 runs",
"6곳": "6 runs",
"8세션 · 500분": "8 sessions · 500 min",
"90분 넘게 쉬지 않음": "Over 90 min without a break",
"CSV 저장": "Save CSV",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT license",
"Markdown 저장": "Save Markdown",
"Rundown 홈": "Rundown home",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no data collection (no server)",
"· 외부 CDN 0 · 정적 페이지": "· external CDN 0 · static page",
"— 방식이 비어 있으면 기타로 세고, 0분 세션은 입력 문제로 표시합니다.": "— an empty mode counts as other, and a zero-minute session is flagged as an input issue.",
"가용보다 20분 많음": "20 min more than the day allows",
"가용한 시간": "Time available",
"각 신호는 세션 목록에서 센 값으로만 채점합니다. 무엇을 세었는지, 왜 그 점수인지, 다음에 무엇을 바꾸면 되는지 함께 적습니다.": "Each signal is scored only from what was counted in the session list. What was counted, why it scored that way, and what to change next are written together.",
"값": "Value",
"고칠 곳": "Fixes",
"규칙": "Rules",
"균형": "Balance",
"근거": "Evidence",
"기준은 우리가 정한 것": "The benchmarks are ours",
"남거나 넘친 시간": "Time left or over",
"낮음": "Low",
"내 연수 넣기": "Add my workshop",
"내용은 판정하지 않음": "It does not judge content",
"높음": "High",
"다음 할 일": "Next step",
"대본": "Script",
"대본 Markdown 저장": "Save script",
"대본 복사": "Copy script",
"마무리": "Closing",
"만든 사람": "Built by",
"목표": "Objectives",
"무엇을 가르치는지, 설명이 좋은지, 참여자가 따라오는지는 알 수 없습니다. 시간과 구성이 서로 맞는지만 셉니다.": "What is taught, whether the explanation is good, whether participants keep up — none of that is visible here. It counts only whether the time and the structure fit together.",
"무엇을 판정하고, 무엇은 하지 않는가": "What it judges, and what it leaves alone",
"문장 복사": "Copy sentences",
"문장마다 그 숫자가 나온 조건(가용 시간·배정 시간·방식별 합계·규칙 판)을 함께 적습니다. 이 보고서는 연수의 품질을 판정하지 않습니다.": "Each sentence carries the conditions it was produced under — available time, planned time, totals by mode and rule date. This report does not judge the quality of the workshop.",
"바닥글 링크": "Footer links",
"방식": "Mode",
"방식 범례": "Mode legend",
"배정한 시간": "Time planned",
"배정한 시간과 가용한 시간을 분으로 비교합니다. 이동·휴식도 하루의 시간이므로 뺀 값을 따로 적고, 합계에서 숨기지 않습니다.": "It compares planned minutes with the minutes available. Travel and breaks are part of the day too, so their share is stated separately and never hidden from the total.",
"버전": "Version",
"보고서": "Report",
"보통": "Medium",
"분": "min",
"분 단위로만 셈": "Counted in minutes only",
"비우기": "Clear",
"사용 안내": "Usage guide",
"사회자가 읽는 한 줄": "One line for the host to read",
"세션": "Sessions",
"세션 넣기로 바로 가기": "Skip to the session input",
"세션 목록": "Session list",
"세션 순서대로 시작·종료 시각을 계산합니다. 종료 시각을 넘긴 세션은 표시하고, 아래 막대는 가용 시간에서 각 세션이 차지하는 몫입니다.": "Start and end times are calculated in order. Sessions that run past the end time are marked, and the bar below shows how much of the available day each session takes.",
"세션 타임라인": "Session timeline",
"세션마다 시작 시각·이름·분·방식·목표를 한 줄로 만들고, 다음 세션으로 넘어가는 말을 붙입니다. 그대로 인쇄해 진행석에 두면 됩니다.": "Each session becomes one line with its start time, name, minutes, mode and objectives, plus the words that hand over to the next session. Print it and keep it at the front desk.",
"세션을 한 줄씩 적으면 시작·종료 시각을 계산해 진행표를 만듭니다. 배정한 시간이 가용 시간을 넘는지, 실습이 듣기만 하는 시간에 밀리지 않았는지, 쉬는 시간 없이 강의가 이어지는지, 학습목표가 어느 세션에서 다뤄지는지 함께 점검합니다.": "Write the sessions one per line and it builds a run sheet with start and end times. It checks whether the plan exceeds the day, whether practice is crowded out by listening, whether lectures run on without a break, and which session covers each objective.",
"세션을 한 줄씩 적으세요": "Write the sessions, one per line",
"세어 본 것": "What was counted",
"순서": "Order",
"숫자에 조건을 붙여": "Numbers with their conditions",
"시각이 붙은 진행표": "A run sheet with clock times",
"시간": "Time",
"시간 배분 점수": "Time allocation score",
"시간이 어디로 갔나": "Where the time went",
"시작": "Start",
"시작–종료": "Start–end",
"신호": "Signals",
"실습": "Practice",
"실습 30% 이상, 연속 강의 50분 이하, 90분마다 휴식, 점심 40분은 이 도구가 정한 기준입니다. 기관의 교육 기준이 다르면 숫자를 읽을 때 함께 고려하세요.": "Practice at 30% or more, lecture runs of 50 minutes or less, a break every 90 minutes and a 40-minute lunch are benchmarks this tool sets. If your institution's standard differs, read the numbers alongside it.",
"실습: 프롬프트 작성, 60, 실습, 2·3": "Practice: writing prompts, 60, practice, 2·3",
"실습·토론 비율": "Practice and discussion share",
"심각도 필터": "Severity filter",
"여덟 신호": "Eight signals",
"여덟 신호와 그 근거": "The eight signals and their evidence",
"연속": "Lectures",
"연수 시간 설계": "Workshop time design",
"연수·강연 하루의 시간 배분을 세고, 시각이 붙은 진행표와 사회자 대본을 만드는 정적 페이지입니다. 입력을 어디로 보내지 않습니다.": "A static page that measures how a workshop day is allocated and produces a timed run sheet and a host script. It never sends your input anywhere.",
"예:": "Example:",
"이 도구는 브라우저에서 시간 배분을 계산합니다. JavaScript를 켜 주세요.": "This tool calculates the time allocation in your browser. Please turn on JavaScript.",
"인쇄 · PDF": "Print · PDF",
"입력": "Input",
"있음": "yes",
"자동 조정": "Auto adjust",
"전송": "Sent",
"전체": "All",
"점 만점": "Point scale",
"점검하기": "Check",
"점수": "Score",
"점수는 여덟 신호의 합입니다. 내용의 질이나 참여자 수준은 판정하지 않고, 시간과 구성만 셉니다.": "The score is the sum of eight signals. It does not judge the quality of the content or the level of the participants — only time and structure.",
"점심": "Lunch",
"종료": "End",
"주요 섹션": "Main sections",
"진행 대본": "Run of show script",
"진행표": "Run sheet",
"파일 선택": "Choose a file",
"판정 규칙": "Rules",
"표본 · 하루 연수": "Sample · one-day workshop",
"표본 — 균형이 맞은 안": "Sample — a balanced plan",
"표본 — 시간이 넘치는 안": "Sample — a plan that overruns",
"표본 연수 점검 요약": "Sample workshop summary",
"표본 점검하기": "Check the sample",
"표본은 모두 가상의 연수안입니다. 붙여넣은 세션 목록은 전송되지 않고 저장되지도 않습니다. 점수의 기준값(실습 30%·연속 50분·휴식 90분·점심 40분)은 기록관리 교육 운영 경험에서 정한 실무 기준이며, 법정 기준이 아닙니다.": "All samples are fictional workshop plans. A pasted session list is neither sent nor stored. The benchmark values (30% practice, 50-minute lecture runs, 90-minute break interval, 40-minute lunch) are working rules drawn from records-management training practice, not statutory rules.",
"하루의 조건": "The shape of the day",
"하루의 흐름": "The flow of the day",
"학습목표 (한 줄에 하나, 선택)": "Objectives (one per line, optional)",
"한 줄에 「이름, 분, 방식, 목표」를 쉼표로 구분해 적습니다. 방식은 강의·실습·토론·발표·휴식·이동·정리 중 하나이고, 목표는 「1·3」처럼 번호로 적습니다. 입력은 브라우저 안에서만 계산되고 저장되지 않습니다.": "Write “name, minutes, mode, objectives” on one line, separated by commas. The mode is lecture, practice, discussion, sharing, break, travel or wrap-up, and objectives are numbers such as “1·3”. Everything is calculated inside the browser and nothing is stored.",
"휴식": "Break"
};
  var RULES = [];
  var TITLE_EN = "Rundown — A four-hour workshop, where did the time go?";
  var META_EN = {"description": "Enter sessions one per line and Rundown builds a run sheet with start and end times, then checks the plan against the available day: overrun, practice share, continuous lecture, breaks and lunch, objective coverage and closing. Input never leaves the browser.", "og:locale": "en_US", "og:title": "A four-hour workshop, where did the time go?", "og:description": "Build a run sheet from a session list and check overrun, continuous lectures, breaks and objective coverage inside the browser.", "twitter:title": "Rundown — A four-hour workshop, where did the time go?", "twitter:description": "Overrun, continuous lecture, breaks and objective coverage — checked inside the browser.", "og:image:alt": "Rundown screen — the time allocation of a workshop day"};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
