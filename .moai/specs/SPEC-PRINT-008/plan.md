# SPEC-PRINT-008: 인쇄 자동주문 견적 시스템 - 구현 계획

## 1. 구현 개요

### 1.1 개발 방식

- **방식**: DDD (Domain-Driven Development)
- **사유**: 기존 코드베이스 테스트 커버리지 낮음 (10% 미만 추정)
- **순환**: ANALYZE → PRESERVE → IMPROVE

### 1.2 기술 스택

**Frontend:**
- React 18+ (TypeScript 5.5+)
- Zustand (상태 관리)
- Tailwind CSS (스타일링)
- Zod (폼 검증)

**Backend (TypeScript):**
- Node.js 20+
- Fastify 또는 Express (웹 서버)
- better-sqlite3 (가격 정책 저장소, 기존 활용)

### 1.3 마일스톤

| 마일스톤 | 기간 | 주요 산출물 |
|---------|------|-----------|
| M1: 기반 구조 | 3일 | 프로젝트 셋업, 기본 UI 틀 |
| M2: 옵션 선택 UI | 5일 | 용지, 크기, 수량 선택 |
| M3: 가격 계산 엔진 | 4일 | 실시간 가격 계산 |
| M4: 미리보기 | 4일 | 시각적 미리보기 기능 |
| M5: 반응형 및 접근성 | 3일 | 모바일 최적화, WCAG 준수 |
| **총계** | **19일** | |

## 2. 아키텍처 설계

### 2.1 시스템 구성도

```
┌─────────────────────────────────────────────────────────────┐
│                         Client Layer                        │
│  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐   │
│  │ Option        │  │ Quote         │  │ Preview       │   │
│  │ Selector UI   │  │ Calculator    │  │ Renderer      │   │
│  └───────────────┘  └───────────────┘  └───────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            ↓ HTTPS/WebSocket
┌─────────────────────────────────────────────────────────────┐
│                         API Layer                           │
│  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐   │
│  │ Price         │  │ Quote         │  │ Email         │   │
│  │ Policy API    │  │ Calculator    │  │ Service       │   │
│  └───────────────┘  └───────────────┘  └───────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                       Domain Layer                          │
│  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐   │
│  │ Pricing       │  │ Discount      │  │ Shipping      │   │
│  │ Engine        │  │ Calculator    │  │ Calculator    │   │
│  └───────────────┘  └───────────────┘  └───────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                      Data Layer                             │
│  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐   │
│  │ Price Policy  │  │ Quote History │  │ Session       │   │
│  │ Repository    │  │ Store         │  │ Store         │   │
│  └───────────────┘  └───────────────┘  └───────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 모듈 구조

```
src/
├── quote/                    # 견적 시스템 메인 모듈
│   ├── domain/              # 도메인 로직
│   │   ├── pricing/         # 가격 계산
│   │   ├── discount/        # 할인 로직
│   │   └── shipping/        # 배송비 계산
│   ├── application/         # 애플리케이션 서비스
│   │   ├── calculator.ts    # 견적 계산기
│   │   └── validator.ts     # 옵션 검증
│   ├── infrastructure/      # 인프라
│   │   ├── repository/      # 데이터 접근
│   │   └── email/           # 이메일 발송
│   └── api/                 # API 엔드포인트
│       ├── routes.ts
│       └── handlers.ts
├── ui/                      # 프론트엔드 UI
│   ├── components/          # React 컴포넌트
│   │   ├── option-selector/
│   │   ├── quote-display/
│   │   └── preview/
│   ├── hooks/               # React Hooks
│   │   ├── useQuote.ts
│   │   └── useOptions.ts
│   └── store/               # Zustand 스토어
│       └── quoteStore.ts
└── types/                   # TypeScript 타입
    └── quote.ts
