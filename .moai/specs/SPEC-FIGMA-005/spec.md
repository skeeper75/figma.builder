# SPEC-FIGMA-005: 메인 섹션 레이아웃 분석 및 Figma 배치 명세

## 메타데이터

- SPEC ID: SPEC-FIGMA-005
- 생성일: 2026-02-02
- 수정일: 2026-02-03 (섹션 타입 수정: 레거시 타입 제거, 4레벨 분류 적용, DB 저장 추가)
- 상태: 초안 → 승인 대기
- 우선순위: 높음
- 담당 에이전트: manager-strategy
- 의존성: SPEC-FIGMA-001 (Figma 구조), SPEC-FIGMA-002 (HTML 파서)

## 1. 개요

WooCommerce/Woodmart 상품 페이지의 메인 섹션 레이아웃을 분석하고, HTML 구조를 기반으로 Figma 노드 배치 명세를 생성한다. 실제 HTML 분석(`product_14529_20260126_231614.html`)에 기반하여 CSS 선택자, 좌표, 크기 정보를 추출하고 Mapper 모듈에서 사용할 수 있는 형태로 정의한다.

### 1.1 워크플로우 위치

```
Figma URL → HTML 다운로드 → HTML 파싱 → [레이아아웃 분석] → Figma 배치 명세 → Mapper → Figma 플러그인
                                    ↑
                               이 SPEC의 범위
```

### 1.2 배경

이 프로젝트는 HTML 상품 페이지를 Figma 디자인으로 자동 변환하는 파이프라인을 구축한다. 기존 SPEC-FIGMA-002가 상품 데이터(이름, 가격, 옵션 등)를 추출했다면, 이 SPEC는 **레이아웃 구조**를 분석하여 각 요소가 Figma 캔버스상에 어디에 위치해야 하는지 명세한다.

### 1.3 섹션 타입 수정 이력 (2026-02-03)

**중요 수정**: 이전 버전의 보고서에서 사용된 "main, guide, check, manual" 섹션 타입은 실제 Figma 파일에 존재하지 않는 것으로 확인되었습니다. 이들은 **WooCommerce HTML 탭 식별자**이며 Figma 노드 패턴과 혼동된 것이었습니다.

**실제 Figma 파일의 섹션 패턴** (3가지):
- **opt_*** (40개): 종이 옵션 (예: opt_박_금유광)
- **Group NNN** (447개): Figma 자동 생성 컨테이너 (예: Group 123)
- **SECTION** (47개): Figma 레이아웃 섹션 노드 타입

**자세한 내용**: `.moai/specs/SPEC-FIGMA-005/FINAL_SECTION_ANALYSIS_REPORT.md` 참조

**수정 내용**:
- 레거시 "main, guide, check, manual" 타입 제거
- 4레벨 통합 섹션 분류 계층 적용
- 실제 Figma 노드 분석 결과 기반 섹션 패턴 정의
- DB 저장 관련 요구사항 추가 (REQ-013)

## 2. 환경 및 전제 조건

### 2.1 환경

- Node.js: 20.0+
- TypeScript: 5.5+
- HTML 파싱: Cheerio 1.1.2
- 분석 대상: Woodmart 테마 기반 WooCommerce 상품 페이지

### 2.2 전제 조건

- Figma 디자인 파일의 템플릿 구조가 분석되어 있음 (SPEC-FIGMA-001)
- HTML 파서를 통해 상품 데이터가 추출되어 있음 (SPEC-FIGMA-002)
- Woodmart 테마의 CSS Grid 시스템 (12열) 이해 필요
- Figma 노드 타입 (FRAME, TEXT, RECTANGLE, GROUP) 이해 필요

## 3. 요구사항 (EARS 형식)

### REQ-001: 2열 그리드 레이아웃 분석

The system SHALL analyze the 2-column CSS Grid layout structure for the main section:
- Left column: Image Gallery (6/12 columns on desktop)
- Right column: Product Details (6/12 columns on desktop)
- Mobile: Single column stack

WHY: Figma 노드 배치를 위해 정확한 좌표 계산이 필요함

### REQ-002: 이미지 갤러리 구조 추출

WHEN analyzing the image gallery structure
THE system SHALL extract:
- Main preview image dimensions (400x400px, 1:1 ratio)
- Thumbnail grid configuration (2x2, 4 thumbnails, 148x148px each)
- CSS Selector: `.wd-product-gallery`

### REQ-003: 빵부스크 내비게이션 식별

WHEN the breadcrumb navigation is analyzed
THE system SHALL identify:
- Structure pattern: 홈 > 상점 > {카테고리} > {하위 카테고리} > {상품명}
- CSS Selector: `nav.woocommerce-breadcrumb`
- Text content extraction method

### REQ-004: 상품 제목 영역 분석

WHEN analyzing the title section
THE system SHALL extract:
- Product title selector: `h1.product_title`
- Price selector: `p.price`
- Tax notice text pattern: "(부가세 별도)"

### REQ-005: 상품 옵션 폼 구조 매핑

WHEN analyzing the product options form
THE system SHALL map the following option types to Figma node structures:

#### 사이즈 선택 (Radio buttons)
- 7 options: 73x98mm, 98x98mm, 100x150mm, 135x135mm, 95x210mm, 110x170mm, 148x210mm
- CSS Selector: `input[type="radio"].tmcp-field` (name="tmcp_radio_0")
- Layout: Horizontal or vertical radio button group

#### 종이 선택 (Select dropdown)
- 18 paper options (이미 나열됨)
- CSS Selector: `select.tmcp-field` (name="tmcp_select_1")
- Layout: Dropdown select box

