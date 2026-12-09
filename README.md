# Rundown — 연수 시간 설계

세션을 한 줄씩 적으면 **시작·종료 시각이 붙은 진행표**를 만들고, 그 하루가 실제로 맞는지 세는 정적 웹 페이지입니다.

- 라이브: <https://changgi.github.io/rundown/> (영문 `?lang=en`)
- 서버 없음 · 전송 0 · 외부 CDN 0 · 입력 저장 없음
- MIT License

## 입력

```
여는 말, 10, 강의, 1
기록관리의 원칙, 40, 강의, 1·2
휴식, 10, 휴식,
실습: 프롬프트 작성, 60, 실습, 2·3
토론: 기관 적용, 40, 토론, 3·4
정리, 20, 정리, 4
```

「이름, 분, 방식, 목표」를 쉼표로 나눕니다. 방식은 강의·실습·토론·발표·휴식·이동·정리(lecture·practice·discussion·share·break·transit·wrap) 중 하나입니다. 학습목표는 줄마다 하나씩 적고, 세션에서는 번호로 가리킵니다.

## 무엇을 세는가 (100점, 8신호)

| 신호 | 배점 | 세는 것 |
| --- | ---: | --- |
| 시간 정합 | 20 | 배정 합계 vs 가용 시간(종료−시작) — 초과/잔여 |
| 실습 비율 | 14 | 실습·토론·발표가 전체의 30% 이상인지 |
| 연속 강의 | 14 | 쉬지 않고 50분을 넘긴 강의 구간 |
| 휴식 | 12 | 90분마다 휴식, 4시간 넘는 날의 점심 40분 |
| 목표 커버 | 14 | 어느 세션에도 없는 학습목표 |
| 배분 균형 | 8 | 한 세션이 전체의 45%를 넘는지 |
| 마무리 | 8 | 마지막이 정리·질의인지 |
| 입력 | 10 | 빈 이름·중복 이름·0분·알 수 없는 방식 |

등급: A+ ≥90 · A ≥80 · B ≥70 · C ≥60 · D ≥45 · F.

기준값(실습 30%·연속 50분·휴식 90분·점심 40분)은 기록관리 교육 운영 경험에서 정한 **실무 기준**이며 법정 기준이 아닙니다. 기관 기준이 다르면 숫자를 읽을 때 함께 고려하세요.

## 표본

| 파일 | 점수 | 무엇을 보여 주나 |
| --- | --- | --- |
| `data/sample-heavy-ko.md` · `-en.md` | 43 (F) | 가용 480분에 500분 배정, 실습 8%, 연속 강의 5곳, 90분 넘게 쉬지 않은 구간 6곳, 목표 1개 미커버 |
| `data/sample-clean-ko.md` · `-en.md` | 100 (A+) | 09:30–13:00, 실습 63%, 휴식 2회, 마무리까지 맞은 안 |

표본은 모두 가상입니다.

## 산출물

- **진행표**: 순서·시작–종료·세션·방식·분·목표, 종료 시각을 넘긴 세션 강조
- **타임라인**: 가로폭이 분에 비례하는 막대와 방식 범례
- **대본**: 세션마다 한 줄 + 다음 세션으로 넘기는 말 → 복사·Markdown·인쇄
- **보고서**: 조건이 붙은 문장 7개 → 복사·Markdown·CSV·인쇄

## 하지 않는 것

- 교육 **내용의 질**, 참여자 수준, 강사 역량은 판정하지 않습니다.
- 세션 시간을 자동으로 줄이거나 늘리지 않습니다.
- 이동 시간을 실제 경로로 계산하지 않습니다(적은 값 그대로 셉니다).

## 개발

```bash
npm test            # vitest 32건 (엔진)
npm run e2e         # Playwright 실조작 32항목
python3 harness/check.py --with-e2e --with-audit
python3 scripts/verify_all.py --tag local
```

`i18n.js`는 `data/i18n-ko-en.json`에서 생성합니다.

```bash
python3 scripts/check_dict.py
python3 scripts/build_i18n.py data/i18n-ko-en.json i18n.js scripts/i18n.template.js
```

## 구조

```
index.html                 한 화면 (KO 기본, ?lang=en 영문)
assets/rundown.js          시간 배분 엔진 (의존 0)
assets/app.js              화면·진행표·대본·내보내기
assets/app.css             디자인 시스템 (등사지 팔레트)
data/                      표본 4종 + KO→EN 사전
scripts/                   빌드·검사·감사 스크립트
tests/                     vitest 단위 테스트
harness/check.py           출시 전 점검 H1~H7
```

## English

**Rundown** turns a session list into a run sheet with clock times, then checks the day: overrun against the available minutes, practice and discussion share, lecture runs over 50 minutes, breaks every 90 minutes and lunch, objective coverage, balance and a closing. Everything runs in the browser; nothing is sent or stored. The benchmark values are working rules from records-management training practice, not statutory rules. All samples are fictional.

© 2026 송창기 (Song Chang-gi) · MIT License
