# Figma Builder 기술 명세서

**버전:** 1.2.0
**작성일:** 2026-02-02
**프로젝트:** figma.builder
**문서 유형:** 기술 명세서
**최신 릴리스:** SPEC-FIGMA-005 레이아웃 분석 파이프라인 v1.2.0

---

## 1. 시스템 아키텍처

### 1.1 아키텍처 개요

Figma Builder는 4계층 아키텍처로 구성됩니다:

```
┌─────────────────────────────────────────────────────────────────┐
│                     Presentation Layer                         │
│  CLI Tools (figma-analyze, batch-cli, parse)                   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Application Layer                          │
│  Parser | Analyzer | Mapper | Batch Processor                  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                       Domain Layer                              │
│  Product Data | Figma Structure | Layout Spec | Widget Mapping  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Infrastructure Layer                         │
│  Figma API | Pencil MCP | File System | WebSocket              │
└─────────────────────────────────────────────────────────────────┘
```

### 1.2 데이터 흐름

```
HTML Files
    │
    ▼
[Parser Layer]
    │ → ProductData[] (JSON)
    ▼
[Analyzer Layer]
    │ → FigmaStructure (JSON)
    │ → LayoutSpec (JSON)
    ▼
[Mapper Layer]
    │ → FigmaPageData[] (JSON)
    ▼
[Batch Layer]
    │ → BatchMapResult (JSON)
    ▼
Output Files
```

---

## 2. 데이터 모델

### 2.1 ProductData (HTML 파싱 결과)

```typescript
interface ProductData {
  // 상품 기본 정보
  id: string;                  // 상품 ID (파일명에서 추출)
  title: string;               // 상품명
  price: string;               // 가격 표현 (예: "35,000원")
  category: string[];          // 카테고리 경로
  url: string;                 // 원본 HTML 파일 경로

  // 이미지 정보
  images: ProductImage[];

  // 상품 옵션
  options: ProductOption[];

  // 탭 콘텐츠
  tabs: ProductTab[];

  // 메타데이터
  parsedAt: string;            // ISO 8601 타임스탬프
  sourceFile: string;          // 원본 HTML 파일명
}

interface ProductImage {
  url: string;                 // 이미지 URL
  alt: string;                 // Alt 텍스트
  width?: number;              // 이미지 너비
  height?: number;             // 이미지 높이
  isMain: boolean;             // 메인 이미지 여부
}

interface ProductOption {
  id: string;                  // 옵션 ID
  type: 'radio' | 'select' | 'textfield' | 'upload' | 'dynamic' | 'unknown';
  label: string;               // 옵션 라벨
  choices?: OptionChoice[];    // 선택지 (radio, select)
  placeholder?: string;        // 플레이스홀더 (textfield)
  accept?: string;             // 파일 유형 (upload)
  formula?: string;            // 계산식 (dynamic)
}

interface OptionChoice {
  label: string;               // 선택지 라벨
  value: string;               // 선택지 값
  price?: string;              // 추가 가격
}

interface ProductTab {
  id: string;                  // 탭 ID (예: "tab-description")
  title: string;               // 탭 제목
  contentText: string;         // 텍스트 콘텐츠 (HTML 태그 제거)
  contentHtml: string;         // 원본 HTML
}
```

### 2.2 FigmaStructure (Figma 분석 결과)

