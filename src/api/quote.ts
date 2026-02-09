/**
 * 인쇄 견적 API 엔드포인트
 *
 * SPEC-PRINT-008 REQ-007 ~ REQ-011 구현
 *
 * POST /api/quote - 단일 견적 계산
 * POST /api/quote/batch - 배치 견적 계산
 * GET /api/quote/:requestId - 견적 조회
 */

import type { Request, Response, NextFunction, RequestHandler } from 'express';
import {
  createPricingEngine,
  type PricingEngine,
  isQuoteValid,
  ValidationError,
  QuoteCalculationError
} from '../lib/pricing-engine.js';
import type {
  QuoteRequest,
  QuoteResponse,
  PaperOption,
  PricePolicy,
  ShippingPolicy,
  UrgentOrderPolicy
} from '../types/quote.js';

// ============================================================================
// 타입 정의
// ============================================================================

/**
 * API 응답 형식
 */
interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  timestamp: string;
}

/**
 * 배치 요청 형식
 */
interface BatchQuoteRequest {
  requests: QuoteRequest[];
}

/**
 * 배치 응답 형식
 */
interface BatchQuoteResponse {
  quotes: QuoteResponse[];
  summary: {
    totalCount: number;
    successCount: number;
    failureCount: number;
    minTotalAmount: number;
    maxTotalAmount: number;
    averageTotalAmount: number;
  };
}

/**
 * 커스텀 에러 타입
 */
interface ApiError extends Error {
  statusCode?: number;
  code?: string;
  details?: unknown;
}

// ============================================================================
// 견적 저장소 (인메모리 캐시)
// ============================================================================

/**
 * 견적 응답 저장소
 */
class QuoteStore {
  private readonly quotes = new Map<string, QuoteResponse>();

  /**
   * 견적 저장
   */
  save(quote: QuoteResponse): void {
    this.quotes.set(quote.requestId, quote);
  }

  /**
   * 견적 조회
   */
  get(requestId: string): QuoteResponse | undefined {
    return this.quotes.get(requestId);
  }

  /**
   * 견적 삭제
   */
  delete(requestId: string): boolean {
    return this.quotes.delete(requestId);
  }

  /**
   * 만료된 견적 정리
   */
  cleanup(): number {
    let removed = 0;
    const now = new Date();

    for (const [requestId, quote] of this.quotes.entries()) {
      if (new Date(quote.validUntil) < now) {
        this.quotes.delete(requestId);
        removed++;
      }
    }

    return removed;
  }

  /**
   * 전체 견적 수
   */
  get size(): number {
    return this.quotes.size;
  }
}

// ============================================================================
// API 컨트롤러
// ============================================================================

/**
 * 견적 API 컨트롤러
 */
export class QuoteController {
  private readonly pricingEngine: PricingEngine;
  private readonly quoteStore: QuoteStore;

  constructor(pricingEngine?: PricingEngine) {
    this.pricingEngine = pricingEngine ?? createPricingEngine();
    this.quoteStore = new QuoteStore();

    // 주기적으로 만료된 견적 정리 (1시간마다)
    setInterval(() => {
      const removed = this.quoteStore.cleanup();
      if (removed > 0) {
        console.log(`[QuoteController] Cleaned up ${removed} expired quotes`);
      }
    }, 60 * 60 * 1000);
  }

  /**
   * 단일 견적 계산
   * POST /api/quote
   */
  public calculateQuote: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const request = req.body as QuoteRequest;

      // 견적 계산
      const quote = this.pricingEngine.calculateQuote(request);

      // 견적 저장
      this.quoteStore.save(quote);

      // 응답 반환
      const response: ApiResponse<QuoteResponse> = {
        success: true,
        data: quote,
        timestamp: new Date().toISOString()
      };