#### 인쇄 방식 (Radio buttons)
- 2 options: 단면, 양면
- CSS Selector: `input[type="radio"].tmcp-field` (name="tmcp_radio_2")
- Layout: 2-column radio button group

#### 제작수량 입력 (Number input)
- Type: number
- Min: 1, Max: 100000
- Default value: 1
- CSS Selector: `input[type="number"].tmcp-field` (name="tmcp_textfield_3")
- Layout: Number input with label

#### 모서리 처리 (Radio buttons)
- 2 options: 직각모서리, 둥근모서리
- CSS Selector: `input[type="radio"].tmcp-field` (name="tmcp_radio_4")
- Layout: 2-column radio button group

#### 오시 (Oshi) 선택 (Radio buttons)
- 4 options: 없음, 1개, 2개, 3개
- CSS Selector: `input[type="radio"].tmcp-field` (name="tmcp_radio_5")
- Layout: 4-column radio button group

### REQ-006: 반응형 레이아웃 좌표 계산

WHEN calculating responsive layout coordinates
THE system SHALL provide coordinates for:
- Desktop (>=1024px): 2-column grid (565px each, gap 30px)
- Tablet (768px-1023px): 2-column grid (reduced gap 20px)
- Mobile (<768px): Single column stack (100% width)

### REQ-007: HTML → Figma 노드 매핑 (위젯별 매핑 테이블)

WHEN Elementor/WooCommerce widgets are mapped to Figma nodes
THE system SHALL provide comprehensive widget mapping table with the following categories:

**이미지 갤러리 위젯**
- IMAGE_GALLERY (.wd-product-gallery) → FRAME with HORIZONTAL layout
- MAIN_IMAGE (.woocommerce-product-gallery__image:first-child) → RECTANGLE
- THUMBNAIL_GRID (.woocommerce-product-gallery__image:nth-child(n+2)) → FRAME
- THUMBNAIL (.woocommerce-product-gallery__image) → RECTANGLE

**내비게이션 위젯**
- BREADCRUMB (nav.woocommerce-breadcrumb) → FRAME with HORIZONTAL layout
- PAGINATION (.woocommerce-pagination) → FRAME

**상품 정보 위젯**
- PRODUCT_TITLE (h1.product_title) → TEXT
- PRODUCT_PRICE (p.price) → TEXT
- PRODUCT_SHORT_DESCRIPTION (.woocommerce-product-details__short-description) → FRAME
- PRODUCT_DESCRIPTION (.woocommerce-product-details__description) → FRAME
- PRODUCT_SKU (.product_sku) → TEXT
- PRODUCT_CATEGORIES (.posted_in) → TEXT
- PRODUCT_TAGS (.tagged_as) → TEXT

**옵션 폼 위젯**
- OPTIONS_FORM (.variations_form) → FRAME with VERTICAL layout
- SIZE_OPTION (input[name="tmcp_radio_0"]) → FORM_RADIO
- PAPER_OPTION (select[name="tmcp_select_1"]) → FORM_SELECT
- PRINT_OPTION (input[name="tmcp_radio_2"]) → FORM_RADIO
- QUANTITY_INPUT (input[name="tmcp_textfield_3"]) → FORM_INPUT
- CORNER_OPTION (input[name="tmcp_radio_4"]) → FORM_RADIO
- OSHI_OPTION (input[name="tmcp_radio_5"]) → FORM_RADIO