```typescript
interface FigmaStructure {
  // 파일 정보
  fileKey: string;             // Figma 파일 키
  fileName: string;            // 파일 이름
  lastModified: string;        // 마지막 수정일

  // 페이지 구조
  pages: FigmaPage[];

  // 템플릿 정보
  templatePage?: FigmaPage;    // 템플릿 페이지

  // 스타일 가이드
  styleGuide: StyleGuide;
}

interface FigmaPage {
  id: string;                  // 페이지 ID
  name: string;                // 페이지 이름
  children: FigmaNode[];       // 자식 노드

  // 템플릿 페이지인 경우
  editableNodes?: EditableNodeMap;
}

interface EditableNodeMap {
  nodesByRole: Record<string, FigmaNode>;  // 역할별 노드 매핑
  nodesById: Record<string, FigmaNode>;    // ID별 노드 매핑
}

interface StyleGuide {
  colors: ColorToken[];
  typography: TypographyToken[];
  spacing: SpacingToken[];
  effects: EffectToken[];
}

interface ColorToken {
  name: string;                // 색상 이름
  value: string;               // HEX 값
  r: number;                   // Figma Red (0-1)
  g: number;                   // Figma Green (0-1)
  b: number;                   // Figma Blue (0-1)
  a: number;                   // Alpha (0-1)
}

interface TypographyToken {
  name: string;                // 폰트 이름
  family: string;              // 폰트 패밀리
  size: number;                // 폰트 크기
  weight: number;              // 폰트 두께 (100-900)
  lineHeight: number;          // 행 간격
}

interface SpacingToken {
  name: string;                // 간격 이름
  value: number;               // px 값
}

interface EffectToken {
  name: string;                // 효과 이름
  type: 'dropShadow' | 'innerShadow' | 'blur';
  value: EffectValue;
}
```

### 2.3 LayoutSpec (레이아웃 명세)

```typescript
interface LayoutSpec {
  // 그리드 시스템
  gridSystem: GridSystem;

  // 브레이크포인트
  breakpoints: Breakpoints;

  // 좌표 정보
  coordinates: CoordinateMap;

  // 위젯 배치
  widgets: WidgetLayout[];
}

interface GridSystem {
  columns: number;             // 열 수 (12)
  gutter: number;              // 열 간격 (px)
  maxWidth: number;            // 최대 너비 (px)
  columnWidth: number;         // 개별 열 너비 (px)
}

interface Breakpoints {
  desktop: number;             // >= 1024px
  tablet: number;              // 768px - 1023px
  mobile: number;              // < 768px
}

interface CoordinateMap {
  desktop: DeviceCoordinates;
  tablet: DeviceCoordinates;
  mobile: DeviceCoordinates;
}

interface DeviceCoordinates {
  container: {
    width: number;
    padding: { left: number; right: number };
  };
  columns: {
    left: { x: number; width: number };
    right: { x: number; width: number };
  };
  gap: number;
}
```

### 2.4 FigmaPageData (Figma 변환 결과)

```typescript
interface FigmaPageData {
  productId: string;           // 상품 ID
  pageName: string;            // 페이지 이름
  sourceFile: string;          // 원본 HTML 파일
  rootFrame: FigmaFrameSpec;   // 루트 프레임
  fonts: FontSpec[];           // 사용 폰트 목록
  mappedAt: string;            // 매핑 시간
}

interface FigmaFrameSpec {
  type: 'FRAME';
  name: string;
  layoutMode: 'NONE' | 'HORIZONTAL' | 'VERTICAL';
  width: number;
  height: number;
  primaryAxisSizingMode: 'FIXED' | 'AUTO';
  counterAxisSizingMode: 'FIXED' | 'AUTO';
  primaryAxisAlignItems: 'MIN' | 'CENTER' | 'MAX' | 'SPACE_BETWEEN';
  counterAxisAlignItems: 'MIN' | 'CENTER' | 'MAX' | 'BASELINE';
  padding: { top: number; right: number; bottom: number; left: number };
  itemSpacing: number;
  fills: FigmaFillSpec[];
  strokes: FigmaStrokeSpec[];
  strokeWeight: number;
  cornerRadius: number;
  clipsContent: boolean;
  visible: boolean;
  children: FigmaNodeSpec[];
}

interface FigmaTextSpec {
  type: 'TEXT';
  name: string;
  characters: string;
  fontSize: number;
  fontFamily: string;
  fontStyle: string;
  fontWeight: number;
  fills: FigmaFillSpec[];
  textAlignHorizontal: 'LEFT' | 'CENTER' | 'RIGHT' | 'JUSTIFIED';
  textAlignVertical: 'TOP' | 'CENTER' | 'BOTTOM';
  lineHeight: number | null;
  letterSpacing: number;
  textDecoration: 'NONE' | 'UNDERLINE' | 'STRIKETHROUGH';
  width: number | null;
  height: number | null;
  visible: boolean;
}

interface FigmaRectangleSpec {
  type: 'RECTANGLE';
  name: string;
  width: number;
  height: number;
  cornerRadius: number;
  fills: FigmaFillSpec[];
  strokes: FigmaStrokeSpec[];
  strokeWeight: number;
  imageData: string | null;    // Base64 인코딩 이미지
  scaleMode: 'FILL' | 'FIT' | 'CROP' | 'TILE';
  visible: boolean;
}

interface FigmaLineSpec {
  type: 'LINE';
  name: string;
  width: number;
  strokeWeight: number;
  strokes: FigmaFillSpec[];
  visible: boolean;
}

type FigmaNodeSpec =
  | FigmaFrameSpec
  | FigmaTextSpec
  | FigmaRectangleSpec
  | FigmaLineSpec;
```