      res.status(200).json(response);
    } catch (error) {
      next(this.handleError(error));
    }
  };

  /**
   * 배치 견적 계산
   * POST /api/quote/batch
   */
  public calculateBatchQuotes: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { requests } = req.body as BatchQuoteRequest;

      if (!Array.isArray(requests) || requests.length === 0) {
        throw this.createError('INVALID_REQUEST', '요청 배열이 비어있습니다', 400);
      }

      if (requests.length > 100) {
        throw this.createError('TOO_MANY_REQUESTS', '최대 100개까지 요청 가능합니다', 400);
      }

      // 배치 계산
      const quotes = this.pricingEngine.calculateBatchQuotes(requests);

      // 견적 저장
      for (const quote of quotes) {
        this.quoteStore.save(quote);
      }

      // 요약 통계 계산
      const summary = this.calculateBatchSummary(quotes);

      const response: ApiResponse<BatchQuoteResponse> = {
        success: true,
        data: {
          quotes,
          summary
        },
        timestamp: new Date().toISOString()
      };

      res.status(200).json(response);
    } catch (error) {
      next(this.handleError(error));
    }
  };

  /**
   * 견적 조회
   * GET /api/quote/:requestId
   */
  public getQuote: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { requestId } = req.params as { requestId: string };

      const quote = this.quoteStore.get(requestId);

      if (!quote) {
        throw this.createError('QUOTE_NOT_FOUND', '견적을 찾을 수 없습니다', 404);
      }

      if (!isQuoteValid(quote)) {
        throw this.createError('QUOTE_EXPIRED', '견적 유효기간이 만료되었습니다', 410);
      }

      const response: ApiResponse<QuoteResponse> = {
        success: true,
        data: quote,
        timestamp: new Date().toISOString()
      };

      res.status(200).json(response);
    } catch (error) {
      next(this.handleError(error));
    }
  };

  /**
   * 건강 체크
   * GET /api/quote/health
   */
  public healthCheck: RequestHandler = async (
    _req: Request,
    res: Response
  ): Promise<void> => {
    res.status(200).json({
      success: true,
      data: {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        storeSize: this.quoteStore.size
      },
      timestamp: new Date().toISOString()
    });
  };

  // ============================================================================
  // 헬퍼 메서드
  // ============================================================================

  /**
   * 배치 요약 통계 계산
   */
  private calculateBatchSummary(quotes: QuoteResponse[]): BatchQuoteResponse['summary'] {
    const totalAmounts = quotes.map(q => q.totalAmount);

    return {
      totalCount: quotes.length,
      successCount: quotes.length,
      failureCount: 0,
      minTotalAmount: Math.min(...totalAmounts),
      maxTotalAmount: Math.max(...totalAmounts),
      averageTotalAmount: Math.round(
        totalAmounts.reduce((sum, amount) => sum + amount, 0) / quotes.length
      )
    };
  }

  /**
   * 에러 처리
   */
  private handleError(error: unknown): ApiError {
    if (error instanceof ValidationError) {
      return this.createError('VALIDATION_ERROR', error.message, 400, error);
    }

    if (error instanceof QuoteCalculationError) {
      return this.createError('CALCULATION_ERROR', error.message, 500, error);
    }

    if (this.isApiError(error)) {
      return error;
    }

    if (error instanceof Error) {
      return this.createError('INTERNAL_ERROR', error.message, 500, error);
    }

    return this.createError('UNKNOWN_ERROR', '알 수 없는 오류가 발생했습니다', 500);
  }

  /**
   * API 에러 생성
   */
  private createError(
    code: string,
    message: string,
    statusCode: number,
    details?: unknown
  ): ApiError {
    const error = new Error(message) as ApiError;
    error.code = code;
    error.statusCode = statusCode;
    error.details = details;
    return error;
  }

  /**
   * API 에러 타입 가드
   */
  private isApiError(error: unknown): error is ApiError {
    return (
      typeof error === 'object' &&
      error !== null &&
      'statusCode' in error &&
      'code' in error
    );
  }
}

// ============================================================================
// 미들웨어
// ============================================================================

/**
 * 에러 처리 미들웨어
 */
export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const apiError = err as ApiError;
  const statusCode = apiError.statusCode ?? 500;
  const code = apiError.code ?? 'INTERNAL_ERROR';

  const response: ApiResponse = {
    success: false,
    error: {
      code,
      message: apiError.message,
      details: apiError.details
    },
    timestamp: new Date().toISOString()
  };

  res.status(statusCode).json(response);
}

/**
 * 요청 로깅 미들웨어
 */
export function requestLogger(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
}

/**
 * JSON 본문 파싱 미들웨어 (Express 내장 대신)
 */
export function jsonBodyParser(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (req.method === 'GET' || req.method === 'HEAD') {
    next();
    return;
  }

  const contentType = req.headers['content-type'];

  if (contentType && contentType.includes('application/json')) {
    let data = '';

    req.on('data', (chunk) => {
      data += chunk.toString();
    });

    req.on('end', () => {
      try {
        if (data) {
          req.body = JSON.parse(data);
        }
        next();
      } catch (error) {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_JSON',
            message: '유효하지 않은 JSON 형식입니다'
          },
          timestamp: new Date().toISOString()
        });
      }
    });
  } else {
    next();
  }
}

// ============================================================================
// 라우터 설정
// ============================================================================

/**
 * 견적 API 라우터 설정
 *
 * @param app - Express 앱 또는 라우터
 * @param controller - 견적 컨트롤러 (미입력 시 기본 인스턴스 사용)
 */
export function setupQuoteRoutes(
  app: any,
  controller?: QuoteController
): void {
  const quoteController = controller ?? new QuoteController();

  // 미들웨어
  app.use(requestLogger);
  app.use(jsonBodyParser);

  // 라우트
  app.post('/api/quote', quoteController.calculateQuote);
  app.post('/api/quote/batch', quoteController.calculateBatchQuotes);
  app.get('/api/quote/:requestId', quoteController.getQuote);
  app.get('/api/quote/health', quoteController.healthCheck);

  // 에러 핸들러
  app.use(errorHandler);
}

// ============================================================================
// Express 앱 생성 헬퍼
// ============================================================================

/**
 * 테스트용 간단한 Express 앱 생성
 *
 * 참고: 실제 프로덕션에서는 express 패키지가 필요합니다.
 * 이 함수는 라우팅 구조를 보여주는 예시입니다.
 */
export function createQuoteApp(): any {
  // Express 라우터 시뮬레이션
  const routes = new Map<string, any>();
  const controller = new QuoteController();

  const app = {
    get(path: string, handler: RequestHandler) {
      routes.set(`GET:${path}`, handler);
    },
    post(path: string, handler: RequestHandler) {
      routes.set(`POST:${path}`, handler);
    },
    use(middleware: any) {
      // 미들웨어 등록 (시뮬레이션)
    },
    routes,
    controller
  };

  setupQuoteRoutes(app, controller);

  return app;
}