**탭 위젯**
- TABS_CONTAINER (.woocommerce-tabs) → FRAME with VERTICAL layout
- TABS_NAV (.wc-tabs) → FRAME with HORIZONTAL layout
- TAB_PANEL (.woocommerce-Tabs-panel) → FRAME
- TAB_DESCRIPTION (#tab-description) → FRAME
- TAB_ADDITIONAL (#tab-additional_information) → FRAME
- TAB_REVIEWS (#tab-reviews) → FRAME

**액션 버튼 위젯**
- ADD_TO_CART_BUTTON (.single_add_to_cart_button) → RECTANGLE
- BUY_NOW_BUTTON (.wd-buy-now-btn) → RECTANGLE
- WISHLIST_BUTTON (.wd-wishlist-btn) → RECTANGLE
- COMPARE_BUTTON (.wd-compare-btn) → RECTANGLE

**리뷰 위젯**
- REVIEWS_SECTION (#reviews) → FRAME
- REVIEW_LIST (.commentlist) → FRAME
- REVIEW_FORM (#review_form_wrapper) → FRAME

**관련 상품 위젯**
- RELATED_PRODUCTS (.related.products) → FRAME
- UPSELL_PRODUCTS (.up-sells.products) → FRAME
- CROSS_SELL_PRODUCTS (.cross-sells) → FRAME

AND each widget SHALL include:
- Unique type identifier
- Display name
- CSS selector
- Optional parent selector
- Mapped Figma node type

### REQ-008: Woodmart 12열 그리드 시스템 지원

WHEN the system processes Woodmart theme grid layouts
THE system SHALL support 12-column grid system with following specifications:

**그리드 시스템 상수**
- COLUMNS: 12 (총 열 수)
- GUTTER: 30px (열 사이 간격)
- MAX_WIDTH: 1200px (최대 컨테이너 너비)
- COLUMN_WIDTH: ~72.5px (개별 열 너비 계산: (1200 - 11 * 30) / 12)

**반응형 브레이크포인트**
- Desktop: >= 1024px (12열, 30px 간격)
- Tablet: 768px - 1023px (12열, 20px 간격)
- Mobile: < 768px (12열, 15px 간격)

**그리드 계산 함수**
- calculateGridColumnWidth(gridColumns, containerWidth, gutter) → 개별 열 너비
- calculateGridOffset(offsetColumns, containerWidth, gutter) → 왼쪽 오프셋 위치

**CSS 그리드 속성 매핑**
- --wd-col-lg: 6 → 50% 너비 (6/12 열)
- --wd-col-lg: 12 → 100% 너비 (12/12 열)
- --wd-gap-lg: 30 → itemSpacing: 30

AND the system SHALL translate CSS Grid to Figma Auto Layout:
- display: grid → layoutMode: HORIZONTAL or VERTICAL
- grid-column: span X → counterAxisSizingMode with calculated width
- grid-gap: X → itemSpacing: X

### REQ-009: Auto Layout 변환 규칙

WHEN the system converts CSS layouts to Figma Auto Layout
THE system SHALL apply the following transformation rules:

**Display 속성 변환**
- display: block → layoutMode: VERTICAL
- display: flex + flexDirection: row → layoutMode: HORIZONTAL
- display: flex + flexDirection: column → layoutMode: VERTICAL
- display: grid → layoutMode: NONE (절대 위치) 또는 분석된 모드

**Flexbox 정렬 변환**
- justifyContent: flex-start → primaryAxisAlignItems: MIN
- justifyContent: center → primaryAxisAlignItems: CENTER
- justifyContent: flex-end → primaryAxisAlignItems: MAX
- justifyContent: space-between → primaryAxisAlignItems: SPACE_BETWEEN
- alignItems: flex-start → counterAxisAlignItems: MIN
- alignItems: center → counterAxisAlignItems: CENTER
- alignItems: flex-end → counterAxisAlignItems: MAX

**사이징 모드 변환**
- width: auto → primaryAxisSizingMode: AUTO
- width: [fixed] → primaryAxisSizingMode: FIXED
- height: auto → counterAxisSizingMode: AUTO
- height: [fixed] → counterAxisSizingMode: FIXED

**패딩 변환**
- padding: [all] → top, right, bottom, left 동일 값
- padding-top, padding-right, padding-bottom, padding-left → 개별 값 매핑

**간격 변환**
- gap: [value] → itemSpacing: [value]
- Flexbox에서는 자식 요소 margin으로 간격 추정
- Woodmart 기본값: 30px (desktop), 20px (tablet), 15px (mobile)

AND the system SHALL preserve:
- 최소한의 레이아웃 충실도 (95%)
- 반응형 브레이크포인트별 구성
- 상대적 크기 관계 (%, em, rem 단위 변환)

### REQ-010: Figma 섹션 타입 정의

WHEN the system analyzes Figma file structure
THE system SHALL define section types based on actual Figma node analysis:

**실제 Figma 파일 구조 기반 섹션 타입 분류**

| 섹션 타입 | 설명 | 네이밍 패턴 | Figma 노드 타입 |
|----------|------|-----------|----------------|
| `paper-option` | 종이 옵션 | `opt_*` (예: `opt_박_금유광`) | GROUP, FRAME |
| `layout-section` | 레이아웃 섹션 | 의미 있는 이름 | SECTION |
| `content-group` | 콘텐츠 그룹 | `Group 123` 형태 | GROUP |
| `other` | 기타 | 분류되지 않은 노드 | ANY |

**Figma 페이지별 섹션 노드 분포**
- Design 페이지: 47개 SECTION 노드, 487개 컨테이너 노드
- Detail Page: 556개 SECTION 노드, 865개 컨테이너 노드
- option 페이지: 182개 SECTION 노드, 659개 컨테이너 노드

WHY: 보고서에 언급된 "main, guide, check, manual" 타입은 실제 Figma 파일에 존재하지 않음

### REQ-011: 섹션 패턴 추출 알고리즘

WHEN extracting section patterns from Figma nodes
THE system SHALL implement pattern extraction logic:

```typescript
/**
 * Figma 노드 이름에서 섹션 패턴 추출
 * @param nodeName - Figma 노드 이름
 * @param nodeType - Figma 노드 타입
 * @returns 추출된 섹션 패턴
 */
function extractSectionPattern(
  nodeName: string,
  nodeType: FigmaNodeType
): SectionPattern {
  const name = nodeName.toLowerCase().trim();

  // 네이밍 패턴 기반 분류
  if (name.startsWith('opt_')) {
    return {
      type: 'paper-option',
      subtype: parsePaperOptionName(nodeName),
      confidence: 'high'
    };
  }

  if (name.includes('section') || name.includes('섹션')) {
    return {
      type: 'layout-section',
      confidence: 'medium'
    };
  }

  // Figma 노드 타입 기반 분류
  if (nodeType === 'SECTION') {
    return {
      type: 'layout-section',
      confidence: 'high'
    };
  }

  if (nodeType === 'GROUP') {
    return {
      type: 'content-group',
      confidence: 'low'
    };
  }

  return {
    type: 'other',
    confidence: 'low'
  };
}
```

AND the system SHALL support:
- 다국어 노드 이름 (한국어, 영어)
- Figma 자동 생성 이름 (예: "Group 123")
- 사용자 정의 네이밍 패턴

### REQ-012: 섹션 분류 체계

WHEN classifying Figma sections
THE system SHALL use hybrid classification combining:

**1. 기능적 분류 (Functional Classification)**
```typescript
type FunctionalSectionType =
  | 'paper-option'    // 종이 옵션
  | 'layout-section'  // 레이아웃 섹션
  | 'content-group'   // 콘텐츠 그룹
  | 'navigation'      // 내비게이션
  | 'product-info'    // 상품 정보
  | 'other';
```

**2. Figma 노드 타입 (Figma Node Type)**
```typescript
type FigmaNodeType =
  | 'SECTION'   // Figma 섹션 노드
  | 'FRAME'     // 프레임 노드
  | 'GROUP'     // 그룹 노드
  | 'COMPONENT' // 컴포넌트 노드
  | 'INSTANCE'  // 인스턴스 노드;
```

**3. 네이밍 패턴 (Naming Pattern)**
```typescript
type NamingPattern =
  | 'paper-option'   // opt_*
  | 'numbered-group' // Group 123
  | 'descriptive'    // 의미 있는 이름
  | 'unnamed';       // 기본 이름
```

**통합 분류 인터페이스**
```typescript
interface SectionClassification {
  figmaType: FigmaNodeType;
  namingPattern: NamingPattern;
  functionalType: FunctionalSectionType;
  confidence: 'high' | 'medium' | 'low';
  metadata: {
    originalName: string;
    nodeId: string;
    pageName: string;
  };
}
```

AND the system SHALL:
- HTML 구조 분석 결과와 Figma 노드 분류 연동
- 기존 위젯 매핑 테이블 (REQ-007)과 섹션 분류 통합
- Woodmart 그리드 시스템 (REQ-008)과 섹션 배치 연결

### REQ-012-1: SectionClassifier 서비스 활용 (Phase 2 완료)

**수정 사유 (2026-02-03)**: Phase 2에서 구현된 SectionClassifier 서비스의 활용 방법을 명시합니다.

WHEN the system classifies Figma sections
THE system SHALL use SectionClassifier service from `src/database/services/section-classifier.ts`

AND implement 4-level classification:
- Level 1 (detectPageType): 페이지 타입 결정
  - design/detail/option/concept
  - 페이지 이름 기반 감지

- Level 2 (detectFunctionalType): 기능적 타입 결정
  - paper-option: opt_* 패턴 (최우선)
  - product-info: 상품 정보 키워드 (section 키워드보다 우선)
  - navigation: 내비게이션 키워드
  - layout-section: SECTION 노드 타입 또는 section 키워드
  - content-group: Group NNN 패턴
  - other: 기본값

- Level 3 (detectProductCategory): 상품 카테고리 결정
  - 18개 그룹 (postcard, print, photobook, etc.)
  - 키워드 기반 감지 (노드 이름, 페이지 이름, 부모 노드)
  - 카테고리 코드 추출 시도

- Level 4 (detectContentType): 콘텐츠 타입 결정
  - 상세설명/상품설명/상품상세/디자인
  - 접두사 패턴 매칭 (최우선)
  - 노드 이름 키워드 포함

AND use confidence scoring (0.0 ~ 1.0):
- opt_* 패턴: 1.0 (매우 신뢰 가능)
- SECTION 노드 타입: 0.9
- 명시적 카테고리 코드: 0.9
- 접두사 패턴 매칭: 1.0
- 키워드 포함: 0.7

AND apply utility methods:
- classifyNode(node, context): 단일 노드 분류
- classifyNodes(nodes, context): 일괄 분류
- formatClassification(classification): 읽기 쉬운 형식 변환
- filterClassifications(classifications, options): 필터링
- getStatistics(classifications): 통계 생성

AND use type definitions from `src/database/types.ts`:
- SectionClassification
- PageTypeCode
- FunctionalSectionTypeCode
- ProductCategoryGroupCode
- ProductCategoryInfo
- ContentTypeInfo

### REQ-013: DB 저장 (레이아웃 분석 결과)

**수정 사유 (2026-02-03)**: Phase 1 완료 내용을 반영하여 4레벨 섹션 분류 결과의 DB 저장 방법을 명확히 정의합니다. SectionClassifier 서비스 활용 방법을 포함합니다.

WHEN layout analysis is completed
THE system SHALL store layout analysis results in database
AND save to pipeline_runs table with:
- pipeline_type: 'LAYOUT_ANALYSIS' | 'SECTION_ANALYSIS'
- status: 'completed' after successful analysis
- total_items: number of analyzed sections
- processed_items: number of successfully analyzed sections
- started_at, completed_at timestamps
- duration_ms: processing time in milliseconds

AND save layout analysis metadata to pipeline_checkpoints table:
- checkpoint_name: 'layout_analysis_complete' | 'section_classification_complete'
- checkpoint_data: JSON containing LayoutSpec or SectionClassification[]
- is_restorable: true
- schema_version: 'v1.0.0'

AND include LayoutSpec with:
- viewport (desktop/tablet/mobile)
- containerWidth, contentWidth, padding
- gridSystem (columns, gutter, columnWidth)
- widgetMapping (CSS selector -> Figma node type)
- coordinates (leftColumn, rightColumn, fullWidth)
- breakpoints (responsive configuration)

AND store section classification results using SectionClassifier service:
- 4-level hierarchy (pageType, functionalType, productCategory, contentType)
- figma_sections table with:
  - figma_node_id: Figma 노드 고유 ID
  - page_name: 페이지 이름 (design/detail/option/concept)
  - node_name: 노드 이름 (opt_*, Group NNN, etc.)
  - node_type: SECTION/FRAME/COMPONENT/INSTANCE/GROUP
  - parent_id, depth, bbox_x, bbox_y, bbox_width, bbox_height
  - styles: JSON (fills, strokes, effects)
  - metadata: JSON
  - synced_at: Figma 동기화 시간
- section_patterns table with:
  - content_type_id: Level 4 콘텐츠 타입 FK
  - category_id: Level 3 카테고리 FK
  - subtype_id: 서브타입 FK
  - full_pattern: 전체 패턴 문자열
  - pattern_hash: 빠른 검색용 해시
  - is_active: 활성 상태 플래그
- design_detail_mappings table (Phase 2):
  - design_section_id: Design 페이지 섹션 FK
  - detail_section_id: Detail 페이지 섹션 FK
  - mapping_type: 'auto' | 'manual' | 'rule-based'
  - confidence: 0.0 ~ 1.0 신뢰도 점수
  - metadata: JSON (매핑 규칙, 설명)

AND apply SectionClassifier from `src/database/services/section-classifier.ts`:
- classifyNode(node, context): 단일 노드 분류
- classifyNodes(nodes, context): 일괄 분류
- getStatistics(classifications): 분류 통계 생성
- filterClassifications(classifications, options): 필터링

AND implement database operations using types from `src/database/types.ts`:
- SectionClassification, PageTypeCode, FunctionalSectionTypeCode
- ProductCategory, ProductCategoryGroupCode
- ContentType, Category, Subtype
- SectionPattern, FigmaSection, DesignDetailMapping
- PipelineRun, PipelineCheckpoint

## 4. 기술 명세

### 4.1 HTML 구조 분석 결과

실제 HTML 파일(`product_14529_20260126_231614.html`)에서 확인된 주요 구조:

| 영역 | CSS 선택자 | Woodmart Grid | 비고 |
|------|-----------|-------------|------|
| 메인 컨테이너 (왼쪽) | `.wd-grid-col:first-child` | --wd-col-lg:6 | 6/12 = 50% |
| 메인 컨테이너 (오른쪽) | `.summary.entry-summary` | --wd-col-lg:6 | 6/12 = 50% |
| 빵부스크 | `nav.woocommerce-breadcrumb` | - | 홈 > 상점 > 엽서 > 엽서. > 프리미엄엽서 |
| 상품명 | `h1.product_title` | - | "프리미엄엽서" |
| 가격 | `p.price` | - | "₩600 (부가세 별도)" |
| 사이즈 옵션 | `input[name="tmcp_radio_0"]` | - | 7개 라디오 버튼 |
| 종이 옵션 | `select[name="tmcp_select_1"]` | - | 18개 드롭다운 |
| 인쇄 옵션 | `input[name="tmcp_radio_2"]` | - | 단면/양면 |
| 수량 입력 | `input[name="tmcp_textfield_3"]` | - | type="number", min=1, max=100000 |
| 모서리 옵션 | `input[name="tmcp_radio_4"]` | - | 직각/둥근 |
| 오시 옵션 | `input[name="tmcp_radio_5"]` | - | 없음/1개/2개/3개 |
| 이미지 갤러리 | `.wd-product-gallery` | - | Swiper 기반 |

### 4.2 Elementor 위젯 매핑 테이블 (REQ-007)

```typescript
// 전체 위젯 매핑 상수 (src/specs/figma-widget-mapping.ts)
export const ELEMENTOR_WIDGET_MAPPING: Record<string, WidgetIdentifier> = {
  // 이미지 갤러리
  IMAGE_GALLERY: { type: 'image-gallery', name: 'Image Gallery', selector: '.wd-product-gallery' },
  MAIN_IMAGE: { type: 'main-image', name: 'Main Image', selector: '.woocommerce-product-gallery__image:first-child' },
  THUMBNAIL_GRID: { type: 'thumbnail-grid', name: 'Thumbnail Grid', selector: '.woocommerce-product-gallery__image:nth-child(n+2)' },

  // 내비게이션
  BREADCRUMB: { type: 'breadcrumb', name: 'Breadcrumb', selector: 'nav.woocommerce-breadcrumb' },
  PAGINATION: { type: 'pagination', name: 'Pagination', selector: '.woocommerce-pagination' },

  // 상품 정보
  PRODUCT_TITLE: { type: 'product-title', name: 'Product Title', selector: 'h1.product_title' },
  PRODUCT_PRICE: { type: 'product-price', name: 'Product Price', selector: 'p.price' },

  // 옵션 폼
  SIZE_OPTION: { type: 'size-option', name: 'Size Option', selector: 'input[name="tmcp_radio_0"]' },
  PAPER_OPTION: { type: 'paper-option', name: 'Paper Option', selector: 'select[name="tmcp_select_1"]' },
  PRINT_OPTION: { type: 'print-option', name: 'Print Option', selector: 'input[name="tmcp_radio_2"]' },
  QUANTITY_INPUT: { type: 'quantity-input', name: 'Quantity Input', selector: 'input[name="tmcp_textfield_3"]' },

  // 탭
  TABS_CONTAINER: { type: 'tabs-container', name: 'Tabs Container', selector: '.woocommerce-tabs' },
  TABS_NAV: { type: 'tabs-nav', name: 'Tabs Navigation', selector: '.wc-tabs' },
  TAB_PANEL: { type: 'tab-panel', name: 'Tab Panel', selector: '.woocommerce-Tabs-panel' },

  // 버튼
  ADD_TO_CART_BUTTON: { type: 'add-to-cart', name: 'Add to Cart Button', selector: '.single_add_to_cart_button' },
  BUY_NOW_BUTTON: { type: 'buy-now', name: 'Buy Now Button', selector: '.wd-buy-now-btn' },
};
```

### 4.3 Woodmart 그리드 시스템 상수 (REQ-008)

```typescript
// Woodmart 12열 그리드 시스템 (src/specs/figma-widget-mapping.ts)
export const WOODMART_GRID_SYSTEM = {
  COLUMNS: 12,
  GUTTER: 30,      // px
  MAX_WIDTH: 1200, // px
  COLUMN_WIDTH: (1200 - (12 - 1) * 30) / 12, // ~72.5px

  BREAKPOINTS: {
    DESKTOP_MIN: 1024,
    TABLET_MIN: 768,
    TABLET_MAX: 1023,
    MOBILE_MAX: 767,
  },

  RESPONSIVE_GUTTER: {
    desktop: 30,
    tablet: 20,
    mobile: 15,
  },
};
```

### 4.4 CSS → Figma Auto Layout 변환 상수 (REQ-009)

```typescript
// Display 속성 변환
export const CSS_DISPLAY_TO_LAYOUT_MODE: Record<string, LayoutMode> = {
  'block': 'VERTICAL',
  'flex': 'VERTICAL',
  'grid': 'NONE',
  'inline-block': 'NONE',
};

// Flex direction 변환
export const CSS_FLEX_DIRECTION_TO_LAYOUT_MODE: Record<string, LayoutMode> = {
  'row': 'HORIZONTAL',
  'column': 'VERTICAL',
  'row-reverse': 'HORIZONTAL',
  'column-reverse': 'VERTICAL',
};

// 정렬 변환
export const CSS_JUSTIFY_CONTENT_TO_PRIMARY_AXIS: Record<string, PrimaryAxisAlignItems> = {
  'flex-start': 'MIN',
  'center': 'CENTER',
  'flex-end': 'MAX',
  'space-between': 'SPACE_BETWEEN',
};

export const CSS_ALIGN_ITEMS_TO_COUNTER_AXIS: Record<string, CounterAxisAlignItems> = {
  'flex-start': 'MIN',
  'center': 'CENTER',
  'flex-end': 'MAX',
  'baseline': 'BASELINE',
};
```

### 4.5 레이아웃 좌표 계산 기준

#### Desktop (>= 1024px)

```
Container width: 1200px
Padding: 40px (left/right)
Gap: 30px

Content area: 1200 - 40 - 40 = 1120px
Left column width: (1120 - 30) / 2 = 545px
Right column width: 545px

좌표:
- Left column: x=40, width=545
- Right column: x=615, width=545
```

#### Tablet (768px - 1023px)

```
Container width: 100%
Padding: 20px (left/right)
Gap: 20px

좌표:
- Left column: x=20, width=calc(50% - 10px)
- Right column: calc(50% + 10px), width=calc(50% - 10px)
```

#### Mobile (< 768px)

```
Container width: 100%
Padding: 16px (left/right)
Gap: 0px (stacked)

좌표:
- Image Gallery: x=16, width=100% - 32px
- Product Details: x=16, width=100% - 32px, y=(ImageGallery height + gap)
```

### 4.3 Figma 노드 계층 구조

```
MainSection (FRAME, 1200xAuto, layoutMode=NONE)
├── ImageGallery (FRAME, 545xAuto, layoutMode=VERTICAL)
│   ├── MainImagePreview (RECTANGLE, 400x400)
│   ├── ThumbnailGrid (FRAME, 400x148, layoutMode=HORIZONTAL)
│   │   ├── Thumbnail (RECTANGLE, 74x74) x4
│   └── NavigationArrows (GROUP)
│       ├── PrevButton (FRAME)
│       └── NextButton (FRAME)
│
└── ProductDetails (FRAME, 545xAuto, layoutMode=VERTICAL)
    ├── Breadcrumb (TEXT, selector=nav.woocommerce-breadcrumb)
    ├── TitleSection (FRAME, layoutMode=VERTICAL)
    │   ├── Title (TEXT, selector=h1.product_title)
    │   └── Price (TEXT, selector=p.price)
    ├── ProductOptionsForm (FRAME, layoutMode=VERTICAL)
    │   ├── SizeOptionGroup (FRAME, layoutMode=VERTICAL)
    │   │   └── RadioOption (GROUP) x7
    │   ├── PaperOptionGroup (FRAME)
    │   │   └── SelectDropdown (RECTANGLE + TEXT)
    │   ├── PrintOptionGroup (FRAME, layoutMode=HORIZONTAL)
    │   │   └── RadioOption (GROUP) x2
    │   ├── QuantityInput (FRAME, layoutMode=HORIZONTAL)
    │   │   ├── Label (TEXT)
    │   │   └── Input (RECTANGLE)
    │   ├── CornerOptionGroup (FRAME, layoutMode=HORIZONTAL)
    │   │   └── RadioOption (GROUP) x2
    │   └── OshiOptionGroup (FRAME, layoutMode=HORIZONTAL)
    │       └── RadioOption (GROUP) x4
    └── ActionButtons (FRAME, layoutMode=HORIZONTAL)
        ├── AddToCartButton (RECTANGLE + TEXT)
        └── BuyNowButton (RECTANGLE + TEXT)
```

### 4.6 섹션 타입 정의 (REQ-010, REQ-011, REQ-012)

실제 Figma 파일 분석 결과 기반의 섹션 타입 TypeScript 정의:

```typescript
/**
 * 섹션 타입 정의 (src/types/section.types.ts)
 * 실제 Figma 파일 분석 결과 기반
 */

// 기능적 분류 타입
export type FunctionalSectionType =
  | 'paper-option'    // 종이 옵션 (opt_* 패턴)
  | 'layout-section'  // 레이아웃 섹션 (SECTION 노드)
  | 'content-group'   // 콘텐츠 그룹 (GROUP 노드)
  | 'navigation'      // 내비게이션
  | 'product-info'    // 상품 정보
  | 'other';

// Figma 노드 타입
export type FigmaNodeType =
  | 'SECTION'
  | 'FRAME'
  | 'GROUP'
  | 'COMPONENT'
  | 'INSTANCE'
  | 'RECTANGLE'
  | 'TEXT'
  | 'VECTOR';

// 네이밍 패턴 타입
export type NamingPattern =
  | 'paper-option'   // opt_* 패턴
  | 'numbered-group' // Group 123 패턴
  | 'descriptive'    // 의미 있는 이름
  | 'unnamed';       // 기본 이름

// 섹션 패턴 추출 결과
export interface SectionPattern {
  type: FunctionalSectionType;
  subtype?: string;
  confidence: 'high' | 'medium' | 'low';
}

// 섹션 분류 결과
export interface SectionClassification {
  figmaType: FigmaNodeType;
  namingPattern: NamingPattern;
  functionalType: FunctionalSectionType;
  confidence: 'high' | 'medium' | 'low';
  metadata: {
    originalName: string;
    nodeId: string;
    pageName: string;
  };
}

// 섹션 패턴 추출 함수
export function extractSectionPattern(
  nodeName: string,
  nodeType: FigmaNodeType
): SectionPattern {
  const name = nodeName.toLowerCase().trim();

  // 네이밍 패턴 기반 분류
  if (name.startsWith('opt_')) {
    return {
      type: 'paper-option',
      subtype: nodeName.substring(4), // opt_ 이후 부분
      confidence: 'high'
    };
  }

  if (name.includes('section') || name.includes('섹션')) {
    return {
      type: 'layout-section',
      confidence: 'medium'
    };
  }

  if (name.includes('navigation') || name.includes('내비게이션')) {
    return {
      type: 'navigation',
      confidence: 'high'
    };
  }

  if (name.includes('product') || name.includes('상품')) {
    return {
      type: 'product-info',
      confidence: 'medium'
    };
  }

  // Figma 노드 타입 기반 분류
  if (nodeType === 'SECTION') {
    return {
      type: 'layout-section',
      confidence: 'high'
    };
  }

  if (nodeType === 'GROUP') {
    // Numbered group 패턴 체크
    if (/^group\s+\d+$/i.test(name)) {
      return {
        type: 'content-group',
        confidence: 'low'
      };
    }
  }

  return {
    type: 'other',
    confidence: 'low'
  };
}

// 섹션 분류 함수
export function classifySection(
  nodeName: string,
  nodeId: string,
  nodeType: FigmaNodeType,
  pageName: string
): SectionClassification {
  const pattern = extractSectionPattern(nodeName, nodeType);

  // 네이밍 패턴 결정
  let namingPattern: NamingPattern;
  const nameLower = nodeName.toLowerCase().trim();

  if (nameLower.startsWith('opt_')) {
    namingPattern = 'paper-option';
  } else if (/^group\s+\d+$/i.test(nameLower)) {
    namingPattern = 'numbered-group';
  } else if (nameLower === '' || nameLower === 'group' || nameLower.startsWith('group ')) {
    namingPattern = 'unnamed';
  } else {
    namingPattern = 'descriptive';
  }

  return {
    figmaType: nodeType,
    namingPattern,
    functionalType: pattern.type,
    confidence: pattern.confidence,
    metadata: {
      originalName: nodeName,
      nodeId,
      pageName
    }
  };
}

// Figma 페이지별 섹션 통계 (실제 분석 결과)
export const FIGMA_PAGE_STATS = {
  design: {
    name: 'Design',
    sectionNodes: 47,
    containerNodes: 487,
    totalNodes: 3701
  },
  detailPage: {
    name: 'Detail Page',
    sectionNodes: 556,
    containerNodes: 865,
    totalNodes: 8209
  },
  option: {
    name: 'option',
    sectionNodes: 182,
    containerNodes: 659,
    totalNodes: 6314
  },
  concept: {
    name: 'Concept',
    sectionNodes: 16,
    containerNodes: 1,
    totalNodes: 311
  }
} as const;

// 섹션 타입별 매핑 상수 (위젯 매핑과 연동)
export const SECTION_TYPE_MAPPING: Record<FunctionalSectionType, string[]> = {
  'paper-option': ['opt_*'], // 종이 옵션 패턴
  'layout-section': ['SECTION'], // Figma 섹션 노드
  'content-group': ['GROUP'], // 일반 그룹
  'navigation': ['breadcrumb', 'pagination'], // 내비게이션
  'product-info': ['product_title', 'price', 'sku'], // 상품 정보
  'other': [] // 기타
};
```

## 5. 제약사항

- CSS Grid 시스템: Woodmart 테마의 12열 그리드 기준으로 계산
- 좌표 단위: 모든 좌표는 px 단위 (Figma 기본 단위)
- 이미지 비율: 메인 이미지는 1:1 비율 유지 필요
- 반응형: 3개 브레이크포인트별 좌표 계산 필요
- 옵션 변화: 일부 상품은 옵션 구조가 다를 수 있음 (fallback 처리 필요)

## 6. 위험 요소

- HTML 구조가 Woodmart 테마 버전에 따라 달라질 수 있음
- 동적 높이 요소(옵션 개수에 따른 높이 변화) 처리 필요
- JavaScript로 렌더링되는 요소는 HTML만으로는 추출 불가능
- 반응형 브레이크포인트가 테마 설정에 따라 다를 수 있음

## 7. 산출물

### 7.1 소스 코드 파일

**분석기(Analyzer)**
```
src/analyzer/
├── layout-analyzer.ts       # 레이아웃 분석기 메인
├── coordinate-calculator.ts # 좌표 계산 로직
└── hierarchy-builder.ts     # Figma 노드 계층 구조 빌더
```

**매퍼(Mapper)**
```
src/mapper/
├── layout-mapper.ts           # LayoutSpec → FigmaNodeSpec 변환
├── figma-widget-mapper.ts     # 위젯 매퍼 클래스 (REQ-007)
├── style-mapper.ts            # 스타일 매핑
└── data-mapper.ts             # 데이터 매핑
```

**타입(Types)**
```
src/types/
├── figma-mapping.types.ts     # Figma 매핑 타입 (REQ-007, REQ-008, REQ-009)
└── layout.types.ts            # 레이아웃 타입
```

### 7.2 명세 파일

```
src/specs/
├── layout-spec.ts               # 메인 섹션 배치 명세 상수
├── figma-widget-mapping.ts      # Elementor 위젯 매핑 테이블 (REQ-007)
└── html-to-figma-mapping.ts     # CSS 선택자 → Figma 노드 매핑
```

### 7.3 와이어프레임

```
docs/wireframes/
└── main-section-wireframe.html  # 레이아웃 시각화
```

### 7.4 문서

```
docs/
└── layout-analysis-report.md   # 분석 결과 검증 리포트
```

## 8. 참조 (구현 파일)

### 8.1 분석 보고서

- **FINAL_SECTION_ANALYSIS_REPORT.md** (2026-02-03)
  - 위치: `.moai/specs/SPEC-FIGMA-005/FINAL_SECTION_ANALYSIS_REPORT.md`
  - 내용: 섹션 타입 실제 존재 여부 확인, 레거시 타입 제거 이유, 실제 Figma 패턴 분석

### 8.2 관련 SPEC

- SPEC-FIGMA-001: Figma 디자인 구조 분석
- SPEC-FIGMA-002: HTML 콘텐츠 추출 엔진
- SPEC-FIGMA-003: 데이터 매핑 및 변환 계층
- SPEC-FIGMA-004: Figma 상세페이지 자동 생성 (2026-02-03 섹션 타입 수정 완료)

### 8.2 구현 파일

**타입 정의**
- `src/types/figma-mapping.types.ts`: Figma 매핑 타입 정의 (REQ-007, REQ-008, REQ-009)
  - FigmaNodeType, LayoutMode, PrimaryAxisAlignItems, CounterAxisAlignItems
  - SizingMode, CssStyleDeclaration, CssToFigmaMapping
  - WidgetIdentifier, LayoutSpec, StyleSpec, WidgetMappingResult
  - FigmaWidgetMappingResult, WidgetMappingOptions
- `src/database/types.ts`: DB 스키마 타입 정의 (REQ-013)
  - SectionClassification, PageTypeCode, FunctionalSectionTypeCode
  - ProductCategory, ProductCategoryGroupCode
  - ContentType, Category, Subtype, SectionPattern, FigmaSection
  - DesignDetailMapping, PipelineRun, PipelineCheckpoint

**서비스**
- `src/database/services/section-classifier.ts`: 4레벨 섹션 분류 서비스 (REQ-012-1, REQ-013)
  - SectionClassifier 클래스
  - classifyNode(), classifyNodes(), getStatistics(), filterClassifications()
  - detectPageType(), detectFunctionalType(), detectProductCategory(), detectContentType()
  - 신뢰도 기반 분류 및 필터링

**위젯 매핑 명세**
- `src/specs/figma-widget-mapping.ts`: 위젯 매핑 테이블 (REQ-007, REQ-008, REQ-009)
  - ELEMENTOR_WIDGET_MAPPING: 전체 위젯 매핑 상수
  - CSS_DISPLAY_TO_LAYOUT_MODE: Display → LayoutMode 변환
  - CSS_FLEX_DIRECTION_TO_LAYOUT_MODE: FlexDirection → LayoutMode 변환
  - CSS_JUSTIFY_CONTENT_TO_PRIMARY_AXIS: JustifyContent → PrimaryAxisAlignItems 변환
  - CSS_ALIGN_ITEMS_TO_COUNTER_AXIS: AlignItems → CounterAxisAlignItems 변환
  - WOODMART_GRID_SYSTEM: 12열 그리드 시스템 상수
  - calculateGridColumnWidth(): 열 너비 계산 함수
  - calculateGridOffset(): 오프셋 계산 함수
  - DEFAULT_STYLE_GUIDE: 기본 스타일 가이드

**위젯 매퍼 구현**
- `src/mapper/figma-widget-mapper.ts`: 위젯 매퍼 클래스 (REQ-007, REQ-008, REQ-009)
  - ElementorWidgetMapper: 위젯 매핑 메인 클래스
  - mapWidget(): 위젯 → Figma 노드 매핑
  - mapLayout(): CSS → Figma 레이아웃 매핑
  - mapStyle(): CSS → Figma 스타일 매핑
  - buildFigmaNode(): Figma 노드 빌더

**HTML 구조 분석**
- `src/parser/html-structure-analyzer.ts`: HTML 구조 분석기 (REQ-007)
  - 위젯 유형 식별
  - 위젯 속성 추출
  - 계층 구조 분석

**스타일 매퍼**
- `src/mapper/style-mapper.ts`: 스타일 매핑 구현 (REQ-009)
  - CSS 속성 파싱
  - 색상 변환
  - 타이포그래피 매핑
