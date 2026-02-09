/**
 * 인쇄 견적 가격 계산 엔진
 *
 * SPEC-PRINT-008 REQ-007 ~ REQ-011 구현
 *
 * 가격 계산 공식:
 * - 기본 인쇄비 = 용지 단가 × 수량 × 인쇄 방식 계수 × 크기 계수
 * - 판비 = 옵셋 30,000원/판, 디지털 무료
 * - 수량별 할인: 1-100(0%), 101-500(5%), 501-1000(10%), 1001-5000(15%), 5001-10000(20%), 10001+(25%)
 * - 추가 옵션비 = 각 옵션 단가 × 수량
 * - 배송비 = 지역별 기본 요금 + 50,000원 이상 무료
 */

import { v4 as uuidv4 } from 'uuid';
import { QuoteRequestSchema, QuoteResponseSchema, CostBreakdownSchema } from '../types/quote.js';
import {
  type QuoteRequest,
  type QuoteResponse,
  type CostBreakdown,
  type PricePolicy,
  type ShippingPolicy,
  type UrgentOrderPolicy,
  type AdditionalOption,
  PrintMethod,
  DEFAULT_PRICE_POLICY,
  DEFAULT_SHIPPING_POLICY,
  DEFAULT_URGENT_ORDER_POLICY,
  QUOTE_VALIDITY_DAYS,
  TAX_RATE
} from '../types/quote.js';

// ============================================================================
// 예외 타입
// ============================================================================

/**
 * 견적 계산 오류
 */
export class QuoteCalculationError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = 'QuoteCalculationError';
  }
}

/**
 * 유효성 검증 오류
 */
export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

// ============================================================================
// 메인 클래스 정의
// ============================================================================

/**
 * 인쇄 견적 가격 계산 엔진
 */
export class PricingEngine {
  private readonly pricePolicy: PricePolicy;
  private readonly shippingPolicy: ShippingPolicy;
  private readonly urgentOrderPolicy: UrgentOrderPolicy;

  /**
   * PricingEngine 생성자
   *
   * @param pricePolicy - 가격 정책 (미입력 시 기본 정책 사용)
   * @param shippingPolicy - 배송비 정책 (미입력 시 기본 정책 사용)
   * @param urgentOrderPolicy - 긴급 주문 정책 (미입력 시 기본 정책 사용)
   */
  constructor(
    pricePolicy?: Partial<PricePolicy>,
    shippingPolicy?: Partial<ShippingPolicy>,
    urgentOrderPolicy?: Partial<UrgentOrderPolicy>
  ) {
    this.pricePolicy = this.mergePolicy(DEFAULT_PRICE_POLICY, pricePolicy);
    this.shippingPolicy = this.mergePolicy(DEFAULT_SHIPPING_POLICY, shippingPolicy);
    this.urgentOrderPolicy = this.mergePolicy(DEFAULT_URGENT_ORDER_POLICY, urgentOrderPolicy);
  }

  /**
   * 정책 병합 헬퍼 메서드
   */
  private mergePolicy<T extends Record<string, unknown>>(
    base: T,
    override?: Partial<T>
  ): T {
    if (!override) return base;
    return { ...base, ...override };
  }

  // ============================================================================
  // 공개 API
  // ============================================================================

  /**
   * 견적 요청을 검증하고 계산
   *
   * @param request - 견적 요청
   * @returns 견적 응답
   * @throws ValidationError 요청 데이터 유효성 실패 시
   * @throws QuoteCalculationError 계산 중 오류 발생 시
   */
  public calculateQuote(request: QuoteRequest): QuoteResponse {
    // 1. 요청 데이터 검증
    const validatedRequest = this.validateRequest(request);

    // 2. 비용 계산
    const breakdown = this.calculateBreakdown(validatedRequest);

    // 3. 총액 계산
    const totalAmount = this.calculateTotalAmount(breakdown);

    // 4. 할인율 계산
    const appliedDiscountRate = this.calculateDiscountRate(validatedRequest.quantity);

    // 5. 응답 생성
    return this.buildResponse(
      validatedRequest,
      breakdown,
      totalAmount,
      appliedDiscountRate
    );
  }

  /**
   * 배치 견적 계산
   *
   * @param requests - 견적 요청 배열
   * @returns 견적 응답 배열
   */
  public calculateBatchQuotes(requests: QuoteRequest[]): QuoteResponse[] {
    return requests.map(request => this.calculateQuote(request));
  }

  // ============================================================================
  // 검증 메서드
  // ============================================================================

  /**
   * 견적 요청 데이터 검증
   *
   * @param request - 검증할 요청
   * @returns 검증된 요청
   * @throws ValidationError 검증 실패 시
   */
  private validateRequest(request: QuoteRequest): QuoteRequest {
    try {
      return QuoteRequestSchema.parse(request);
    } catch (error) {
      if (error instanceof Error) {
        throw new ValidationError(`견적 요청 데이터가 유효하지 않습니다: ${error.message}`);
      }
      throw new ValidationError('견적 요청 데이터가 유효하지 않습니다');
    }
  }

