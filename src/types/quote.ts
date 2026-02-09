/**
 * 인쇄 견적 시스템 타입 정의
 *
 * SPEC-PRINT-008 REQ-007 ~ REQ-011 구현
 */

import { z } from 'zod';

// ============================================================================
// 열거형 정의
// ============================================================================

/**
 * 인쇄 방식
 */
export enum PrintMethod {
  OFFSET = 'offset',   // 옵셋 인쇄
  DIGITAL = 'digital'  // 디지털 인쇄
}

/**
 * 용지 타입
 */
export enum PaperType {
  /**
   * 일반 인쇄용지
   */
  REGULAR = 'regular',

  /**
   * 고급 인쇄용지 (아트지, 스노우지 등)
   */
  PREMIUM = 'premium',

  /**
   * 특수 용지 (합지, PVC 등)
   */
  SPECIAL = 'special'
}

/**
 * 용지 그람수 (g/m²)
 */
export enum PaperWeight {
  W80 = 80,
  W100 = 100,
  W120 = 120,
  W150 = 150,
  W180 = 180,
  W200 = 200,
  W210 = 210,
  W250 = 250,
  W300 = 300
}

/**
 * 인쇄 크기
 */
export enum PrintSize {
  A4 = 'A4',
  A3 = 'A3',
  B4 = 'B4',
  B5 = 'B5',
  BUSINESS_CARD = 'business_card',
  POSTCARD = 'postcard'
}

/**
 * 배송 지역
 */
export enum ShippingRegion {
  SEOUL = 'seoul',           // 서울
  GYEONGGI = 'gyeonggi',     // 경기
  METRO = 'metro',           // 광역시
  PROVINCE = 'province',     // 도
  JEJU = 'jeju'             // 제주
}

/**
 * 추가 옵션 타입
 */
export enum AdditionalOptionType {
  LAMINATION = 'lamination',       // 코팅
  FOIL_STAMPING = 'foil_stamping', // 박색 (히트수)
  EMBOSSING = 'embossing',         // 엠보싱/데보싱
  DIE_CUTTING = 'die_cutting',     // 재단 (형틀)
  BINDING = 'binding'              // 제본
}

/**
 * 코팅 유형
 */
export enum LaminationType {
  NONE = 'none',
  GLOSSY = 'glossy',    // 광택 코팅
  MATTE = 'matte'       // 무광 코팅
}

// ============================================================================
// Zod 스키마 정의
// ============================================================================

/**
 * 용지 옵션 스키마
 */
export const PaperOptionSchema = z.object({
  /**
   * 용지 타입
   */
  type: z.nativeEnum(PaperType),

  /**
   * 용지 그람수 (g/m²)
   */
  weight: z.nativeEnum(PaperWeight),

  /**
   * 단가 (원/매)
   */
  unitPrice: z.number().positive('용지 단가는 0보다 커야 합니다')
});

/**
 * 가격 정책 스키마
 */
export const PricePolicySchema = z.object({
  /**
   * 인쇄 방식 계수
   * 옵셋: 1.0, 디지털: 1.2
   */
  printMethodCoefficients: z.record(z.nativeEnum(PrintMethod), z.number().positive()),

  /**
   * 크기 계수
   */
  sizeCoefficients: z.record(z.nativeEnum(PrintSize), z.number().positive()),

  /**
   * 옵셋 인쇄 판비 (원/판)
   */
  offsetPlateCost: z.number().nonnegative(),

  /**
   * 수량별 할인율
   * 키: 수량, 값: 할인율 (0-1)
   */
  quantityDiscounts: z.array(z.object({
    minQuantity: z.number().positive(),
    maxQuantity: z.number().positive(),
    discountRate: z.number().min(0).max(1)
  })),

  /**
   * 추가 옵션 단가 (원/매)
   */
  additionalOptionPrices: z.record(z.nativeEnum(AdditionalOptionType), z.number().nonnegative())
});

/**
 * 견적 요청 스키마
 */
export const QuoteRequestSchema = z.object({
  /**
   * 인쇄 방식
   */
  printMethod: z.nativeEnum(PrintMethod),

  /**
   * 용지 정보
   */
  paper: PaperOptionSchema,

  /**
   * 인쇄 크기
   */
  size: z.nativeEnum(PrintSize),

  /**
   * 인쇄 수량
   */
  quantity: z.number().positive('수량은 0보다 커야 합니다').int('수량은 정수여야 합니다'),

  /**
   * 배송 지역
   */
  shippingRegion: z.nativeEnum(ShippingRegion),

  /**
   * 추가 옵션들
   */
  additionalOptions: z.array(z.object({
    type: z.nativeEnum(AdditionalOptionType),
    subtype: z.string().optional(), // 코팅 유형 등 세부 옵션
    unitPrice: z.number().nonnegative().optional() // 커스텀 단가 (미입력 시 정책 기본값 사용)
  })).default([]),

  /**
   * 긴급 주문 여부 (추가 비용 발생)
   */
  isUrgent: z.boolean().default(false)
});

/**
 * 비용 분석 상세 스키마
 */
