# Figma Builder

HTML 레이아웃을 분석하고 Figma 디자인으로 변환하는 통합 파이프라인 시스템입니다.

## 개요 (Overview)

Figma Builder는 Figma 디자인과 HTML 레이아웃 간의 정확한 분석, 검증, 및 변환을 위한 완전한 시스템을 제공합니다. HTML 기반 레이아웃을 분석하여 Figma 좌표로 변환하고, 반응형 브레이크포인트를 완전히 지원합니다.

## 핵심 기능 (Core Features)

### 인쇄 견적 시스템 (v1.3.0)
- **실시간 견적 계산**: 옵셋/디지털 인쇄 방식에 따른 정확한 가격 계산
  - 용지 타입/크기/수량별 정교한 가격 책정
  - 수량별 할인 시스템 (최대 25%)
  - 다양한 추가 옵션 (코팅, 박색, 엠보싱, 재단, 제본)
  - 지역별 배송비 자동 계산
  - 긴급 주문 추가비 지원

- **REST API 엔드포인트**: 완전한 REST API 지원
  - POST /api/quote - 단일 견적 계산
  - POST /api/quote/batch - 배치 견적 계산 (최대 100개)
  - GET /api/quote/:requestId - 견적 조회
  - GET /api/quote/health - 건강 체크

- **타입 안전한 구현**: TypeScript + Zod 스키마 검증
  - 런타임 유효성 검증
  - 완전한 타입 정의 (Enum, Interface, Schema)
  - 커스텀 가격 정책 지원

- **견적 유효기간 관리**: 7일 유효기간 자동 관리
  - UUID 기반 견적 식별
  - 만료된 견적 자동 정리
  - 유효성 확인 유틸리티

### 레이아웃 분석 및 변환
- **레이아웃 분석**: HTML 기반 레이아웃 구조 자동 분석
- **좌표 변환**: HTML 상대 좌표를 Figma 절대 좌표로 변환
- **계층 구조 빌딩**: 분석된 레이아웃으로부터 Figma 노드 계층 구조 생성
- **레이아웃 검증**: CSS 선택자, 좌표, 계층 구조 종합 검증
- **레이아웃 비교**: HTML 요소와 Figma 노드 간의 정확도 비교
- **와이어프레임 생성**: 분석된 레이아웃으로부터 시각적 와이어프레임 생성
- **반응형 지원**: Desktop/Tablet/Mobile 브레이크포인트 완전 지원

### 위젯 매핑 시스템 (v1.2.0)
- **Elementor 위젯 매핑 테이블**: 33개 위젯에 대한 완전한 매핑 지원
  - 이미지 갤러리 위젯 (IMAGE_GALLERY, MAIN_IMAGE, THUMBNAIL_GRID)
  - 내비게이션 위젯 (BREADCRUMB, PAGINATION)
  - 상품 정보 위젯 (PRODUCT_TITLE, PRODUCT_PRICE, PRODUCT_SHORT_DESCRIPTION)
  - 옵션 폼 위젯 (SIZE_OPTION, PAPER_OPTION, PRINT_OPTION, QUANTITY_INPUT)
  - 탭 위젯 (TABS_CONTAINER, TABS_NAV, TAB_PANEL)
  - 액션 버튼 위젯 (ADD_TO_CART_BUTTON, BUY_NOW_BUTTON)
  - 리뷰 위젯 (REVIEWS_SECTION, REVIEW_LIST, REVIEW_FORM)
  - 관련 상품 위젯 (RELATED_PRODUCTS, UPSELL_PRODUCTS, CROSS_SELL_PRODUCTS)

### Woodmart 그리드 시스템 (v1.2.0)
- **12열 그리드 시스템 지원**: Woodmart 테마의 그리드 시스템 완벽 지원
  - COLUMNS: 12, GUTTER: 30px, MAX_WIDTH: 1200px
  - 반응형 브레이크포인트: Desktop (>=1024px), Tablet (768-1023px), Mobile (<768px)