### 2.5 WidgetMapping (위젯 매핑)

```typescript
interface WidgetIdentifier {
  type: string;                // 위젯 타입
  name: string;                // 표시 이름
  selector: string;            // CSS 선택자
  parentSelector?: string;     // 부모 선택자
  figmaNodeType: FigmaNodeType; // Figma 노드 타입
}

type FigmaNodeType =
  | 'FRAME'
  | 'TEXT'
  | 'RECTANGLE'
  | 'GROUP'
  | 'FORM_RADIO'
  | 'FORM_SELECT'
  | 'FORM_INPUT'
  | 'FORM_UPLOAD';

// 위젯 매핑 상수 (일부)
const ELEMENTOR_WIDGET_MAPPING: Record<string, WidgetIdentifier> = {
  // 이미지 갤러리
  IMAGE_GALLERY: {
    type: 'image-gallery',
    name: 'Image Gallery',
    selector: '.wd-product-gallery',
    figmaNodeType: 'FRAME'
  },

  // 상품 정보
  PRODUCT_TITLE: {
    type: 'product-title',
    name: 'Product Title',
    selector: 'h1.product_title',
    figmaNodeType: 'TEXT'
  },

  // 옵션 폼
  SIZE_OPTION: {
    type: 'size-option',
    name: 'Size Option',
    selector: 'input[name="tmcp_radio_0"]',
    figmaNodeType: 'FORM_RADIO'
  },

  // ... 더 많은 위젯
};
```

---

## 3. API 명세

### 3.1 Parser API

**HTMLParser**

```typescript
class HTMLParser {
  /**
   * HTML 파일 파싱
   * @param filePath HTML 파일 경로
   * @returns ProductData
   */
  parse(filePath: string): Promise<ProductData>;

  /**
   * 배치 파싱
   * @param directory HTML 파일 디렉토리
   * @returns ProductData[]
   */
  parseBatch(directory: string): Promise<ProductData[]>;
}
```

**TabParser**

```typescript
class TabParser {
  /**
   * 탭 콘텐츠 추출
   * @param $ Cheerio 인스턴스
   * @returns ProductTab[]
   */
  extractTabs($: CheerioAPI): ProductTab[];

  /**
   * HTML을 텍스트로 변환
   * @param html HTML 문자열
   * @returns 텍스트
   */
  stripHtml(html: string): string;
}
```

**OptionParser**

```typescript
class OptionParser {
  /**
   * 옵션 추출
   * @param $ Cheerio 인스턴스
   * @returns ProductOption[]
   */
  extractOptions($: CheerioAPI): ProductOption[];

  /**
   * 라디오 옵션 파싱
   * @param element 옵션 요소
   * @returns ProductOption
   */
  parseRadioOption(element: cheerio.Element): ProductOption;

  /**
   * 셀렉트 옵션 파싱
   * @param element 옵션 요소
   * @returns ProductOption
   */
  parseSelectOption(element: cheerio.Element): ProductOption;
}
```

### 3.2 Analyzer API

