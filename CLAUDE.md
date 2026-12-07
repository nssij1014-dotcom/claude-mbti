# CLAUDE.md — 타입로그(TypeLog) 개발 가이드

이 문서는 코드를 작성하거나 리뷰할 때 지켜야 할 규칙이다. 기능 요구사항의 원문은 `mbti-PRD.md`(이하 PRD)이며, 이 문서와 PRD가 충돌하면 PRD를 따르고 이 문서를 고친다. 각 규칙 뒤의 `(PRD x.x)`는 근거 위치다.

---

## 1. 기술 스택 (PRD 6장)

정해진 스택 밖의 라이브러리는 추가하기 전에 이유를 PR에 적는다. 특히 `/test` 라우트에 들어가는 의존성은 번들 예산(§5)을 먼저 확인한다.

| 영역 | 사용 | 쓰지 않는 것 |
|---|---|---|
| 프레임워크 | Next.js 15 App Router, React 19, TypeScript 5 (`strict`) | Pages Router |
| 스타일 | Tailwind CSS 4 + CSS 변수 디자인 토큰 | CSS-in-JS, 하드코딩 HEX/px 값 |
| UI 프리미티브 | Radix UI (Dialog, Tabs, Accordion) | 직접 만든 포커스 트랩·모달 |
| 상태 | Zustand + `persist`(localStorage) | Redux, Context로 전역 상태 |
| 차트 | 자체 SVG/CSS 가로 막대 컴포넌트 | 차트 라이브러리 |
| 애니메이션 | CSS transition, 결과 화면에서만 `motion` 지연 로드 | `/test`에서 `motion` import |
| API | Route Handlers(Node 런타임) + Zod | 별도 백엔드 서버 |
| 결과 이미지 | `next/og`(Satori), Node 런타임 + CDN 캐시 30일 | 클라이언트 canvas 캡처(html2canvas 등) |
| DB | PostgreSQL 16 + Drizzle ORM (로컬은 `DATABASE_URL` 없으면 PGlite 자동 사용) | 다른 ORM, raw SQL 문자열 조립 |
| 캐시·레이트리밋 | Upstash Redis + `@upstash/ratelimit` | 인메모리 카운터(서버리스에서 무효) |
| 집계 | Vercel Cron 5분 → `type_stats`, `axis_stats` | 요청마다 `COUNT(*)` |
| 공유 | Kakao JS SDK(지연 로드), Web Share API, X Web Intent | |
| 관측 | GA4, Vercel Speed Insights, Sentry | |
| 테스트 | Vitest, Playwright, axe-core | |
| 배포 | Vercel, 함수 리전 `icn1` | |

PRD와 다르게 정한 것(이유):
- 결과 이미지는 Edge가 아닌 Node 런타임: 결과 조회가 Node DB 드라이버에 의존한다. 캐시 헤더로 같은 효과를 낸다.
- 선택지는 Radix RadioGroup 대신 자체 radiogroup(`components/test/ChoiceGroup.tsx`): Radix는 화살표 키로 선택까지 해 버려 자동 다음 문항 이동과 충돌한다. PRD 5.7의 "화살표는 포커스 이동, Space/Enter로 선택"을 따른다.
- 브라우저 코드에서는 zod를 쓰지 않는다(`lib/guards.ts` 경량 검사): zod가 `/test` 번들 예산을 넘긴다. 서버 입력 검증은 zod 그대로.
- GitHub Pages에 정적 버전을 추가로 배포한다(`.github/workflows/deploy-pages.yml`, main 푸시 시): 서버 없이 테스트·결과·유형 소개를 볼 수 있게 하기 위함. `npm run build:static`이 서버 전용 라우트(`app/api`, `middleware.ts`, `/result`, `/stats`, 유형 OG 이미지)를 빼고 정적 전용 라우트(`static-export/app`)를 더한 사본을 빌드하므로 결과 저장·통계는 없다. 대신 결과 이미지는 빌드 때 유형별로 미리 만들고(`/og/{CODE}/{feed|story|og}.png`, 응답 점수 막대 없음), 공유는 유형 소개 페이지 링크로 한다(`components/result/share.ts`). 클라이언트 분기는 `lib/deploy.ts`의 `IS_STATIC_EXPORT`로만 하고, `<img src>`·history API 경로는 `withBase()`로 basePath를 붙인다. 전체 기능 배포는 Vercel 그대로.

