# 인쇄 견적 계산 API 구현 문서

## 개요

인쇄 견적 계산 API는 옵셋/디지털 인쇄 방식에 따른 가격 계산, 수량별 할인, 추가 옵션비, 배송비를 포함한 종합 견적 시스템을 제공합니다.

## 파일 구조

```
src/
├── types/
│   └── quote.ts                    # 견적 관련 타입 정의
├── lib/
│   ├── pricing-engine.ts           # 가격 계산 엔진
│   └── pricing-engine.test.ts      # 단위 테스트
├── api/
│   └── quote.ts                    # API 엔드포인트
scripts/
├── test-pricing-engine.ts          # 가격 계산 엔진 테스트 실행기
└── test-quote-api.ts               # API 테스트 실행기
```

## 타입 정의

### 열거형 (Enums)

| 열거형 | 값 | 설명 |
|-------|---|------|
| `PrintMethod` | `OFFSET`, `DIGITAL` | 인쇄 방식 |
| `PaperType` | `REGULAR`, `PREMIUM`, `SPECIAL` | 용지 타입 |
| `PaperWeight` | `80`~`300` | 용지 그람수 (g/m²) |
| `PrintSize` | `A4`, `A3`, `B4`, `B5`, `BUSINESS_CARD`, `POSTCARD` | 인쇄 크기 |
| `ShippingRegion` | `SEOUL`, `GYEONGGI`, `METRO`, `PROVINCE`, `JEJU` | 배송 지역 |
| `AdditionalOptionType` | `LAMINATION`, `FOIL_STAMPING`, `EMBOSSING`, `DIE_CUTTING`, `BINDING` | 추가 옵션 |

### 주요 인터페이스

#### QuoteRequest (견적 요청)

```typescript
{
  printMethod: PrintMethod;           // 인쇄 방식
  paper: {
    type: PaperType;                  // 용지 타입
    weight: PaperWeight;              // 용지 그람수
    unitPrice: number;                // 용지 단가 (원/매)
  };
  size: PrintSize;                    // 인쇄 크기
  quantity: number;                   // 인쇄 수량
  shippingRegion: ShippingRegion;     // 배송 지역
  additionalOptions: Array<{
    type: AdditionalOptionType;
    subtype?: string;                 // 세부 옵션 (예: 코팅 유형)
    unitPrice?: number;               // 커스텀 단가
  }>;
  isUrgent: boolean;                  // 긴급 주문 여부
}
```

#### QuoteResponse (견적 응답)

```typescript
{
  requestId: string;                  // 요청 UUID
  totalAmount: number;                // 최종 견적가 (부가세 포함)
  breakdown: {
    basePrintCost: number;            // 기본 인쇄비
    plateCost: number;                // 판비
    subtotalBeforeDiscount: number;   // 할인 전 소계
    quantityDiscount: number;         // 수량 할인액
    additionalOptionsCost: number;    // 추가 옵션비
    subtotal: number;                 // 소계 (할인 후)
    tax: number;                      // 부가세 (10%)
    shippingCost: number;             // 배송비
    urgentCost: number;               // 긴급 주문 추가비
  };
  appliedDiscountRate: number;        // 적용된 할인율
  validUntil: string;                 // 견적 유효기간 (ISO 8601)
  createdAt: string;                  // 생성 시간 (ISO 8601)
  message?: string;                   // 특이사항 메시지
}
```

## 가격 계산 로직

### 1. 기본 인쇄비

```
기본 인쇄비 = 용지 단가 × 수량 × 인쇄 방식 계수 × 크기 계수
```

| 인쇄 방식 | 계수 |
|---------|------|
| 옵셋 | 1.0 |
| 디지털 | 1.2 |

| 크기 | 계수 |
|-----|------|
| A4 | 1.0 |
| A3 | 1.5 |
| B4 | 1.3 |
| B5 | 0.8 |
| 명함 | 0.3 |
| 엽서 | 0.4 |

### 2. 판비

| 인쇄 방식 | 판비 |
|---------|------|
| 옵셋 | 30,000원/판 |
| 디지털 | 무료 |

### 3. 수량별 할인

| 수량 구간 | 할인율 |
|---------|--------|
| 1 - 100 | 0% |
| 101 - 500 | 5% |
| 501 - 1,000 | 10% |
| 1,001 - 5,000 | 15% |
| 5,001 - 10,000 | 20% |
| 10,001+ | 25% |

### 4. 추가 옵션비

```
추가 옵션비 = 각 옵션 단가 × 수량
```

| 옵션 | 기본 단가 |
|-----|----------|
| 코팅 | 50원/매 |
| 박색 (히트수) | 200원/매 |
| 엠보싱/데보싱 | 150원/매 |
| 재단 (형틀) | 100원/매 |
| 제본 | 300원/매 |

### 5. 배송비

| 지역 | 기본 배송비 |
|-----|-----------|
| 서울 | 3,000원 |
| 경기 | 3,000원 |
| 광역시 | 4,000원 |
| 도 | 5,000원 |
| 제주 | 8,000원 (기본 3,000원 + 추가 5,000원) |

**무료 배송:** 50,000원 이상 주문 시