**FigmaClient**

```typescript
class FigmaClient {
  /**
   * 파일 정보 조회
   * @param fileKey Figma 파일 키
   * @returns Figma 파일 정보
   */
  getFile(fileKey: string): Promise<FigmaFile>;

  /**
   * 노드 조회
   * @param fileKey Figma 파일 키
   * @param nodeId 노드 ID
   * @returns Figma 노드
   */
  getNode(fileKey: string, nodeId: string): Promise<FigmaNode>;
}
```

**LayoutAnalyzer**

```typescript
class LayoutAnalyzer {
  /**
   * 레이아웃 분석
   * @param html HTML 문자열
   * @returns LayoutSpec
   */
  analyze(html: string): LayoutSpec;

  /**
   * 그리드 시스템 분석
   * @param $ Cheerio 인스턴스
   * @returns GridSystem
   */
  analyzeGridSystem($: CheerioAPI): GridSystem;

  /**
   * 위젯 배치 분석
   * @param $ Cheerio 인스턴스
   * @returns WidgetLayout[]
   */
  analyzeWidgets($: CheerioAPI): WidgetLayout[];
}
```

**CoordinateCalculator**

```typescript
class CoordinateCalculator {
  /**
   * 반응형 좌표 계산
   * @param layout 레이아웃 명세
   * @param device 디바이스 타입
   * @returns 좌표 정보
   */
  calculateResponsive(
    layout: LayoutSpec,
    device: 'desktop' | 'tablet' | 'mobile'
  ): DeviceCoordinates;

  /**
   * 그리드 열 너비 계산
   * @param columns 열 수
   * @param containerWidth 컨테이너 너비
   * @param gutter 간격
   * @returns 열 너비
   */
  calculateGridColumnWidth(
    columns: number,
    containerWidth: number,
    gutter: number
  ): number;
}
```

### 3.3 Mapper API

**DataMapper**

```typescript
class DataMapper {
  /**
   * 상품 데이터 매핑
   * @param product 상품 데이터
   * @param structure Figma 구조
   * @param options 매핑 옵션
   * @returns FigmaPageData
   */
  mapProduct(
    product: ProductData,
    structure: FigmaStructure,
    options?: MappingOptions
  ): FigmaPageData;

  /**
   * 배치 매핑
   * @param products 상품 데이터 배열
   * @param structure Figma 구조
   * @param options 매핑 옵션
   * @returns FigmaPageData[]
   */
  mapBatch(
    products: ProductData[],
    structure: FigmaStructure,
    options?: MappingOptions
  ): FigmaPageData[];
}
```

**FigmaWidgetMapper**

```typescript
class FigmaWidgetMapper {
  /**
   * 위젯 매핑
   * @param widget 위젯 식별자
   * @param $ Cheerio 인스턴스
   * @param 스타일 명세
   * @returns FigmaNodeSpec
   */
  mapWidget(
    widget: WidgetIdentifier,
    $: CheerioAPI,
    styleSpec: StyleSpec
  ): FigmaNodeSpec;

  /**
   * 레이아웃 매핑
   * @param css CSS 속성
   * @returns Figma 레이아웃 속성
   */
  mapLayout(css: CssStyleDeclaration): {
    layoutMode: LayoutMode;
    primaryAxisAlignItems: PrimaryAxisAlignItems;
    counterAxisAlignItems: CounterAxisAlignItems;
    padding: PaddingSpec;
    itemSpacing: number;
  };

  /**
   * 스타일 매핑
   * @param css CSS 속성
   * @returns Figma 스타일
   */
  mapStyle(css: CssStyleDeclaration): {
    fills: FigmaFillSpec[];
    strokes: FigmaStrokeSpec[];
    fontSize: number;
    fontFamily: string;
    fontWeight: number;
  };
}
```

**ImageFetcher**