회원 기능은 없다. 이메일·이름 입력 UI나 사용자 테이블을 만들지 않는다. (PRD 1.5)
- 예외: 구글 로그인(선택 기능, PRD 1.5 변경). Auth.js v5 + JWT 세션 쿠키만 쓰고 DB에 사용자를 저장하지 않는다(`lib/server/auth.ts`). 로그인 없이도 모든 기능이 동작해야 하며, 결과를 계정에 묶지 않는다. 헤더 버튼(`components/layout/AuthButton.tsx`)은 SSG 유지와 `/test` 번들 예산 때문에 서버 `auth()`·`next-auth/react` 없이 `/api/auth/*`를 직접 호출한다. `AUTH_*` 환경 변수가 없거나 정적 배포면 버튼이 사라진다.

---

## 명령어

```bash
npm run dev            # 개발 서버 (DB: DATABASE_URL 없으면 .data/pglite)
npm run build && npm start
npm run build:static   # GitHub Pages용 정적 빌드 → out/ (PAGES_BASE_PATH=/claude-mbti, 개발 서버를 켜 둔 채로 가능)
npm run lint && npm run typecheck
npm test               # Vitest: 판정·통계·콘텐츠 스키마·토큰 대비
npm run test:e2e       # Playwright(설치된 Chrome 사용, 포트 3200, .data/e2e). 먼저 npm run build
npm run db:seed -- 3000  # 로컬 통계 확인용 가짜 결과(개발 서버를 끈 상태에서)
npm run db:generate    # db/schema.ts 변경 후 마이그레이션 생성
npm run db:migrate     # 운영 DB에 마이그레이션 적용(DATABASE_URL 필요)
npm run illustrations  # public/images 엠블럼·문항 그림 재생성
```

환경 변수는 `.env.example` 참조. PGlite는 한 프로세스만 접근할 수 있으므로 시드·서버를 동시에 띄우지 않는다.

## 2. 디렉터리 구조와 책임

PRD에 명시된 경로(`packages/core/judge.ts`, `content/...`)는 고정이다. 나머지는 기본 배치이며 바꿀 때 이 문서를 함께 수정한다.

```
packages/core/          # 클라이언트·서버 공용 순수 로직 (React·Next·DB 의존 금지)
  judge.ts              # 판정 로직 — 유일한 구현
  schemas/              # Zod: Question, QuestionSet, TypeProfile, API 요청/응답
content/
  questions/qs-v1.json  # 문항 세트 (버전별 파일)
  types/{CODE}.json     # 16유형 콘텐츠 (예: INTJ.json)
app/                    # Next.js 라우트 (페이지·Route Handler)
  api/results/ api/stats/ api/og/ api/events/
components/             # UI 컴포넌트 (ui/ = 프리미티브, test/ result/ landing/ stats/ types/ = 화면 단위)
stores/                 # Zustand 스토어(테스트 진행 상태)
lib/                    # 서버 전용(db, redis, ratelimit, ip-hash) / 클라이언트 전용(storage, analytics) 분리
db/                     # Drizzle 스키마·마이그레이션
tests/e2e/              # Playwright
```

- `packages/core`는 부수효과가 없는 순수 함수만 둔다. 클라이언트 번들과 서버 양쪽에서 import 되므로 Node 전용 모듈, `window`, 환경 변수를 쓰지 않는다.
- 서버 전용 모듈은 파일 상단에 `import "server-only"`를 둔다.
- 문항·유형 콘텐츠는 JSON에만 존재한다. 컴포넌트에 유형 설명, 별칭, 문항 텍스트를 하드코딩하지 않는다. DB에 정적 콘텐츠를 넣지 않는다. (PRD 7.1)

---

## 3. 코드 스타일

### 3.1 TypeScript
- `strict: true`, `noUncheckedIndexedAccess: true`. `any` 금지(불가피하면 `unknown` 후 Zod로 좁힌다).
- 외부 입력(요청 본문, 쿼리, JSON 콘텐츠)은 서버에서 Zod로 파싱한 뒤 사용한다. 브라우저의 localStorage·API 응답은 `lib/guards.ts`로 검사한다(번들 예산).
- 클라이언트 컴포넌트는 `@core/schemas/*`(zod 포함)를 값으로 import 하지 않는다. 상수는 `@core/api-constants`, 타입은 `import type`으로. 타입은 `z.infer`로 스키마에서 도출하고 같은 모양의 interface를 따로 선언하지 않는다.
- 도메인 값은 리터럴 유니언으로 표현한다: `type Pole = "E"|"I"|"S"|"N"|"T"|"F"|"J"|"P"`, `type Axis = "EI"|"SN"|"TF"|"JP"`, `type TypeCode` (16개 유니언), `type Answer = "A"|"B"`.
- 문자열 매직 값(이벤트명, localStorage 키, 오류 코드, 채널명)은 `as const` 상수 한 곳에서 정의해 import 한다.
- `enum` 대신 `as const` 객체 + 유니언.

