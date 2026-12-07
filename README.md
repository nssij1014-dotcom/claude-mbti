# 타입로그 (TypeLog)

12문항으로 16가지 성격 유형을 알려 주는 모바일 우선 웹 서비스입니다.
2~3분 안에 테스트를 끝내고, 지표별 판정 근거와 결과 이미지·공유 링크·유형 분포 통계를 볼 수 있습니다.

> 타입로그는 재미와 자기 이해를 위한 **비공식** 성격 유형 테스트입니다. 공식 검사가 아니며 진단·채용·평가에 쓰지 않습니다.

- 정적 데모(GitHub Pages): https://nssij1014-dotcom.github.io/claude-mbti/
- 기능 요구사항 원문: [`mbti-PRD.md`](./mbti-PRD.md)
- 개발 규칙: [`CLAUDE.md`](./CLAUDE.md)

---

## 목차

1. [주요 기능](#주요-기능)
2. [기술 스택](#기술-스택)
3. [설치 방법](#설치-방법)
4. [사용법](#사용법)
5. [환경 변수](#환경-변수)
6. [API 문서](#api-문서)
7. [프로젝트 구조](#프로젝트-구조)
8. [판정 규칙](#판정-규칙)
9. [테스트](#테스트)
10. [배포](#배포)

---

## 주요 기능

### 12문항 테스트
- 4개 지표(에너지 방향 E/I, 인식 방식 S/N, 판단 기준 T/F, 생활 양식 J/P)마다 3문항, 문항마다 2지선다입니다.
- 답을 고르면 350ms 뒤 다음 문항으로 넘어갑니다. 그사이 추가로 누른 입력은 무시해서, 연타로 문항을 건너뛰지 않습니다.
- 진행 상태는 브라우저에 24시간 저장되어 나중에 이어서 할 수 있습니다.
- 키보드만으로 끝까지 진행할 수 있습니다.
  - 화살표: 선택지 사이 포커스 이동
  - Space/Enter: 선택
  - A/B 또는 1/2: 단축키(끌 수 있음)
- 결과 화면으로 넘어갈 때 `router.replace`를 써서, 뒤로가기를 눌러도 마지막 문항으로 돌아가지 않습니다.

### 결과 화면
- **결과 카드:** 유형 코드, 별칭, 키워드, 그룹 라벨을 보여 줍니다.
- **판정 근거:** 지표별 응답 수(예: `E 2 : I 1`)를 막대로 보여 줘, 왜 이 유형이 나왔는지 알 수 있습니다.
- **유형 콘텐츠:** 특징, 강점·약점, 추천 직업, 잘 맞는 유형, 성장 팁을 담았습니다.
- **같은 유형 비율:** 전체 응답자 중 나와 같은 유형의 비율입니다.
- **저장 실패 대비:** 결과 저장 API가 실패해도 브라우저에서 판정한 결과를 먼저 보여 줍니다. 그 뒤 2·4·8초 간격으로 재시도합니다.

### 결과 이미지 저장
- 인스타그램 피드(1080×1350)와 스토리(1080×1920) 두 규격을 서버에서 PNG로 만듭니다(`next/og`).
- 저장 방식은 환경에 맞춰 고릅니다.
  1. 일반 브라우저: `<a download>`로 내려받기
  2. iOS Safari: Web Share 공유 시트
  3. 카카오톡·인스타그램 같은 인앱 브라우저: 이미지를 띄우고 "길게 눌러 저장" 안내

### 공유
- 모바일에서 Web Share API를 지원하면 OS 공유 시트를 엽니다. 지원하지 않으면 카카오톡·X·링크 복사 시트를 엽니다.
- 공유 링크로 들어온 친구에게는 '친구 결과 모드'를 보여 주고 테스트를 권합니다.

### 유형 분포 통계
- 16유형 분포와 지표별 분포를 전체 기간과 최근 7일로 나눠 보여 줍니다.
- 표본이 적으면 비율 대신 빈 상태를 보여 줍니다(전체 1,000건, 최근 7일 300건 미만).
- 다음 결과는 통계에서 뺍니다. 결과 생성 자체는 항상 성공합니다.
  - 같은 브라우저가 24시간 안에 다시 낸 결과
  - IP 해시 기준 시간당 20건을 넘는 결과
  - 6초 안에 끝낸 응답
- 차트마다 같은 데이터의 표를 대체 콘텐츠로 제공합니다.

### 유형 소개
- 16유형 목록(`/types`)과 유형별 상세 페이지(`/types/{CODE}`)를 정적으로 생성합니다.

### 구글 로그인 (선택)
- 헤더의 '구글로 로그인'·'로그아웃' 버튼입니다. 사용자 DB 없이 암호화된 JWT 쿠키(30일)로만 로그인 상태를 유지합니다.
- 브라우저에는 이름만 전달하고, 서버에는 이메일·이름을 저장하지 않습니다.
- 테스트·결과·공유는 로그인 없이 모두 동작합니다. 결과를 계정에 묶지도 않습니다.
- `AUTH_*` 환경 변수를 설정한 서버 배포에서만 버튼이 나타납니다.

### 개인정보와 접근성
- **익명 이용:** 브라우저에 저장된 익명 ID(UUID)로만 재방문을 구분합니다.
- **IP 처리:** IP 원문은 저장하지 않습니다. 하루 단위 솔트로 만든 해시만 쓰고, 24시간 뒤 지웁니다.
- **결과 삭제:** 본인 결과는 직접 삭제를 요청할 수 있습니다.
- **접근성:** WCAG 2.2 AA를 목표로 합니다. 프로그레스 바 ARIA, 문항 전환 시 포커스 이동, `prefers-reduced-motion`을 지원하고, 주요 화면에서 axe 위반은 0건입니다.

---

## 기술 스택

| 영역 | 사용 |
|---|---|
| 프레임워크 | Next.js 15 (App Router), React 19, TypeScript 5 (`strict`) |
| 스타일 | Tailwind CSS 4 + CSS 변수 디자인 토큰 (`app/globals.css`) |
| UI | Radix UI (Dialog 등), 선택지는 자체 radiogroup |
| 상태 | Zustand + `persist`(localStorage) |
| API·검증 | Route Handlers (Node 런타임) + Zod |
| 결과 이미지 | `next/og` (Satori) |
| DB | PostgreSQL 16 + Drizzle ORM (로컬은 PGlite 자동 사용) |
| 레이트리밋 | Upstash Redis + `@upstash/ratelimit` (없으면 메모리) |
| 인증(선택) | Auth.js v5 (Google, JWT 세션) |
| 테스트 | Vitest, Playwright, axe-core |
| 배포 | Vercel(전체 기능, 리전 `icn1`), GitHub Pages(정적 데모) |

---

## 설치 방법

### 요구 사항
- Node.js 20 이상(CI와 개발 환경은 Node 24)
- npm
- E2E 테스트를 돌리려면 Chrome(설치된 Chrome을 사용)

### 설치

```bash
git clone https://github.com/nssij1014-dotcom/claude-mbti.git
cd claude-mbti
npm install
cp .env.example .env.local   # 필요한 값만 채우면 됩니다. 비워 둬도 로컬 실행은 됩니다.
```

DB를 따로 준비하지 않아도 됩니다. `DATABASE_URL`이 비어 있으면 내장 Postgres(PGlite)가 `.data/pglite`에 자동으로 만들어집니다.

### 실행

```bash
npm run dev        # http://localhost:3000
```

운영 모드로 실행하려면 다음과 같이 합니다.

```bash
npm run build
npm start
```

> PGlite는 한 프로세스만 접근할 수 있습니다. 개발 서버와 시드 스크립트를 동시에 실행하지 마세요.

---

## 사용법

### 화면
| 경로 | 내용 |
|---|---|
| `/` | 랜딩: 소개, 테스트 시작, 진행 방법, 유형 미리보기 |
| `/test` | 12문항 테스트 |
| `/result/{shareId}` | 결과(본인 모드 / 공유 링크로 들어온 친구 모드) |
| `/types`, `/types/{CODE}` | 16유형 목록과 상세 |
| `/stats` | 유형 분포 통계 |
| `/about`, `/privacy` | 이용 안내, 개인정보 처리 안내 |

### 자주 쓰는 명령어

```bash
npm run dev              # 개발 서버
npm run build && npm start
npm run build:static     # GitHub Pages용 정적 빌드 → out/
npm run lint             # ESLint
npm run typecheck        # tsc --noEmit
npm test                 # Vitest 단위·콘텐츠·토큰 대비 테스트
npm run content:check    # 콘텐츠 JSON 스키마만 검사
npm run test:e2e         # Playwright E2E + axe (먼저 npm run build)
npm run db:seed -- 3000  # 통계 화면 확인용 가짜 결과 3,000건 (개발 서버를 끈 상태에서)
npm run db:generate      # db/schema.ts 변경 후 마이그레이션 생성
npm run db:migrate       # 운영 DB에 마이그레이션 적용 (DATABASE_URL 필요)
npm run illustrations    # public/images 엠블럼·문항 그림 재생성
```

### 통계 화면을 로컬에서 보기
통계는 최소 표본(1,000건)이 넘어야 보입니다.

```bash
npm run db:seed -- 3000
npm run dev
curl http://localhost:3000/api/cron/aggregate   # 집계 테이블 갱신 (CRON_SECRET이 비어 있으면 인증 없이 실행)
```

### 콘텐츠 수정
- 문항: `content/questions/qs-v1.json`
  - 문항·선택지·성향(`pole`) 매핑을 바꿀 때는 기존 파일을 고치지 말고 `qs-v2.json`을 새로 만드세요. 이미 저장된 결과를 같은 기준으로 다시 볼 수 있어야 하기 때문입니다.
- 유형 설명: `content/types/{CODE}.json` (16개)
- 수정한 뒤 `npm run content:check`로 스키마를 확인합니다. 문항 12개, 지표별 3개, 강점·약점 각 4개, 글자 수, 색 대비를 검사합니다.

### 구글 로그인 켜기
1. Google Cloud Console에서 OAuth 클라이언트 ID(웹 애플리케이션)를 만듭니다.
2. 승인된 리디렉션 URI에 `{사이트 주소}/api/auth/callback/google`을 추가합니다. 로컬이라면 `http://localhost:3000/api/auth/callback/google`입니다.
3. `.env.local`에 다음 값을 넣고 서버를 다시 시작합니다.
   ```bash
   AUTH_SECRET=...           # npx auth secret 으로 생성
   AUTH_GOOGLE_ID=...
   AUTH_GOOGLE_SECRET=...
   ```

---

## 환경 변수

모두 선택입니다. 비워 두면 해당 기능만 꺼지거나 로컬용 대체 구현을 씁니다(`.env.example` 참고).

| 변수 | 용도 | 비웠을 때 |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | 공유 링크·OG 이미지 절대 주소 | `http://localhost:3000` |
| `DATABASE_URL` | 운영 Postgres 연결 | 로컬 PGlite(`.data/pglite`) |
| `IP_HASH_SECRET` | IP 해시용 비밀값 (**운영에서는 반드시 설정**) | 개발용 기본값 |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | 레이트리밋 저장소 | 프로세스 메모리 |
| `CRON_SECRET` | `/api/cron/aggregate` 인증 | 인증 없이 실행 |
| `NEXT_PUBLIC_KAKAO_JS_KEY` | 카카오톡 공유 | 카카오 버튼 숨김 |
| `NEXT_PUBLIC_GA_ID` | GA4 분석 | 전송 안 함(개발 모드에서만 콘솔에 출력) |
| `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | 구글 로그인 | 로그인 버튼 숨김 |

---

## API 문서

모든 API는 Next.js Route Handler(Node 런타임)이며, 요청 본문은 Zod 스키마(`packages/core/schemas/api.ts`)로 검증합니다.

### 공통 규칙
- 요청·응답은 JSON이고, 필드 이름은 camelCase입니다.
- 오류 응답 형식은 항상 같습니다.
  ```json
  { "error": { "code": "VALIDATION_ERROR", "message": "사람이 읽을 수 있는 설명" } }
  ```

  | 코드 | HTTP | 의미 |
  |---|---|---|
  | `VALIDATION_ERROR` | 400 | 요청 형식 오류, 지원하지 않는 문항 세트 버전 |
  | `INVALID_ANSWERS` | 422 | 지표별 응답 수가 맞지 않아 판정할 수 없음 |
  | `NOT_FOUND` | 404 | 결과 없음 |
  | `FORBIDDEN` | 403 | 권한 없음(본인 결과가 아님 등) |
  | `RATE_LIMITED` | 429 | 같은 IP에서 분당 30회 초과 제출 |
  | `INTERNAL` | 500 | 서버 오류 |

- `shareId`는 8자리 영숫자입니다(`^[A-Za-z0-9]{8}$`).
- `anonId`(브라우저 익명 ID)는 어떤 응답에도 다시 담기지 않습니다. 본인 여부는 `isOwner` 불리언으로만 알려 줍니다.

---

### `POST /api/results` — 응답 제출

응답 12개를 받아 **서버에서 다시 판정**하고 저장합니다. 클라이언트가 보낸 판정 결과는 믿지 않습니다.

**요청 본문**
```json
{
  "questionSetVersion": "qs-v1",
  "answers": ["A", "B", "A", "A", "B", "B", "A", "B", "A", "B", "A", "A"],
  "anonId": "3f2b6c1e-8a4d-4c2e-9b1a-2d5e7f9a0c11",
  "durationMs": 95000,
  "ref": { "shareId": "aB3dE5fG", "channel": "kakao" }
}
```

| 필드 | 타입 | 설명 |
|---|---|---|
| `questionSetVersion` | string | 문항 세트 버전. 서버가 지원하는 버전만 허용(현재 `qs-v1`) |
| `answers` | `("A"\|"B")[]` | 정확히 12개. 문항 순서대로 |
| `anonId` | UUID v4 | 브라우저 익명 ID |
| `durationMs` | integer | 테스트 소요 시간(0 ~ 3,600,000) |
| `ref` | object, 선택 | 공유 링크로 들어왔을 때 원래 결과의 `shareId`와 채널(`kakao`, `x`, `link`, `webshare`) |

선택 헤더: `X-Client-Type-Code`. 클라이언트가 판정한 유형 코드이며, 서버 판정과 다르면 오류 모니터링에 기록합니다.

**응답 `201 Created`**
```json
{
  "shareId": "Xy7Kp2Qa",
  "typeCode": "ENTJ",
  "scores": { "E": 2, "I": 1, "S": 0, "N": 3, "T": 2, "F": 1, "J": 3, "P": 0 },
  "counted": true
}
```
`counted`는 이 결과가 통계에 반영됐는지를 나타냅니다. 중복이나 너무 빠른 응답이어도 결과는 항상 만들어지고, 이 값만 `false`가 됩니다.

**오류**
- `400 VALIDATION_ERROR`
- `422 INVALID_ANSWERS`: 본문에 `firstMissingIndex`가 함께 옵니다.
- `429 RATE_LIMITED`

---

### `GET /api/results/{shareId}` — 결과 조회

| 헤더 | 설명 |
|---|---|
| `X-Anon-Id` (선택) | 보내면 결과 소유자인지 비교해 `isOwner`에 반영 |

**응답 `200 OK`** (`Cache-Control: private, no-store`)
```json
{
  "shareId": "Xy7Kp2Qa",
  "typeCode": "ENTJ",
  "scores": { "E": 2, "I": 1, "S": 0, "N": 3, "T": 2, "F": 1, "J": 3, "P": 0 },
  "createdAt": "2026-12-07T12:00:00.000Z",
  "isOwner": false
}
```
**오류:** `404 NOT_FOUND`

---

### `POST /api/results/{shareId}/delete-request` — 본인 결과 삭제 요청

**요청 본문**
```json
{ "anonId": "3f2b6c1e-8a4d-4c2e-9b1a-2d5e7f9a0c11" }
```
**응답:** `202 Accepted`(본문 없음). 결과는 삭제 표시되어 조회와 통계에서 빠집니다.

**오류**
- `400 VALIDATION_ERROR`
- `403 FORBIDDEN`: `anonId`가 결과 소유자와 다를 때
- `404 NOT_FOUND`

---

### `GET /api/stats?period=all|7d` — 유형·지표 분포

`period`의 기본값은 `all`이고, 알 수 없는 값도 `all`로 처리합니다. 요청마다 집계하지 않고, 5분마다 갱신되는 집계 테이블을 읽습니다.

**응답 `200 OK`** (`Cache-Control: public, s-maxage=300, stale-while-revalidate=60`)
```json
{
  "period": "all",
  "total": 3000,
  "updatedAt": "2026-12-07T12:05:00.000Z",
  "minSampleMet": true,
  "types": [
    { "code": "ESFJ", "count": 294, "ratio": 9.8, "rank": 1 }
  ],
  "axes": [
    { "axis": "EI", "first": 51.2, "second": 48.8 }
  ]
}
```
- `minSampleMet`가 `false`면 표본 부족입니다. 이때 화면은 비율 대신 빈 상태를 보여 줍니다.
- 비율(`ratio`)은 소수 둘째 자리까지 반올림합니다. 합이 정확히 100.00이 되도록 차이를 가장 큰 항목에서 조정합니다.

**오류:** `500 INTERNAL`

---

### `GET /api/og/{shareId}?format=feed|story|og` — 결과 이미지

| `format` | 크기 | 용도 |
|---|---|---|
| `feed` | 1080×1350 | 인스타그램 피드 |
| `story` | 1080×1920 | 인스타그램 스토리(상·하단 250px 안전 영역) |
| `og` (기본) | 1200×630 | 링크 미리보기 |

**응답:** `200 OK`, `image/png` (`Cache-Control: public, max-age=2592000, immutable`, 30일 캐시)

**오류:** `404 NOT_FOUND`, `500 INTERNAL`

---

### `POST /api/events/share` — 공유·저장 이벤트 기록

**요청 본문**
```json
{ "shareId": "Xy7Kp2Qa", "action": "share", "channel": "kakao" }
```

| 필드 | 값 |
|---|---|
| `action` | `share`, `image_save` |
| `channel` | `kakao`, `x`, `link`, `webshare`, `feed`, `story` |

**응답:** `204 No Content`

**오류:** `400 VALIDATION_ERROR`(형식 오류 또는 존재하지 않는 결과)

---

### `GET /api/cron/aggregate` — 통계 집계 (내부용)

Vercel Cron이 5분마다 호출합니다(`vercel.json`). 하는 일은 다음 두 가지입니다.
- `type_stats`, `axis_stats` 갱신
- 24시간이 지난 IP 해시 삭제

| 헤더 | 설명 |
|---|---|
| `Authorization: Bearer {CRON_SECRET}` | `CRON_SECRET`이 설정된 경우 필수 |

**응답:** `200 OK` `{ "ok": true }`

**오류:** `403 FORBIDDEN`

---

### `/api/auth/*` — 구글 로그인 (Auth.js)

Auth.js v5가 제공하는 엔드포인트입니다. 로그인 설정(`AUTH_*`)이 없으면 모두 `404 NOT_FOUND`를 돌려줍니다.

| 메서드·경로 | 설명 |
|---|---|
| `GET /api/auth/session` | 현재 세션. 로그아웃 상태면 `null`, 로그인 상태면 `{ "user": { "name": "..." }, "expires": "..." }` |
| `GET /api/auth/csrf` | `{ "csrfToken": "..." }` |
| `GET /api/auth/providers` | 사용 가능한 로그인 제공자(`google`) |
| `POST /api/auth/signin/google` | 폼 필드 `csrfToken`, `callbackUrl` → 구글 인증 화면으로 302 |
| `GET /api/auth/callback/google` | 구글 인증 후 돌아오는 콜백 |
| `POST /api/auth/signout` | 폼 필드 `csrfToken`, `callbackUrl` → 로그아웃 |

---

## 프로젝트 구조

```
packages/core/          클라이언트·서버 공용 순수 로직 (React·Next·DB 의존 없음)
  judge.ts              판정 로직: 유일한 구현
  counting.ts           통계 반영 여부 판정
  stats.ts              비율 계산·100% 보정·최소 표본
  schemas/              Zod 스키마(콘텐츠, API)
content/
  questions/qs-v1.json  문항 세트
  types/{CODE}.json     16유형 콘텐츠
app/                    페이지와 Route Handler
  (site)/               헤더·푸터가 있는 페이지(랜딩, 결과, 유형, 통계, 안내)
  test/                 테스트 화면
  api/                  API (위 문서 참고)
components/             ui/(기본 부품), layout/, test/, result/, landing/, stats/, types/
stores/test-store.ts    테스트 진행 상태(Zustand + localStorage)
lib/                    클라이언트 도우미(storage, copy, analytics, deploy 등)
lib/server/             서버 전용(db, results, stats, ratelimit, ip-hash, og-render, auth)
db/                     Drizzle 스키마·마이그레이션
scripts/                정적 빌드, 시드, 마이그레이션, 일러스트 생성
static-export/          GitHub Pages 정적 빌드에서만 쓰는 라우트(유형별 결과 이미지)
tests/unit/, tests/e2e/ Vitest, Playwright
```

### 단일 출처 원칙
같은 로직이나 값을 여러 곳에 두지 않습니다. 각각 한 파일에서만 정의하고 가져다 씁니다.

| 대상 | 파일 |
|---|---|
| 판정 | `packages/core/judge.ts` |
| 문구·비공식 고지 | `lib/copy.ts` |
| 이벤트명·저장소 키 | `lib/constants.ts` |
| 디자인 토큰 | `app/globals.css` |
| 콘텐츠 | `content/` JSON |

### 데이터베이스 테이블

| 테이블 | 내용 |
|---|---|
| `test_results` | 결과(공유 ID, 응답, 유형, 점수, 통계 반영 여부, IP 해시, 삭제 시각) |
| `type_stats`, `axis_stats` | 5분 주기 집계 스냅숏 |
| `share_events` | 공유·이미지 저장 이벤트 |

---

## 판정 규칙

1. 문항의 각 선택지에는 어느 성향(`pole`, 예: `E`)에 점수를 줄지가 데이터로 정해져 있습니다. 화면에 표시된 위치(A/B)가 아니라 이 값으로 판정합니다.
2. 지표마다 3문항이므로, 더 많이 선택된 쪽이 그 지표의 결과가 됩니다(예: E 2 : I 1 → E).
3. 지표별 응답 수가 정확히 3이 아니면 결과를 만들지 않고 `INVALID_ANSWERS`를 돌려줍니다. 기본값으로 대신 채우지 않습니다.
4. 브라우저와 서버가 같은 `judge.ts`를 씁니다. 서버는 항상 다시 계산하고, 결과가 다르면 서버 값을 씁니다.

---

## 테스트

| 종류 | 명령 | 범위 |
|---|---|---|
| 단위 | `npm test` | 판정(TC-1~6), 비율 보정, 통계 반영 판정, Zod 스키마, 콘텐츠 검증, 디자인 토큰 색 대비 |
| E2E | `npm run test:e2e` | 12문항 완료, 이전·뒤로가기, 연타, 이어하기, 친구 결과 모드, 키보드만으로 완주 |
| 접근성 | `npm run test:e2e` 안의 axe | 주요 화면 위반 0건, 모든 페이지 푸터의 비공식 고지 |

E2E는 먼저 `npm run build`가 필요합니다.
- 포트 3200, 별도 DB(`.data/e2e`)를 쓰고, 모바일·데스크톱 두 환경에서 실행합니다.

CI 순서: lint → typecheck → 단위 → 콘텐츠 검증 → E2E

---

## 배포

### Vercel (전체 기능)
- 함수 리전은 `icn1`이고, `vercel.json`의 Cron이 5분마다 통계를 집계합니다.
- 운영에서는 다음을 설정하세요.
  - 필수: `DATABASE_URL`, `IP_HASH_SECRET`, `CRON_SECRET`, `NEXT_PUBLIC_SITE_URL`
  - 권장: Upstash Redis
- DB 마이그레이션: `DATABASE_URL=... npm run db:migrate`

### GitHub Pages (정적 데모)
- `main`에 푸시할 때마다 `.github/workflows/deploy-pages.yml`이 다음 순서로 자동 배포합니다.
  1. lint·typecheck·단위 테스트
  2. `npm run build:static`
  3. Pages 업로드
- 서버가 없으므로 다음 기능이 다르게 동작합니다.
  - **결과:** 저장하지 않고 브라우저 판정 결과를 보여 줍니다.
  - **이미지 저장:** 빌드 때 유형별로 미리 만든 이미지를 씁니다. 그래서 응답 점수 막대는 빠집니다.
  - **공유:** 유형 소개 페이지 링크를 공유합니다.
  - **없는 기능:** 통계 페이지와 구글 로그인
- 로컬에서 정적 빌드 만들기:
  ```bash
  PAGES_BASE_PATH=/claude-mbti npm run build:static   # 결과물: out/
  ```
  Windows Git Bash에서는 경로가 바뀌지 않도록 앞에 `MSYS_NO_PATHCONV=1`을 붙이세요.

---

## 상표·고지

- 서비스명, 페이지 제목, 로고, 파일명에 특정 성격 검사의 상표명을 쓰지 않습니다.
- "공식", "정확한"처럼 공식 검사로 오해할 수 있는 표현을 쓰지 않습니다.
- 비공식 고지 문구는 다음 위치에 모두 들어갑니다.
  - 모든 페이지 푸터
  - 랜딩 시작 버튼 아래
  - 결과 카드 아래
  - 결과 이미지 하단
  - 링크 미리보기 설명
- 유형 별칭과 그룹 색상은 자체적으로 만든 것입니다.