### CSS → Figma Auto Layout 변환 (v1.2.0)
- **Display 속성 변환**: block, flex, grid → Figma layoutMode
- **Flexbox 정렬 변환**: justifyContent, alignItems → Figma alignment
- **사이징 모드 변환**: auto, fixed → Figma sizingMode
- **패딩 및 간격 변환**: padding, gap → Figma padding/itemSpacing

## 설치 (Installation)

```bash
# 의존성 설치
npm install

# TypeScript 컴파일
npm run build

# 테스트 실행
npm test
```

## 모듈 사용법 (Module Usage)

### 1. 레이아웃 분석기 (Layout Analyzer)

HTML 문자열을 받아 레이아웃 구조를 분석합니다.

```typescript
import { analyzeLayout } from './src/analyzer/layout-analyzer.js';

const html = `
  <div class="wd-grid-col">
    <nav class="woocommerce-breadcrumb">홈 > 상점</nav>
    <h1 class="product_title">프리미엄엽서</h1>
    <p class="price">₩600</p>
  </div>
`;

const result = analyzeLayout(html, 'product-page.html');

console.log(result.sections);
// [
//   {
//     name: 'Breadcrumb',
//     cssSelector: { selector: 'nav.woocommerce-breadcrumb', ... },
//     layout: { type: 'container', ... },
//     children: []
//   },
//   ...
// ]
```

### 2. 좌표 계산기 (Coordinate Calculator)

레이아웃 요소의 정확한 Figma 좌표를 계산합니다.

```typescript
import { calculateResponsiveLayout, calculateFullLayoutCoordinates } from './src/analyzer/coordinate-calculator.js';

// 반응형 레이아웃 계산
const desktopLayout = calculateResponsiveLayout('desktop');
console.log(desktopLayout);
// {
//   layout: 'two-column',
//   constraints: { containerWidth: 1200, gap: 30, padding: 20 }
// }

// 전체 좌표 계산
const coords = calculateFullLayoutCoordinates({
  containerWidth: 1200,
  gap: 30,
  padding: 20,
});

console.log(coords.imageGallery.mainImage);
// { x: 20, y: 20, width: 400, height: 400 }
```

### 3. 계층 구조 빌더 (Hierarchy Builder)

Figma 노드 계층 구조를 생성합니다.

```typescript
import { buildMainSectionHierarchy } from './src/analyzer/hierarchy-builder.js';

const figmaNode = buildMainSectionHierarchy();

console.log(figmaNode);
// {
//   id: 'main-section-root',
//   name: 'MainSection',
//   type: 'FRAME',
//   children: [
//     { id: 'image-gallery', name: 'ImageGallery', ... },
//     { id: 'product-details', name: 'ProductDetails', ... }
//   ]
// }
```

### 4. 레이아웃 검증기 (Layout Validator)

레이아웃의 정확성을 검증합니다.

```typescript
import {
  validateCssSelectors,
  validateCoordinates,
  validateHierarchy,
  validateLayout
} from './src/analyzer/layout-validator.js';

// CSS 선택자 검증
const selectorResults = validateCssSelectors(html, [
  '.woocommerce-breadcrumb',
  '.product_title',
  '.price',
]);

// 좌표 검증
const coordResult = validateCoordinates(
  { x: 20, y: 20, width: 400, height: 400 },
  { containerBounds: { x: 0, y: 0, width: 1200, height: 900 } }
);

// 계층 구조 검증
const hierarchyResult = validateHierarchy(figmaNode, {
  requireUniqueIds: true,
  maxDepth: 10,
});

// 레이아웃 명세 검증
const layoutResult = validateLayout(layoutSpec, html);
```

### 5. 레이아웃 비교기 (Layout Comparator)

HTML 요소와 Figma 노드를 비교 분석합니다.