```typescript
class ImageFetcher {
  /**
   * 이미지 다운로드
   * @param url 이미지 URL
   * @returns Uint8Array
   */
  fetchImage(url: string): Promise<Uint8Array>;

  /**
   * 이미지 리사이즈
   * @param bytes 이미지 데이터
   * @param maxSize 최대 크기
   * @returns Uint8Array
   */
  resizeImage(bytes: Uint8Array, maxSize: number): Promise<Uint8Array>;

  /**
   * Base64 인코딩
   * @param bytes 이미지 데이터
   * @returns Base64 문자열
   */
  toBase64(bytes: Uint8Array): string;
}
```

### 3.4 Batch API

**BatchProcessor**

```typescript
class BatchProcessor {
  /**
   * 배치 처리 실행
   * @param config 배치 설정
   * @returns BatchResult
   */
  async process(config: BatchConfig): Promise<BatchResult>;

  /**
   * 진행률 모니터링
   * @returns ProgressEvent
   */
  onProgress(): Observable<ProgressEvent>;

  /**
   * 완료 이벤트
   * @returns CompleteEvent
   */
  onComplete(): Observable<CompleteEvent>;
}

interface BatchConfig {
  inputDir: string;             // 입력 디렉토리
  outputDir: string;            // 출력 디렉토리
  concurrency: number;          // 동시성 (기본값: 3)
  retryAttempts: number;        // 재시도 횟수 (기본값: 3)
  timeout: number;              // 타임아웃 (ms, 기본값: 30000)
}

interface BatchResult {
  totalProducts: number;
  successCount: number;
  failCount: number;
  results: ProcessResult[];
  totalImageDownloads: number;
  failedImageDownloads: number;
  elapsedMs: number;
  startedAt: string;
  completedAt: string;
}
```

### 3.5 CLI API

**figma-analyze**

```bash
npx tsx src/cli/figma-analyze.ts <figma-url> [options]

Options:
  --report              분석 리포트 출력
  --output <path>       결과 저장 경로
  --debug               디버그 모드
  --no-pencil           Pencil MCP 사용 안 함
  --no-api              Figma API 사용 안 함
```

**batch-cli**

```bash
npx tsx src/cli/batch-cli.ts run <input-dir> <output-dir> [options]

Options:
  --concurrency <num>   동시성 (기본값: 3)
  --retry <num>         재시도 횟수 (기본값: 3)
  --timeout <ms>        타임아웃 (기본값: 30000)
  --progress            진행률 표시
```

---

## 4. 배치 처리 파이프라인

### 4.1 파이프라인 아키텍처

```
┌─────────────────────────────────────────────────────────────────┐
│                      Batch CLI                                 │
│  사용자 입력 수신 및 옵션 설정                                   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   File Scanner                                 │
│  입력 디렉토리 스캔 및 HTML 파일 목록 생성                       │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                  Message Queue                                 │
│  처리 대기열 관리 (p-queue)                                      │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│              Processing Workers (x3)                           │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │
│  │  Worker 1   │  │  Worker 2   │  │  Worker 3   │             │
│  │  Parser →   │  │  Parser →   │  │  Parser →   │             │
│  │  Analyzer → │  │  Analyzer → │  │  Analyzer → │             │
│  │  Mapper →   │  │  Mapper →   │  │  Mapper →   │             │
│  │  Output     │  │  Output     │  │  Output     │             │
│  └─────────────┘  └─────────────┘  └─────────────┘             │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   Result Aggregator                            │
│  처리 결과 집계 및 리포트 생성                                    │
└─────────────────────────────────────────────────────────────────┘
```

### 4.2 메시지 큐 시스템