```

## 3. DDD 개발 사이클

### 3.1 ANALYZE 단계

**목표**: 기존 시스템과 새로운 견적 시스템의 통합 방식 분석

분석 항목:
- Figma 데이터 구조와의 호환성 (SPEC-FIGMA-001)
- HTML 파서와의 연동 방식 (SPEC-FIGMA-002)
- 기존 가격 데이터 포맷 분석
- 통합 지점 식별

산출물:
- 통합 분석 문서
- 인터페이스 정의
- 데이터 매핑 표

### 3.2 PRESERVE 단계

**목표**: 기존 기능에 영향을 주지 않도록 특성 테스트 작성

특성 테스트 대상:
- Figma 플러그인 연동 (변경 없어야 함)
- HTML 파서 동작 (변경 없어야 함)
- 데이터베이스 스키마 (새 테이블만 추가)

테스트 커버리지 목표: 85%

### 3.3 IMPROVE 단계

**목표**: 새로운 견적 기능을 안전하게 추가

개발 순서:
1. 도메인 계층 (가격 계산 로직)
2. 애플리케이션 계층 (견적 서비스)
3. API 계층 (엔드포인트)
4. UI 계층 (React 컴포넌트)

각 단계마다 특성 테스트 실행

## 4. 상세 구현 계획

### 4.1 데이터베이스 스키마

**새 테이블 추가:**

```sql
-- 용지 가격 정책
CREATE TABLE paper_prices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  paper_code TEXT NOT NULL UNIQUE,
  paper_name TEXT NOT NULL,
  gsm INTEGER NOT NULL,
  base_price INTEGER NOT NULL,
  size_multiplier REAL NOT NULL,
  coating_compatible INTEGER NOT NULL,
  stock_status TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- 옵션 가격 정책
CREATE TABLE option_prices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  option_code TEXT NOT NULL UNIQUE,
  option_name TEXT NOT NULL,
  unit_type TEXT NOT NULL,
  unit_price INTEGER NOT NULL,
  min_quantity INTEGER NOT NULL,
  max_quantity INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- 수량별 할인 정책
CREATE TABLE discount_tiers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  min_qty INTEGER NOT NULL,
  max_qty INTEGER NOT NULL,
  discount_rate REAL NOT NULL,
  created_at INTEGER NOT NULL
);

-- 배송비 정책
CREATE TABLE shipping_policies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  region TEXT NOT NULL UNIQUE,
  base_fee INTEGER NOT NULL,
  free_threshold INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

-- 견적 이력
CREATE TABLE quote_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  quote_number TEXT NOT NULL UNIQUE,
  options_json TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  calculated_price INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);

-- 인덱스
CREATE INDEX idx_quote_history_number ON quote_history(quote_number);
CREATE INDEX idx_quote_history_created ON quote_history(created_at);
```

### 4.2 API 엔드포인트 설계

```
GET  /api/v1/options/papers        - 용지 옵션 목록
GET  /api/v1/options/sizes         - 크기 옵션 목록
GET  /api/v1/options/coatings      - 코팅 옵션 목록
GET  /api/v1/options/postpress     - 후가공 옵션 목록

POST /api/v1/quote/calculate       - 견적 계산
GET  /api/v1/quote/:number         - 견적 조회
POST /api/v1/quote/email           - 견적 이메일 발송

GET  /api/v1/validate/combination  - 옵션 조합 검증
```

### 4.3 UI 컴포넌트 구조

```
<OptionSelector />          # 메인 컨테이너
  <ProgressBar />           # 진행 상태
  <PaperSelector />         # 용지 선택
    <PaperTypeSelector />
    <PaperGsmSelector />
  <SizeSelector />          # 크기 선택
    <StandardSizeSelector />
    <CustomSizeInput />
  <QuantityInput />         # 수량 입력
  <PrintMethodSelector />   # 인쇄 방식
  <CoatingSelector />       # 코팅 옵션
  <PostpressSelector />     # 후가공 옵션
    <DieCutSelector />
    <FoilStampSelector />
    <EmbossSelector />
    <NumberingSelector />
    <CornerSelector />

<QuoteDisplay />            # 견적 표시
  <PriceBreakdown />        # 가격 상세
  <DiscountInfo />          # 할인 정보
  <ShippingFee />           # 배송비
  <TotalPrice />            # 총액

<PreviewRenderer />         # 미리보기
  <PaperTexture />          # 용지 질감
  <SizeComparison />        # 크기 비교
  <CoatingEffect />         # 코팅 효과
  <PostpressOverlay />      # 후가공 위치
  <RotationControls />      # 회전 컨트롤