  // ============================================================================
  // 비용 계산 메서드
  // ============================================================================

  /**
   * 비용 상세 분석 계산
   *
   * @param request - 검증된 견적 요청
   * @returns 비용 분석 상세
   */
  private calculateBreakdown(request: QuoteRequest): CostBreakdown {
    const {
      printMethod,
      paper,
      size,
      quantity
    } = request;

    // 1. 기본 인쇄비 계산
    const basePrintCost = this.calculateBasePrintCost(
      paper.unitPrice,
      quantity,
      printMethod,
      size
    );

    // 2. 판비 계산
    const plateCost = this.calculatePlateCost(printMethod);

    // 3. 추가 옵션비 계산
    const additionalOptionsCost = this.calculateAdditionalOptionsCost(
      request.additionalOptions,
      quantity
    );

    // 4. 소계 (할인 전)
    const subtotalBeforeDiscount = basePrintCost + plateCost + additionalOptionsCost;

    // 5. 수량 할인 계산
    const quantityDiscount = this.calculateQuantityDiscount(
      subtotalBeforeDiscount,
      quantity
    );

    // 6. 소계 (할인 후)
    const subtotal = subtotalBeforeDiscount - quantityDiscount;

    // 7. 부가세 계산
    const tax = Math.round(subtotal * TAX_RATE);

    // 8. 배송비 계산
    const shippingCost = this.calculateShippingCost(
      request.shippingRegion,
      subtotal + tax
    );

    // 9. 긴급 주문 추가비 계산
    const urgentCost = request.isUrgent
      ? this.calculateUrgentCost(subtotal + tax)
      : 0;

    return {
      basePrintCost,
      plateCost,
      subtotalBeforeDiscount,
      quantityDiscount,
      additionalOptionsCost,
      subtotal,
      tax,
      shippingCost,
      urgentCost
    };
  }

  /**
   * 기본 인쇄비 계산
   *
   * 공식: 용지 단가 × 수량 × 인쇄 방식 계수 × 크기 계수
   *
   * @param paperUnitPrice - 용지 단가
   * @param quantity - 수량
   * @param printMethod - 인쇄 방식
   * @param size - 인쇄 크기
   * @returns 기본 인쇄비
   */
  private calculateBasePrintCost(
    paperUnitPrice: number,
    quantity: number,
    printMethod: PrintMethod,
    size: string
  ): number {
    const printMethodCoefficient = this.pricePolicy.printMethodCoefficients[printMethod];
    const sizeCoefficient = this.pricePolicy.sizeCoefficients[size as keyof typeof this.pricePolicy.sizeCoefficients] ?? 1.0;

    const cost = paperUnitPrice * quantity * printMethodCoefficient * sizeCoefficient;

    return Math.round(cost);
  }

  /**
   * 판비 계산
   *
   * 옵셋: 30,000원/판, 디지털: 무료
   *
   * @param printMethod - 인쇄 방식
   * @returns 판비
   */
  private calculatePlateCost(printMethod: PrintMethod): number {
    if (printMethod === PrintMethod.OFFSET) {
      return this.pricePolicy.offsetPlateCost;
    }
    return 0;
  }

  /**
   * 추가 옵션비 계산
   *
   * @param options - 추가 옵션 배열
   * @param quantity - 수량
   * @returns 총 추가 옵션비
   */
  private calculateAdditionalOptionsCost(
    options: AdditionalOption[],
    quantity: number
  ): number {
    return options.reduce((total, option) => {
      // 커스텀 단가가 있으면 사용, 없으면 기본 정책 단가 사용
      const unitPrice = option.unitPrice ??
        this.pricePolicy.additionalOptionPrices[option.type] ?? 0;

      return total + (unitPrice * quantity);
    }, 0);
  }

  /**
   * 수량 할인 계산
   *
   * @param subtotal - 할인 전 소계
   * @param quantity - 수량
   * @returns 할인액
   */
  private calculateQuantityDiscount(subtotal: number, quantity: number): number {
    const discountRate = this.calculateDiscountRate(quantity);
    return Math.round(subtotal * discountRate);
  }

  /**
   * 수량에 따른 할인율 계산
   *
   * @param quantity - 수량
   * @returns 할인율 (0-1)
   */
  private calculateDiscountRate(quantity: number): number {
    const discountTier = this.pricePolicy.quantityDiscounts.find(
      tier => quantity >= tier.minQuantity && quantity <= tier.maxQuantity
    );

    return discountTier?.discountRate ?? 0;
  }

  /**
   * 배송비 계산
   *
   * 50,000원 이상 무료 배송
   *
   * @param region - 배송 지역
   * @param orderAmount - 주문 금액
   * @returns 배송비
   */
  private calculateShippingCost(region: string, orderAmount: number): number {
    // 무료 배송 기준 확인
    if (orderAmount >= this.shippingPolicy.freeShippingThreshold) {
      return 0;
    }

    const baseRate = this.shippingPolicy.baseRates[region as keyof typeof this.shippingPolicy.baseRates] ?? 5000;

    // 제주도 추가 배송비
    if (region === 'jeju') {
      return baseRate + this.shippingPolicy.jejuSurcharge;
    }

    return baseRate;
  }