```typescript
interface MessageQueue {
  /**
   * 작업 추가
   * @param task 처리할 작업
   */
  add(task: ProcessTask): Promise<void>;

  /**
   * 작업 처리 시작
   */
  start(): void;

  /**
   * 작업 처리 중지
   */
  stop(): void;

  /**
   * 진행률 조회
   */
  getProgress(): QueueProgress;
}

interface ProcessTask {
  id: string;                  // 작업 ID
  inputPath: string;           // 입력 파일 경로
  outputPath: string;          // 출력 파일 경로
  status: 'pending' | 'processing' | 'completed' | 'failed';
  result?: ProcessResult;      // 처리 결과
  error?: Error;               // 에러 정보
  startedAt?: string;          // 시작 시간
  completedAt?: string;        // 완료 시간
}

interface QueueProgress {
  total: number;               // 전체 작업 수
  pending: number;             // 대기 중
  processing: number;          // 처리 중
  completed: number;           // 완료됨
  failed: number;              // 실패함
  percentage: number;          // 진행률 (%)
  elapsedMs: number;           // 경과 시간 (ms)
  estimatedRemainingMs: number; // 예상 남은 시간 (ms)
}
```

### 4.3 에러 처리 및 재시도

```typescript
class ErrorHandler {
  /**
   * 에러 처리
   * @param error 에러 객체
   * @param task 작업 정보
   * @param retryCount 재시도 횟수
   * @returns 재시도 여부
   */
  handleError(
    error: Error,
    task: ProcessTask,
    retryCount: number
  ): boolean;

  /**
   * 재시도 가능 여부 확인
   * @param error 에러 객체
   * @returns 재시도 가능 여부
   */
  isRetryable(error: Error): boolean;

  /**
   * 에러 로깅
   * @param error 에러 객체
   * @param context 컨텍스트 정보
   */
  logError(error: Error, context: Record<string, unknown>): void;
}

// 재시도 가능한 에러 타입
const RETRYABLE_ERRORS = [
  'ECONNRESET',           // 연결 리셋
  'ETIMEDOUT',            // 타임아웃
  'ENOTFOUND',            // DNS 조회 실패
  'EAI_AGAIN',            // DNS 일시적 실패
  'IMAGE_FETCH_ERROR',    // 이미지 다운로드 실패
];
```

### 4.4 진행률 모니터링

```typescript
class ProgressMonitor {
  /**
   * 진행률 업데이트
   * @param progress 진행률 정보
   */
  update(progress: QueueProgress): void;

  /**
   * 진행률 표시
   * @param progress 진행률 정보
   */
  display(progress: QueueProgress): void;

  /**
   * 완료 알림
   * @param result 최종 결과
   */
  notifyComplete(result: BatchResult): void;
}

// 진행률 표시 형식
// [████████░░░░░░░░] 50% (54/107) | 성공: 54, 실패: 0 | 경과: 5분 30초 | 남은: 약 5분
```

---

## 5. 성능 및 최적화

### 5.1 성능 메트릭

| 작업 | 평균 시간 | 최대 시간 | 메모리 사용량 |
|------|----------|----------|--------------|
| HTML 파싱 | 150ms | 300ms | 20MB |
| Figma 분석 | 200ms | 500ms | 30MB |
| 데이터 매핑 | 400ms | 800ms | 50MB |
| 이미지 다운로드 | 500ms | 2000ms | 40MB |
| 단일 상품 처리 | 1250ms | 3600ms | 140MB |
| 배치 처리 (107개) | 15분 30초 | - | 최대 250MB |

### 5.2 최적화 전략

**1. 이미지 캐싱**
```typescript
class ImageCache {
  private cache: Map<string, Uint8Array> = new Map();
  private maxSize: number = 100; // 최대 100개 캐싱

  get(url: string): Uint8Array | undefined {
    return this.cache.get(url);
  }

  set(url: string, data: Uint8Array): void {
    if (this.cache.size >= this.maxSize) {
      // LRU: 가장 오래된 항목 삭제
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
    this.cache.set(url, data);
  }

  clear(): void {
    this.cache.clear();
  }
}
```

**2. 동시성 제어**
```typescript
import PQueue from 'p-queue';

const queue = new PQueue({
  concurrency: 3,              // 최대 3개 병렬 처리
  timeout: 30000,              // 30초 타임아웃
  throwOnTimeout: true,
});

// 작업 추가
await queue.add(async () => {
  const result = await processProduct(filePath);
  return result;
});
```