### 3.2 네이밍
| 대상 | 규칙 | 예 |
|---|---|---|
| 컴포넌트 파일·이름 | PascalCase | `ChoiceCard.tsx` |
| 훅 | `use` + camelCase | `useTestProgress` |
| 그 외 TS 파일 | kebab-case | `ip-hash.ts` |
| DB 테이블·컬럼 | snake_case (PRD 7.1 그대로) | `test_results.share_id` |
| API JSON 필드 | camelCase | `shareId`, `questionSetVersion` |
| 분석 이벤트 | snake_case (PRD F-17 그대로) | `share_click` |
| localStorage 키 | `typelog_` 접두사 | `typelog_progress`, `typelog_last_result`, `typelog_pending` |

DB ↔ API 필드 변환은 리포지토리 계층에서 한 번만 한다.

### 3.3 React / Next.js
- 기본은 Server Component. 상호작용이 필요한 가장 작은 단위에만 `"use client"`를 붙인다.
- 렌더링 방식은 PRD를 따른다: 랜딩·`/types`·`/types/{code}`는 SSG, `/result/{shareId}`는 SSR(동적 OG 메타), `/stats`는 캐시된 API.
- 클라이언트 상태는 Zustand 스토어 하나에 테스트 진행 상태를 둔다. `localStorage` 접근은 `lib/storage`의 래퍼로만 한다(사용 불가 시 메모리 폴백, PRD 4.5).
- 스타일은 Tailwind 유틸리티 + 토큰 변수. `#1B1B19` 같은 값을 클래스나 style에 직접 쓰지 않는다.
- 텍스트·문구는 마이크로카피 상수(`lib/copy.ts` 등)에서 가져온다. 상표 이슈로 문구를 일괄 교체할 수 있어야 한다. (PRD 8.3)

### 3.4 API (Route Handler)
- 요청은 Zod로 검증하고, 실패 시 `400 VALIDATION_ERROR`.
- 응답 오류 형식은 항상 `{ error: { code, message } }`. 오류 코드는 `VALIDATION_ERROR`, `INVALID_ANSWERS`, `NOT_FOUND`, `RATE_LIMITED`, `FORBIDDEN`. (PRD 7.3)
- `anonId`는 응답 본문에 절대 다시 내보내지 않는다. 소유 여부는 `X-Anon-Id` 헤더와 비교한 `isOwner` 불리언으로만 전달한다.
- 캐시 헤더는 PRD 값 그대로: `/api/stats` → `s-maxage=300`, `/api/og` → `public, max-age=2592000, immutable`.

### 3.5 포맷·린트
- Prettier + ESLint(`next/core-web-vitals`, `@typescript-eslint`, `jsx-a11y`). 린트 경고를 남긴 채 머지하지 않는다.
- 주석은 "왜"만 적는다. PRD 근거가 있는 비직관적 규칙에는 `// PRD F-13` 형태로 ID를 남긴다.

---

## 4. 반드시 지킬 도메인 규칙

이 절의 규칙은 바꾸면 결과·통계가 틀어지거나 법적 문제가 생긴다. 변경이 필요하면 PRD부터 고친다.

### 4.1 판정 로직 (PRD 3.1, F-05)
- 판정은 `packages/core/judge.ts` 하나만 존재한다. 클라이언트와 서버가 같은 함수를 호출하고, 다른 곳에 판정 코드를 복제하지 않는다.
- 판정은 UI 위치(A/B)가 아니라 문항 데이터의 `options[].pole`로 한다. "A면 E" 같은 가정을 코드에 넣지 않는다.
- 지표별 응답 수가 정확히 3이 아니거나 동점이면 결과를 만들지 않고 `INVALID_ANSWERS`(서버 422). 기본 극으로 대체하지 않는다.
- 서버는 클라이언트가 보낸 판정 결과를 믿지 않고 재계산한다. 불일치하면 서버 값을 쓰고 Sentry에 기록한다.
- PRD 3.1의 TC-1~TC-6은 Vitest 단위 테스트로 항상 존재해야 한다.