  /**
   * 긴급 주문 추가비 계산
   *
   * @param amount - 기본 금액
   * @returns 긴급 주문 추가비
   */
  private calculateUrgentCost(amount: number): number {
    const surcharge = Math.round(amount * this.urgentOrderPolicy.surchargeRate);
    return Math.max(surcharge, this.urgentOrderPolicy.minSurcharge);
  }

  /**
   * 총액 계산
   *
   * @param breakdown - 비용 분석 상세
   * @returns 총액
   */
  private calculateTotalAmount(breakdown: CostBreakdown): number {
    return (
      breakdown.subtotal +
      breakdown.tax +
      breakdown.shippingCost +
      breakdown.urgentCost
    );
  }

  // ============================================================================
  // 응답 빌더 메서드
  // ============================================================================

  /**
   * 견적 응답 빌드
   *
   * @param request - 검증된 요청
   * @param breakdown - 비용 분석 상세
   * @param totalAmount - 총액
   * @param appliedDiscountRate - 적용된 할인율
   * @returns 견적 응답
   */
  private buildResponse(
    request: QuoteRequest,
    breakdown: CostBreakdown,
    totalAmount: number,
    appliedDiscountRate: number
  ): QuoteResponse {
    const now = new Date();
    const validUntil = new Date(now);
    validUntil.setDate(validUntil.getDate() + QUOTE_VALIDITY_DAYS);

    const message = this.generateMessage(request, breakdown);

    const response = {
      requestId: uuidv4(),
      totalAmount,
      breakdown,
      appliedDiscountRate,
      validUntil: validUntil.toISOString(),
      createdAt: now.toISOString(),
      message
    };

    // 응답 스키마 검증
    return QuoteResponseSchema.parse(response);
  }

  /**
   * 메시지 생성
   *
   * @param request - 요청
   * @param breakdown - 비용 분석
   * @returns 메시지
   */
  private generateMessage(request: QuoteRequest, breakdown: CostBreakdown): string {
    const messages: string[] = [];

    if (request.isUrgent) {
      messages.push('긴급 주문으로 추가 비용이 발생합니다.');
    }

    if (breakdown.quantityDiscount > 0) {
      const discountPercent = Math.round(this.calculateDiscountRate(request.quantity) * 100);
      messages.push(`수량 할인 ${discountPercent}%가 적용되었습니다.`);
    }

    if (breakdown.shippingCost === 0) {
      messages.push('무료 배송입니다.');
    }

    return messages.join(' ');
  }
}

// ============================================================================
// 팩토리 함수
// ============================================================================

/**
 * 기본 설정으로 PricingEngine 인스턴스 생성
 *
 * @returns PricingEngine 인스턴스
 */
export function createPricingEngine(): PricingEngine {
  return new PricingEngine();
}

/**
 * 커스텀 정책으로 PricingEngine 인스턴스 생성
 *
 * @param pricePolicy - 커스텀 가격 정책
 * @param shippingPolicy - 커스텀 배송비 정책
 * @param urgentOrderPolicy - 커스텀 긴급 주문 정책
 * @returns PricingEngine 인스턴스
 */
export function createCustomPricingEngine(
  pricePolicy?: Partial<PricePolicy>,
  shippingPolicy?: Partial<ShippingPolicy>,
  urgentOrderPolicy?: Partial<UrgentOrderPolicy>
): PricingEngine {
  return new PricingEngine(pricePolicy, shippingPolicy, urgentOrderPolicy);
}

// ============================================================================
// 유틸리티 함수
// ============================================================================

/**
 * 견적 유효기간 확인
 *
 * @param quote - 견적 응답
 * @returns 유효 여부
 */
export function isQuoteValid(quote: QuoteResponse): boolean {
  return new Date(quote.validUntil) > new Date();
}

/**
 * 만료된 견적 필터링
 *
 * @param quotes - 견적 응답 배열
 * @returns 유효한 견적만 필터링된 배열
 */
export function filterValidQuotes(quotes: QuoteResponse[]): QuoteResponse[] {
  return quotes.filter(isQuoteValid);
}

/**
 * 견적 비교 (총액 기준 오름차순)
 *
 * @param quotes - 견적 응답 배열
 * @returns 정렬된 배열
 */
export function sortQuotesByTotalAmount(quotes: QuoteResponse[]): QuoteResponse[] {
  return [...quotes].sort((a, b) => a.totalAmount - b.totalAmount);
}

/**
 * 여러 견적 중 최저가 검색
 *
 * @param quotes - 견적 응답 배열
 * @returns 최저가 견적 (배열이 비어있으면 undefined)
 */
export function findCheapestQuote(quotes: QuoteResponse[]): QuoteResponse | undefined {
  return sortQuotesByTotalAmount(quotes)[0];
}