```typescript
import {
  mapElements,
  compareLayouts,
  generateComparisonReport
} from './src/analyzer/layout-comparator.js';

// 요소 매핑
const mappings = mapElements(htmlSections, figmaNode);

// 전체 비교
const comparison = compareLayouts(htmlSections, figmaNode, {
  positionTolerance: 5,
  sizeTolerance: 5,
  compareStyles: true,
});

console.log(comparison.matchRate);
// {
//   overall: 95.5,
//   byCategory: {
//     structure: 100,
//     position: 92,
//     size: 98,
//     style: 88
//   }
// }

// 리포트 생성
const report = generateComparisonReport(comparison);
console.log(report);
```

### 6. 와이어프레임 생성기 (Wireframe Generator)

분석된 레이아웃으로부터 시각적 와이어프레임을 생성합니다.

```typescript
import {
  generateWireframeHtml,
  generateResponsiveWireframeHtml,
  WireframeGenerator
} from './src/analyzer/wireframe-generator.js';

// 단일 와이어프레임 생성
const wireframeHtml = generateWireframeHtml(layoutAnalysis, {
  showDimensions: true,
  showLabels: true,
  showGridLines: true,
  theme: 'light',
});

// 반응형 와이어프레임 생성
const responsiveWireframes = generateResponsiveWireframeHtml(layoutAnalysis, {
  breakpoints: ['desktop', 'tablet', 'mobile'],
});

// HTML 파일로 저장
import { writeFileSync } from 'fs';
writeFileSync('wireframe.html', responsiveWireframes.desktop);
```

### 7. 통합 파이프라인 (Layout Analysis Pipeline)

전체 파이프라인을 실행하여 HTML로부터 LayoutSpec을 생성합니다.

```typescript
import { LayoutAnalysisPipeline } from './src/analyzer/layout-analyzer-pipeline.js';

const pipeline = new LayoutAnalysisPipeline({
  validate: true,
  generateWireframe: true,
  generateResponsiveWireframes: true,
  compareWithFigma: true,
  cache: true,
  logLevel: 'info',
  wireframeOptions: {
    showDimensions: true,
    showLabels: true,
    theme: 'light',
  },
  comparisonOptions: {
    positionTolerance: 5,
    sizeTolerance: 5,
    compareStyles: true,
  },
});

const result = pipeline.execute({
  html: htmlString,
  sourceFile: 'product-page.html',
});

console.log(result.layoutSpec);
console.log(result.wireframe);
console.log(result.comparison);
```

## 반응형 브레이크포인트 (Responsive Breakpoints)

| 브레이크포인트 | 최소 너비 | 최대 너비 | 컨테이너 너비 | 간격 | 패딩 | 레이아웃 |
|---------------|-----------|-----------|--------------|------|------|---------|
| Desktop | 1024px | - | 1200px | 30px | 20px | 2열 (565px + 565px) |
| Tablet | 768px | 1023px | 768px | 20px | 15px | 2열 (359px + 359px) |
| Mobile | - | 767px | 375px | 15px | 10px | 1열 (355px) |

## 테스트 (Testing)

```bash
# 전체 테스트 실행
npm test

# 커버리지 확인
npm run test:coverage

# 특정 테스트 파일 실행
npx vitest src/analyzer/tests/layout-validator.test.ts
npx vitest src/analyzer/tests/responsive-coordinates.test.ts
```

## 스크립트 (Scripts)

| 명령어 | 설명 |
|--------|------|
| `npm run build` | TypeScript 컴파일 |
| `npm run dev` | 개발 모드 실행 (tsx watch) |
| `npm test` | 테스트 실행 |
| `npm run test:coverage` | 커버리지 테스트 |
| `npm run parse` | HTML 파서 실행 |
| `npm run analyze` | 레이아웃 분석 실행 |
| `npm run wireframe` | 와이어프레임 생성 |