### 4.2 문항 세트 버전
- 문항·선택지·`pole` 매핑을 하나라도 바꾸면 새 파일(`qs-v2.json`)을 만들고 버전을 올린다. 기존 버전 파일은 수정하지 않는다(저장된 결과의 재현성).
- 서버는 지원 버전 목록을 갖고, 목록에 없는 버전은 400으로 거부한다.
- 진행 상태(`typelog_progress`)의 버전이 현재와 다르면 폐기한다.

### 4.3 통계·중복 방지 (PRD F-13, 7.3)
- 결과 생성은 항상 성공시키고(`201`), 통계 반영 여부만 `counted`로 결정한다. 봇 의심이라도 사용자에게 오류를 보이지 않는다.
- 제외 사유: `dup_anon`(같은 anonId 24시간 내 두 번째 이후), `rate_ip`(IP 해시 시간당 20건 초과), `too_fast`(`durationMs < 6000`). 분당 30회 초과만 `429`.
- 집계 대상은 `counted = true AND deleted_at IS NULL`. 비율 합계는 반올림 후 차이를 최대 항목에 가감해 100.00으로 맞춘다.
- 최소 표본: 전체 1,000건(최근 7일 탭은 300건) 미만이면 비율을 보여 주지 않고 빈 상태를 노출한다.

### 4.4 개인정보 (PRD 1.6 A-04, A-10)
- 수집하는 것: anonId(UUID v4), 응답, 결과, 기기 구분, 인앱 여부, 일 단위 솔트 해시 IP.
- IP 원문은 저장·로그 출력하지 않는다. `SHA-256(IP + 일 단위 솔트)`만 쓰고 24시간 후 NULL 처리한다.
- Sentry·GA4로 anonId, IP, 응답 원문을 보내지 않는다.
- shareId는 nanoid 8자리 영숫자(`^[A-Za-z0-9]{8}$`). 순차 ID를 외부에 노출하지 않는다.

### 4.5 상표·고지 (PRD 1.8)
- 서비스명, `<title>` 앞부분, 로고, 메타 타이틀, 도메인, 파일명에 "MBTI"를 쓰지 않는다.
- "공식", "정식", "검증된", "정확한" 등 공식 검사로 오인될 표현 금지. 채용·진단·평가 권유 문구 금지.
- 타 서비스의 유형 별칭·그룹 색상 체계를 쓰지 않는다.
- 고지 문구는 공통 컴포넌트로 만들고 PRD 1.8의 위치에 모두 배치한다(모든 페이지 푸터, 랜딩 CTA 아래, 결과 카드 아래, 결과 이미지 하단, `og:description` 끝). 페이지를 새로 만들면 푸터 고지가 DOM에 있는지 확인한다.

### 4.6 콘텐츠 스키마 (PRD 3.2, 3.3)
- 문항·유형 JSON은 Zod 스키마로 CI에서 검증한다: 문항 12개, 지표별 3개, 두 `pole`이 같은 지표의 서로 다른 극, `order` 중복 없음 / 유형 16개, 필드별 개수·글자 수 제약, `theme.onPrimary` 대비 4.5:1 이상.
- 콘텐츠를 고칠 때 스키마 제약(예: 강점·약점 정확히 4개)을 코드에서 느슨하게 처리하지 말고 데이터를 고친다.

---

## 5. 품질 기준

### 5.1 성능 예산 (PRD 5.8)
- `/test` 초기 JS 120KB(gzip) 이하. 문항 데이터는 번들에 포함해 오프라인에서도 응답 가능하게 한다.
- Kakao SDK는 공유 시트를 열 때 동적 로드. `motion`은 결과 화면에서만.
- 모바일 p75: LCP 2.5초 이하(목표 2.0초), INP 200ms 이하, CLS 0.1 이하.
- 이미지·광고 슬롯·일러스트는 `width/height` 또는 고정 높이로 공간을 예약한다.
- 웹폰트는 Pretendard 서브셋 woff2 합계 300KB 이하, `preload` 1개.