**3. 메모리 관리**
```typescript
// 대용량 배열 처리: chunk 단위 처리
async function processBatch<T, R>(
  items: T[],
  processor: (item: T) => Promise<R>,
  chunkSize: number = 10
): Promise<R[]> {
  const results: R[] = [];

  for (let i = 0; i < items.length; i += chunkSize) {
    const chunk = items.slice(i, i + chunkSize);
    const chunkResults = await Promise.all(
      chunk.map(processor)
    );
    results.push(...chunkResults);

    // GC 힌트
    if (global.gc) {
      global.gc();
    }
  }

  return results;
}
```

**4. 스트리밍 처리**
```typescript
import { createReadStream } from 'fs';
import { createInterface } from 'readline';

async function processLargeFile(filePath: string): Promise<void> {
  const fileStream = createReadStream(filePath);
  const rl = createInterface({
    input: fileStream,
    crlfDelay: Infinity,
  });

  for await (const line of rl) {
    // 라인 단위 처리
    await processLine(line);
  }
}
```

---

## 6. 보안 및 검증

### 6.1 입력 검증

**Zod 스키마 검증**
```typescript
import { z } from 'zod';

// ProductData 스키마
const ProductDataSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  price: z.string().regex(/^\d{1,3}(,\d{3})*원?$/),
  category: z.array(z.string()).min(1),
  url: z.string().url(),
  images: z.array(z.object({
    url: z.string().url(),
    alt: z.string(),
    isMain: z.boolean(),
  })).min(1),
  options: z.array(z.object({
    id: z.string(),
    type: z.enum(['radio', 'select', 'textfield', 'upload', 'dynamic', 'unknown']),
    label: z.string(),
  })),
  tabs: z.array(z.object({
    id: z.string(),
    title: z.string(),
    contentText: z.string(),
  })),
  parsedAt: z.string().datetime(),
  sourceFile: z.string(),
});

// 검증 실행
function validateProductData(data: unknown): ProductData {
  return ProductDataSchema.parse(data);
}
```

### 6.2 환경 변수 관리

**.env 파일**
```env
# Figma API
FIGMA_ACCESS_TOKEN=figma_xxxxx
FIGMA_API_URL=https://api.figma.com/v1

# Pencil MCP
PENCIL_MCP_URL=http://localhost:3000

# 배치 처리
BATCH_CONCURRENCY=3
BATCH_TIMEOUT=30000
BATCH_RETRY_ATTEMPTS=3

# 로깅
LOG_LEVEL=info
LOG_FILE=logs/batch.log
```

**환경 변수 로드**
```typescript
import dotenv from 'dotenv';

dotenv.config();

// 환경 변수 검증
const envSchema = z.object({
  FIGMA_ACCESS_TOKEN: z.string().startsWith('figma_'),
  FIGMA_API_URL: z.string().url(),
  BATCH_CONCURRENCY: z.string().transform(Number).pipe(z.number().min(1).max(10)),
  BATCH_TIMEOUT: z.string().transform(Number).pipe(z.number().min(1000)),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']),
});

const env = envSchema.parse(process.env);
```

### 6.3 API 토큰 보안

```typescript
// 토큰 검증
function validateFigmaToken(token: string): boolean {
  // Figma 토큰 형식: figma_xxxxxxxxx
  return /^figma_[A-Za-z0-9]+$/.test(token);
}

// 토큰 마스킹 (로그 출력 시)
function maskToken(token: string): string {
  if (token.length <= 10) {
    return '***';
  }
  return `${token.substring(0, 10)}...${token.substring(token.length - 4)}`;
}

// 헤더 생성
function createAuthHeaders(token: string): Headers {
  return new Headers({
    'X-Figma-Token': token,
    'Content-Type': 'application/json',
  });
}
```

---

## 7. 테스트 전략

### 7.1 단위 테스트

**Vitest 설정**
```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'dist/',
        '**/*.test.ts',
        '**/*.spec.ts',
      ],
    },
  },
});
```