```

## 5. 테스트 전략

### 5.1 단위 테스트

대상:
- 가격 계산 로직 (모든 edge case)
- 할인 계산 (모든 구간)
- 배송비 계산 (모든 지역)
- 옵션 검증 (불가 조합)

커버리지 목표: 90%

### 5.2 통합 테스트

대상:
- API 엔드포인트
- 데이터베이스 연동
- 외부 서비스 연동 (이메일)

### 5.3 E2E 테스트

시나리오:
- 기본 옵션 선택 → 견적 확인
- 옵션 변경 → 가격 업데이트
- 불가 조합 선택 → 에러 메시지
- 미리보기 렌더링
- 이메일 발송

도구: Playwright

### 5.4 성능 테스트

지표:
- 가격 계산 응답 시간: < 100ms
- API 처리량: 100 TPS
- 동시 사용자 1,000명 지원

도구: k6

## 6. 롤아웃 전략

### 6.1 Phase 1: MVP (2주)

- 필수 옵션만 (용지, 크기, 수량, 인쇄 방식)
- 기본 코팅 (무광, 유광)
- 단순 미리보기
- 국내 배송만

성공 지표:
- 옵션 선택 완료율 60%+
- 가격 계산 정확도 100%

### 6.2 Phase 2: 전체 기능 (3주)

- 모든 코팅 옵션
- 기본 후가공
- 고급 미리보기
- 견적 이메일 발송

성공 지표:
- 견적에서 주문 전환율 25%+
- 사용자 만족도 4.0/5.0+

### 6.3 Phase 3: 확장 (4주)

- 모든 후가공 옵션
- 사용자 정의 크기
- 해외 배송
- 대량 주문 할인 커스터마이징

## 7. 리스크 완화

### 7.1 기술적 리스크

**리스크**: 가격 계산 복잡도
- **완화**: 도메인 로직 분리, 단위 테스트 강화

**리스크**: 미리보기 성능
- **완화**: 캐싱 전략, 지연 로딩, 썸네일 활용

### 7.2 비즈니스 리스크

**리스크**: 가격 정책 변경
- **완화**: 버전 관리, 자동 마이그레이션

**리스크**: 재고 부족
- **완화**: 실시간 재고 연동, 품절 표시

### 7.3 운영 리스크

**리스크**: 배포 실패
- **완화**: 블루-그린 배포, 롤백 계획

**리스크**: 데이터베이스 마이그레이션
- **완화**: 마이그레이션 스크립트 테스트, 롤백 계획

## 8. 모니터링 및 로깅

### 8.1 모니터링 지표

- 시스템: CPU, 메모리, 디스크 사용량
- 애플리케이션: 응답 시간, 에러율, 처리량
- 비즈니스: 견적 생성 수, 주문 전환율

### 8.2 로깅 전략

구조화된 로그 (JSON):
- 타임스탬프
- 로그 레벨 (ERROR, WARN, INFO, DEBUG)
- 요청 ID (추적 가능)
- 사용자 ID (인증된 경우)
- 이벤트 타입
- 관련 데이터

### 8.3 알림 규칙

- 에러율 1% 이상: PagerDuty
- 응답 시간 500ms 이상: Slack
- 데이터베이스 연결 실패: PagerDuty
- 견적 계산 실패: Slack

## 9. 문서화

### 9.1 기술 문서

- API 명세 (OpenAPI 3.0)
- 아키텍처 다이어그램
- 데이터베이스 스키마
- 배포 가이드

### 9.2 사용자 문서

- 견적 시스템 사용 가이드
- FAQ
- 트러블슈팅 가이드

### 9.3 개발자 문서

- 개발 환경 설정
- 코드 컨벤션
- PR 템플릿
- 릴리즈 프로세스

## 10. 성공 기준

### 10.1 기능적 완성도

- 모든 MUST 요구사항 구현 (100%)
- 모든 SHOULD 요구사항 구현 (80%+)
- 단위 테스트 커버리지 85%+
- E2E 테스트 통과 100%

### 10.2 비기능적 기준

- 평균 응답 시간 < 100ms
- P95 응답 시간 < 200ms
- 가동 시간 99.9%+
- 접근성 점수 90점+ (Lighthouse)

### 10.3 비즈니스 지표

- 견적 생성 완료율 70%+
- 견적에서 주문 전환율 30%+
- 사용자 만족도 4.5/5.0+
- 고객 문의 감소 40%+