### 6. 긴급 주문 추가비

- 기본 금액의 30% 추가
- 최소 10,000원

### 7. 부가세

- 소계의 10%

## API 엔드포인트

### POST /api/quote

단일 견적 계산

**요청 예시:**

```json
{
  "printMethod": "offset",
  "paper": {
    "type": "regular",
    "weight": 150,
    "unitPrice": 100
  },
  "size": "A4",
  "quantity": 500,
  "shippingRegion": "seoul",
  "additionalOptions": [
    { "type": "lamination" }
  ],
  "isUrgent": false
}
```

**응답 예시:**

```json
{
  "success": true,
  "data": {
    "requestId": "550e8400-e29b-41d4-a716-446655440000",
    "totalAmount": 48950,
    "breakdown": {
      "basePrintCost": 50000,
      "plateCost": 30000,
      "subtotalBeforeDiscount": 85000,
      "quantityDiscount": 4250,
      "additionalOptionsCost": 25000,
      "subtotal": 105750,
      "tax": 10575,
      "shippingCost": 3000,
      "urgentCost": 0
    },
    "appliedDiscountRate": 0.05,
    "validUntil": "2026-02-16T12:00:00.000Z",
    "createdAt": "2026-02-09T12:00:00.000Z",
    "message": "수량 할인 5%가 적용되었습니다."
  },
  "timestamp": "2026-02-09T12:00:00.000Z"
}
```

### POST /api/quote/batch

배치 견적 계산 (최대 100개)

**요청 예시:**

```json
{
  "requests": [
    { "printMethod": "offset", "paper": {...}, "size": "A4", "quantity": 100, ... },
    { "printMethod": "digital", "paper": {...}, "size": "A4", "quantity": 500, ... }
  ]
}
```

**응답 예시:**

```json
{
  "success": true,
  "data": {
    "quotes": [...],
    "summary": {
      "totalCount": 2,
      "successCount": 2,
      "failureCount": 0,
      "minTotalAmount": 45000,
      "maxTotalAmount": 120000,
      "averageTotalAmount": 82500
    }
  },
  "timestamp": "2026-02-09T12:00:00.000Z"
}
```

### GET /api/quote/:requestId

견적 조회

**응답:** 단일 견적과 동일한 형식

### GET /api/quote/health

건강 체크

## 사용 예시

### PricingEngine 직접 사용

```typescript
import { createPricingEngine } from './lib/pricing-engine.js';

const engine = createPricingEngine();

const quote = engine.calculateQuote({
  printMethod: 'offset',
  paper: { type: 'regular', weight: 150, unitPrice: 100 },
  size: 'A4',
  quantity: 500,
  shippingRegion: 'seoul',
  additionalOptions: [],
  isUrgent: false
});

console.log(`총 견적가: ${quote.totalAmount}원`);
```

### 커스텀 정책 적용

```typescript
import { createCustomPricingEngine } from './lib/pricing-engine.js';

const engine = createCustomPricingEngine(
  { offsetPlateCost: 50000 },           // 커스텀 가격 정책
  { freeShippingThreshold: 100000 },   // 커스텀 배송비 정책
  { surchargeRate: 0.5 }               // 커스텀 긴급 주문 정책
);
```

### 유틸리티 함수

```typescript
import {
  isQuoteValid,
  filterValidQuotes,
  sortQuotesByTotalAmount,
  findCheapestQuote
} from './lib/pricing-engine.js';

// 견적 유효성 확인
if (isQuoteValid(quote)) {
  console.log('유효한 견적입니다');
}

// 유효한 견적만 필터링
const validQuotes = filterValidQuotes(quotes);

// 가격순 정렬
const sortedQuotes = sortQuotesByTotalAmount(quotes);

// 최저가 견적 찾기
const cheapest = findCheapestQuote(quotes);
```

## 테스트 실행

```bash
# 가격 계산 엔진 테스트
npx tsx scripts/test-pricing-engine.ts

# API 테스트
npx tsx scripts/test-quote-api.ts
```

## 에러 코드

| 코드 | 설명 |
|-----|------|
| `VALIDATION_ERROR` | 요청 데이터 유효성 실패 |
| `CALCULATION_ERROR` | 가격 계산 중 오류 발생 |
| `QUOTE_NOT_FOUND` | 견적을 찾을 수 없음 |
| `QUOTE_EXPIRED` | 견적 유효기간 만료 |
| `INVALID_REQUEST` | 잘못된 요청 (빈 배열 등) |
| `TOO_MANY_REQUESTS` | 요청 수 초과 (최대 100개) |
| `INVALID_JSON` | 유효하지 않은 JSON 형식 |

## 주의사항

1. **견적 유효기간:** 모든 견적은 생성일로부터 7일간 유효합니다.
2. **부가세:** 모든 금액은 부가세 10%가 포함된 금액입니다.
3. **무료 배송:** 상품 금액(배송비 제외)이 50,000원 이상일 경우 무료 배송됩니다.
4. **긴급 주문:** 긴급 주문 시 기본 금액의 30% 추가 비용이 발생합니다.

## 라이선스

Apache-2.0