**테스트 예시**
```typescript
import { describe, it, expect } from 'vitest';
import { HTMLParser } from '../html-parser';

describe('HTMLParser', () => {
  it('should parse product title', async () => {
    const parser = new HTMLParser();
    const result = await parser.parse('test/fixtures/product.html');
    expect(result.title).toBe('프리미엄엽서');
  });

  it('should extract images', async () => {
    const parser = new HTMLParser();
    const result = await parser.parse('test/fixtures/product.html');
    expect(result.images).toHaveLength(4);
    expect(result.images[0].isMain).toBe(true);
  });

  it('should handle invalid HTML gracefully', async () => {
    const parser = new HTMLParser();
    await expect(
      parser.parse('test/fixtures/invalid.html')
    ).rejects.toThrow('Invalid HTML structure');
  });
});
```

### 7.2 통합 테스트

```typescript
import { describe, it, expect } from 'vitest';
import { BatchProcessor } from '../batch-processor';

describe('Batch Processing Integration', () => {
  it('should process 10 sample products', async () => {
    const processor = new BatchProcessor({
      inputDir: 'test/fixtures/samples',
      outputDir: 'test/fixtures/output',
      concurrency: 3,
    });

    const result = await processor.process();

    expect(result.totalProducts).toBe(10);
    expect(result.successCount).toBe(10);
    expect(result.failCount).toBe(0);
  });

  it('should handle image download failures', async () => {
    const processor = new BatchProcessor({
      inputDir: 'test/fixtures/with-broken-images',
      outputDir: 'test/fixtures/output',
      concurrency: 3,
    });

    const result = await processor.process();

    expect(result.failedImageDownloads).toBeGreaterThan(0);
    expect(result.successCount).toBe(result.totalProducts);
  });
});
```

### 7.3 성능 테스트

```typescript
import { describe, it, expect } from 'vitest';
import { performance } from 'perf_hooks';

describe('Performance Tests', () => {
  it('should parse 100 files in under 30 seconds', async () => {
    const parser = new HTMLParser();
    const start = performance.now();

    for (let i = 0; i < 100; i++) {
      await parser.parse(`test/fixtures/product_${i}.html`);
    }

    const elapsed = performance.now() - start;
    expect(elapsed).toBeLessThan(30000); // 30초
  });

  it('should handle memory efficiently', async () => {
    const before = process.memoryUsage().heapUsed;

    const processor = new BatchProcessor({
      inputDir: 'test/fixtures/large-dataset',
      outputDir: 'test/fixtures/output',
      concurrency: 3,
    });

    await processor.process();

    const after = process.memoryUsage().heapUsed;
    const increase = (after - before) / 1024 / 1024; // MB

    expect(increase).toBeLessThan(500); // 500MB 이하
  });
});
```

---

**문서 버전:** 1.2.0
**마지막 수정:** 2026-02-02
**유지보수 담당:** Figma Builder 팀

---

## 변경 이력 (Changelog)

### v1.2.0 (2026-02-02)
- **위젯 매핑 시스템 추가**: Elementor 위젯 매핑 테이블 (33개 위젯)
- **Woodmart 그리드 시스템 지원**: 12열 그리드 시스템 및 반응형 브레이크포인트
- **CSS → Figma Auto Layout 변환**: Display, Flexbox, 사이징 모드 변환 규칙
- **HTML 구조 분석기**: HtmlStructureAnalyzer 모듈 추가
- **위젯 매퍼**: ElementorWidgetMapper 클래스 추가
- **타입 안전성 개선**: verticalAlign, SPACE_BETWEEN, CssColorValue 처리 개선
- **테스트 커버리지**: 53개 위젯 매핑 테스트 전체 통과, 전체 통과율 95.6%

### v1.1.0 (2026-02-02)
- **레이아웃 분석 파이프라인**: Layout Analyzer Pipeline 추가
- **레이아웃 검증기**: Layout Validator 추가
- **레이아웃 비교기**: Layout Comparator 추가
- **와이어프레임 생성기**: Wireframe Generator 추가

### v1.0.0 (2026-02-02)
- **초기 릴리스**: HTML 파싱, 레이아웃 분석, Figma 변환 기능