## 프로젝트 구조 (Project Structure)

```
figma.builder/
├── src/
│   ├── analyzer/              # 레이아웃 분석 모듈
│   │   ├── layout-analyzer.ts           # 레이아웃 분석기
│   │   ├── coordinate-calculator.ts     # 좌표 계산기
│   │   ├── hierarchy-builder.ts         # 계층 구조 빌더
│   │   ├── layout-validator.ts          # 레이아웃 검증기
│   │   ├── layout-comparator.ts         # 레이아웃 비교기
│   │   ├── wireframe-generator.ts       # 와이어프레임 생성기
│   │   ├── layout-analyzer-pipeline.ts   # 통합 파이프라인
│   │   └── tests/                       # 테스트 파일
│   ├── specs/                 # 레이아웃 명세
│   │   └── layout-spec.ts               # LayoutSpec 타입 정의
│   ├── mapper/                # 레이아웃 매핑 모듈
│   │   ├── layout-mapper.ts             # LayoutSpec → FigmaNodeSpec 변환
│   │   ├── node-builder.ts              # Figma 노드 빌더
│   │   └── types.ts                     # 매핑 타입 정의
│   ├── parser/                # HTML 파서 모듈
│   ├── mapper/                # 데이터 매핑 모듈
│   └── types/                 # 공통 타입 정의
├── docs/                    # 문서
│   └── layout-analysis-report.md       # 최종 보고서
├── scripts/                 # 스크립트
├── ref/                     # 참조 HTML 파일
└── package.json
```

## 기술 스택 (Tech Stack)

- **Language**: TypeScript 5.5+
- **Runtime**: Node.js 20.x LTS
- **HTML Parsing**: Cheerio 1.1.2
- **Schema Validation**: Zod 3.24.2
- **Testing**: Vitest 2.0.0
- **Build Tool**: TypeScript Compiler (tsc)

## 문서 (Documentation)

### 최종 보고서 (Final Reports)
- [레이아웃 분석 최종 보고서](./docs/layout-analysis-report.md)
- [와이어프레임 분석 요약](./WIREFRAME_ANALYSIS_SUMMARY.md)

### SPEC 문서 (Specifications)
- [SPEC-FIGMA-001: Figma 디자인 분석](./.moai/specs/SPEC-FIGMA-001/spec.md)
- [SPEC-FIGMA-002: HTML 콘텐츠 추출](./.moai/specs/SPEC-FIGMA-002/spec.md)
- [SPEC-FIGMA-005: 메인 섹션 레이아웃 분석](./.moai/specs/SPEC-FIGMA-005/spec.md)
- [SPEC-PRINT-008: 인쇄 자동주문 견적 시스템](./.moai/specs/SPEC-PRINT-008/spec.md)

### API 문서 (API Documentation)
- [인쇄 견적 API 가이드](./docs/QUOTE_API_GUIDE.md)
- [인쇄 견적 사용자 가이드](./docs/PRINTING_QUOTE_USER_GUIDE.md)
- [인쇄 견적 구현 요약](./docs/printing-quote-implementation-summary.md)

### 상세 분석 문서 (Detailed Analysis)
- [Design 페이지 구조 분석](./.moai/specs/SPEC-FIGMA-005/analysis/design-page-structure-analysis.md)
- [Detail 페이지 구조 분석](./.moai/specs/SPEC-FIGMA-005/analysis/detail-page-structure-analysis.md)
- [HTML-Figma 매핑 완전 참조](./.moai/specs/SPEC-FIGMA-005/analysis/html-figma-mapping-complete.md)

## 라이선스 (License)

MIT

## 기여 (Contributing)

기여를 환영합니다! Pull Request를 제출해주세요.

---

**버전**: 1.3.0
**마지막 업데이트**: 2026-02-09
**최신 릴리스**: SPEC-PRINT-008 인쇄 자동주문 견적 시스템 v1.3.0