### 5.2 접근성 (WCAG 2.2 AA, PRD 5.7)
- 선택지는 `role="radiogroup"`/`radio` 자체 구현(화살표=포커스, Space/Enter=선택), A/B·1/2 단축키 + 끄기 토글.
- 문항 전환 시 질문 `h1`(`tabindex="-1"`)로 포커스 이동, `aria-live="polite"` 안내.
- 프로그레스 바는 `role="progressbar"`와 `aria-valuenow/max/valuetext`.
- 색만으로 정보 전달 금지(선택 상태 = 색 + 체크 아이콘 + 테두리).
- 차트에는 같은 데이터의 `<table>` 대체 콘텐츠.
- 모든 애니메이션은 `prefers-reduced-motion`을 존중한다.
- 터치 타깃 최소 24px, 주요 버튼 44px 이상.

### 5.3 인터랙션 세부 규칙 (자주 틀리는 것)
- 선택 후 350ms 자동 이동, 그 사이 추가 입력은 무시(연타로 문항 건너뜀 금지).
- 진행률은 "응답 완료 수 / 12"(소수점 버림)이고, 이전으로 가도 줄지 않는다.
- 결과 이동은 `router.replace`(뒤로가기 시 Q12로 돌아가지 않음).
- 결과 저장 API 실패 시 클라이언트 판정으로 결과를 먼저 보여 주고 2·4·8초 간격 3회 재시도, 실패분은 `typelog_pending`에 보관.
- 통계·비율 API 실패는 해당 섹션만 숨기고 나머지 화면은 정상 노출.

### 5.4 문구 톤 (PRD 5.5)
해요체, 한 문장 40자 이내, 사용자를 탓하지 않음, 느낌표는 화면당 최대 1개. 약점 서술은 "~할 때가 있어요" 톤. 새 문구는 PRD 5.5 표에 있는지 먼저 확인한다.

---

## 6. 테스트와 CI

| 종류 | 도구 | 필수 범위 |
|---|---|---|
| 단위 | Vitest | `judge.ts`(TC-1~6), 비율 합계 보정, 통계 반영 판정(F-13), Zod 스키마 |
| 콘텐츠 | Vitest + Zod | `content/` 전체 스키마·대비 검사 |
| E2E | Playwright | 12문항 완료 → 결과, 이전/뒤로가기, 연타, 이어하기, 친구 결과 모드, 키보드 전용 완주 |
| 접근성 | axe-core (Playwright 내) | 주요 화면 위반 0건 |

- CI(GitHub Actions)는 lint → type-check → 단위 → 콘텐츠 검증 → E2E 순서. 하나라도 실패하면 머지하지 않는다.
- 버그를 고칠 때는 재현 테스트를 먼저 추가한다.
- 판정·통계 로직을 바꾸는 PR은 관련 단위 테스트 변경을 반드시 포함한다.

---

## 7. 작업 원칙

1. **PRD 범위 밖 기능을 만들지 않는다.** Won't 항목(회원가입, 결제, CMS, 인구통계 통계, 다국어)은 요청이 없으면 구현하지 않는다. 우선순위는 Must → Should → Could. (PRD 8.1)
2. **로직은 한 곳에.** 판정, 비율 계산, 고지 문구, 마이크로카피, 이벤트명, 디자인 토큰은 단일 출처에서 import 한다.
3. **실패해도 결과는 보인다.** 사용자가 결과를 보는 경로는 네트워크·통계·이미지·SDK 실패와 무관하게 동작해야 한다. 부가 기능만 비활성화한다.
4. **모바일·인앱 브라우저가 기본 환경이다.** 375px, 카카오톡·인스타그램 인앱 브라우저, 중급 Android 기기에서 먼저 확인한다. 이미지 저장은 `<a download>` → Web Share(files) → 길게 눌러 저장 안내 순으로 폴백한다.
5. **데이터는 최소로.** 새 필드·이벤트를 추가할 때 개인 식별 가능성을 먼저 검토하고, 추가했다면 `/privacy` 문서 갱신이 필요한지 확인한다.
6. **변경은 작게.** 한 PR에 한 가지 목적. 콘텐츠(JSON) 변경과 코드 변경은 가능하면 PR을 나눈다(콘텐츠는 2인 교차 리뷰, PRD 8.3).
7. **PRD와 어긋나는 결정을 했다면 기록한다.** 구현 중 PRD와 다르게 가야 하면 PR 설명에 이유를 적고 PRD 수정을 제안한다.
