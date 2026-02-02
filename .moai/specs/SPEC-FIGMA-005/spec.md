# SPEC-FIGMA-005: 메인 섹션 레이아웃 분석 및 Figma 배치 명세

## 메타데이터

- SPEC ID: SPEC-FIGMA-005
- 생성일: 2026-02-02
- 수정일: 2026-02-02
- 상태: 초안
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

### 4.2 레이아웃 좌표 계산 기준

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

```
src/analyzer/
├── layout-analyzer.ts       # 레이아웃 분석기 메인
├── coordinate-calculator.ts # 좌표 계산 로직
└── hierarchy-builder.ts     # Figma 노드 계층 구조 빌더

src/mapper/
├── layout-mapper.ts         # LayoutSpec → FigmaNodeSpec 변환
└── types.ts                 # LayoutSpec 타입 추가
```

### 7.2 명세 파일

```
src/specs/
├── layout-spec.ts           # 메인 섹션 배치 명세 상수
└── html-to-figma-mapping.ts # CSS 선택자 → Figma 노드 매핑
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