export const CostBreakdownSchema = z.object({
  /**
   * 기본 인쇄비
   */
  basePrintCost: z.number().nonnegative(),

  /**
   * 판비
   */
  plateCost: z.number().nonnegative(),

  /**
   * 수량 할인 전 비용
   */
  subtotalBeforeDiscount: z.number().nonnegative(),

  /**
   * 수량 할인액
   */
  quantityDiscount: z.number().nonnegative(),

  /**
   * 추가 옵션비
   */
  additionalOptionsCost: z.number().nonnegative(),

  /**
   * 소계 (할인 적용 후)
   */
  subtotal: z.number().nonnegative(),

  /**
   * 부가세 (10%)
   */
  tax: z.number().nonnegative(),

  /**
   * 배송비
   */
  shippingCost: z.number().nonnegative(),

  /**
   * 긴급 주문 추가비
   */
  urgentCost: z.number().nonnegative()
});

/**
 * 견적 응답 스키마
 */
export const QuoteResponseSchema = z.object({
  /**
   * 요청 ID
   */
  requestId: z.string().uuid(),

  /**
   * 최종 견적가 (부가세 포함)
   */
  totalAmount: z.number().nonnegative(),

  /**
   * 비용 분석 상세
   */
  breakdown: CostBreakdownSchema,

  /**
   * 적용된 할인율
   */
  appliedDiscountRate: z.number().min(0).max(1),

  /**
   * 견적 유효기간
   */
  validUntil: z.string().datetime(),

  /**
   * 견적 생성 시간
   */
  createdAt: z.string().datetime(),

  /**
   * 메시지 (특이사항 등)
   */
  message: z.string().optional()
});

/**
 * 배송비 정책 스키마
 */
export const ShippingPolicySchema = z.object({
  /**
   * 지역별 기본 배송비
   */
  baseRates: z.record(z.nativeEnum(ShippingRegion), z.number().nonnegative()),

  /**
   * 무료 배송 기준 금액
   */
  freeShippingThreshold: z.number().nonnegative(),

  /**
   * 제주도 추가 배송비
   */
  jejuSurcharge: z.number().nonnegative()
});

/**
 * 긴급 주문 정책 스키마
 */
export const UrgentOrderPolicySchema = z.object({
  /**
   * 긴급 주문 추가비율 (0-1)
   */
  surchargeRate: z.number().min(0).max(1),

  /**
   * 최소 긴급 주문 추가비
   */
  minSurcharge: z.number().nonnegative()
});

// ============================================================================
// TypeScript 타입 추출
// ============================================================================

export type PaperOption = z.infer<typeof PaperOptionSchema>;
export type PricePolicy = z.infer<typeof PricePolicySchema>;
export type QuoteRequest = z.infer<typeof QuoteRequestSchema>;
export type QuoteResponse = z.infer<typeof QuoteResponseSchema>;
export type CostBreakdown = z.infer<typeof CostBreakdownSchema>;
export type ShippingPolicy = z.infer<typeof ShippingPolicySchema>;
export type UrgentOrderPolicy = z.infer<typeof UrgentOrderPolicySchema>;
export type AdditionalOption = z.infer<typeof QuoteRequestSchema>['additionalOptions'][number];

// ============================================================================
// 기본 정책 상수
// ============================================================================

/**
 * 기본 가격 정책
 */
export const DEFAULT_PRICE_POLICY: PricePolicy = {
  printMethodCoefficients: {
    [PrintMethod.OFFSET]: 1.0,
    [PrintMethod.DIGITAL]: 1.2
  },
  sizeCoefficients: {
    [PrintSize.A4]: 1.0,
    [PrintSize.A3]: 1.5,
    [PrintSize.B4]: 1.3,
    [PrintSize.B5]: 0.8,
    [PrintSize.BUSINESS_CARD]: 0.3,
    [PrintSize.POSTCARD]: 0.4
  },
  offsetPlateCost: 30000,
  quantityDiscounts: [
    { minQuantity: 1, maxQuantity: 100, discountRate: 0 },
    { minQuantity: 101, maxQuantity: 500, discountRate: 0.05 },
    { minQuantity: 501, maxQuantity: 1000, discountRate: 0.10 },
    { minQuantity: 1001, maxQuantity: 5000, discountRate: 0.15 },
    { minQuantity: 5001, maxQuantity: 10000, discountRate: 0.20 },
    { minQuantity: 10001, maxQuantity: Number.MAX_SAFE_INTEGER, discountRate: 0.25 }
  ],
  additionalOptionPrices: {
    [AdditionalOptionType.LAMINATION]: 50,
    [AdditionalOptionType.FOIL_STAMPING]: 200,
    [AdditionalOptionType.EMBOSSING]: 150,
    [AdditionalOptionType.DIE_CUTTING]: 100,
    [AdditionalOptionType.BINDING]: 300
  }
};

/**
 * 기본 배송비 정책
 */
export const DEFAULT_SHIPPING_POLICY: ShippingPolicy = {
  baseRates: {
    [ShippingRegion.SEOUL]: 3000,
    [ShippingRegion.GYEONGGI]: 3000,
    [ShippingRegion.METRO]: 4000,
    [ShippingRegion.PROVINCE]: 5000,
    [ShippingRegion.JEJU]: 8000
  },
  freeShippingThreshold: 50000,
  jejuSurcharge: 5000
};

/**
 * 기본 긴급 주문 정책
 */
export const DEFAULT_URGENT_ORDER_POLICY: UrgentOrderPolicy = {
  surchargeRate: 0.3,  // 30% 추가
  minSurcharge: 10000  // 최소 10,000원
};

/**
 * 견적 유효기간 (일)
 */
export const QUOTE_VALIDITY_DAYS = 7;

/**
 * 부가세율
 */
export const TAX_RATE = 0.1;
