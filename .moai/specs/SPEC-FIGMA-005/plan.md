# SPEC-FIGMA-005: 구현 계획 (수정본)

## 메타데이터

- SPEC ID: SPEC-FIGMA-005
- 작성일: 2026-02-02
- 수정일: 2026-02-02
- 담당 에이전트: manager-strategy
- 의존성: SPEC-FIGMA-001 (Figma 구조), SPEC-FIGMA-002 (HTML 파서)

## 1. 수정 사항 요약

### 기존 계획의 문제점
- React 컴포넌트 구현에 초점을 둠 (프로젝트 본질과 맞지 않음)
- HTML → Figma 변환 파이프라인의 맥락을 고려하지 않음

### 수정된 방향성
- HTML 레이아웃 분석 및 좌표 계산
- Figma 배치 명세 생성
- 와이어프레임 시각화
- Mapper 모듈에서 사용할 명세 데이터 정의

## 2. 워크플로우 이해

```
Figma URL → HTML 다운로드 → HTML 파싱 → 레이아웃 분석 → Figma 배치 명세 → Mapper → Figma 플러그인
```

### 각 단계의 역할
1. **HTML 다운로드**: Figma 파일에서 URL 목록 추출 후 HTML 저장
2. **HTML 파싱**: Cheerio로 DOM 파싱, 상품 데이터 추출
3. **레이아웃 분석**: CSS 선택자, 좌표, 크기 정보 추출 (이 SPEC의 핵심)
4. **Figma 배치 명세**: 좌표, 계층 구조, 스타일 명세 생성
5. **Mapper**: 명세를 FigmaPageData로 변환
6. **Figma 플러그인**: WebSocket으로 Figma 노드 생성

## 3. 마일스톤 (우선순위별)

### 1차 목표 (Primary Goal) - 레이아웃 분석
- HTML 구조 분석 및 매핑 테이블 생성
- CSS 선택자 → Figma 노드 타입 매핑
- 레이아웃 좌표 계산 (x, y, width, height)

### 2차 목표 (Secondary Goal) - 배치 명세
- Figma 노드 계층 구조 정의
- 각 요소의 스타일 속성 추출
- layout-spec.json 명세 파일 생성

### 3차 목표 (Final Goal) - 시각화 및 검증
- 와이어프레임 HTML 생성
- 분석 결과 검증
- 문서화

## 4. 기술적 접근

### 4.1 기술 스택
- **HTML 파싱**: Cheerio 1.1.2 (이미 사용 중)
- **좌표 계산**: CSS Grid 기반 계산 로직
- **타입 정의**: TypeScript 5.5+ (기존 mapper/types.ts 확장)
- **검증**: Zod 3.24.2 (기존 스키마 확장)

### 4.2 추가할 파일 구조

```
src/
├── analyzer/
│   ├── layout-analyzer.ts      # [신규] 레이아웃 분석기
│   ├── coordinate-calculator.ts # [신규] 좌표 계산기
│   └── hierarchy-builder.ts    # [신규] 계층 구조 빌더
├── mapper/
│   ├── layout-mapper.ts        # [신규] 레이아웃 → Figma 매핑
│   └── types.ts                # [수정] LayoutSpec 타입 추가
└── specs/
    └── layout-spec.json         # [신규] 배치 명석 출력
```

## 5. 상세 작업 항목 (Task Decomposition)

### Task 1: HTML 구조 분석 및 매핑 테이블 생성
**Requirement Mapping**: REQ-001, REQ-002

**작업 내용**:
- `product_14529_20260126_231614.html` 분석
- CSS 선택자 추출: `.wd-grid-col`, `nav.woocommerce-breadcrumb`, `h1.product_title`, `p.price`
- 각 요소의 크기, 간격, 위치 정보 추출
- HTML → Figma 매핑 테이블 생성

**출력물**:
```typescript
// html-to-figma-mapping.ts
interface HtmlToFigmaMapping {
  cssSelector: string;
  figmaNodeType: 'FRAME' | 'TEXT' | 'RECTANGLE' | 'GROUP';
  description: string;
  defaultStyles?: Partial<FigmaNodeSpec>;
}

const MAIN_SECTION_MAPPING: HtmlToFigmaMapping[] = [
  {
    cssSelector: '.wd-grid-col', // 왼쪽 열 (이미지 갤러리)
    figmaNodeType: 'FRAME',
    description: '이미지 갤러리 컨테이너',
  },
  {
    cssSelector: '.summary.entry-summary', // 오른쪽 열 (상품 상세)
    figmaNodeType: 'FRAME',
    description: '상품 상세 정보 컨테이너',
  },
  // ... 더 많은 매핑
];
```

### Task 2: 레이아웃 좌표 계산
**Requirement Mapping**: REQ-001, REQ-006

**작업 내용**:
- 2열 그리드 레이아웃 기준 좌표 계산
- Woodmart 테마의 12열 Grid 기반 계산
- Desktop, Tablet, Mobile 반응형 좌표

**출력물**:
```typescript
// coordinate-calculator.ts
interface LayoutCoordinates {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface GridLayout {
  columns: number;      // 12열 기준
  gap: number;          // 요소 간 간격 (px)
  padding: PaddingSpec; // 컨테이너 패딩
}

function calculateMainSectionLayout(breakpoint: 'desktop' | 'tablet' | 'mobile'): {
  leftColumn: LayoutCoordinates;
  rightColumn: LayoutCoordinates;
} {
  // Desktop: 각 열 6/12 = 50%
  // Container width 1200px, gap 30px, padding 40px
  // Left: x=40, width=565px
  // Right: x=635, width=565px
}
```

### Task 3: Figma 노드 계층 구조 정의
**Requirement Mapping**: REQ-003, REQ-004, REQ-005

**작업 내용**:
- MainSection → ImageGallery + ProductDetails
- ProductDetails → Breadcrumb + TitleSection + ProductOptionsForm
- ProductOptionsForm → 개별 옵션 그룹 (Size, Paper, Print, Quantity, Corner, Oshi)

**출력물**:
```typescript
// hierarchy-builder.ts
interface NodeHierarchy {
  name: string;
  type: 'FRAME' | 'TEXT' | 'RECTANGLE' | 'GROUP';
  children?: NodeHierarchy[];
  selector?: string; // HTML CSS 선택자
}

const MAIN_SECTION_HIERARCHY: NodeHierarchy = {
  name: 'MainSection',
  type: 'FRAME',
  children: [
    {
      name: 'ImageGallery',
      type: 'FRAME',
      selector: '.wd-product-gallery',
      children: [
        { name: 'MainImagePreview', type: 'RECTANGLE' },
        { name: 'ThumbnailGrid', type: 'FRAME' },
        { name: 'NavigationArrows', type: 'GROUP' },
      ],
    },
    {
      name: 'ProductDetails',
      type: 'FRAME',
      selector: '.summary.entry-summary',
      children: [
        { name: 'Breadcrumb', type: 'TEXT', selector: 'nav.woocommerce-breadcrumb' },
        { name: 'TitleSection', type: 'FRAME', children: [
          { name: 'Title', type: 'TEXT', selector: 'h1.product_title' },
          { name: 'Price', type: 'TEXT', selector: 'p.price' },
        ]},
        { name: 'ProductOptionsForm', type: 'FRAME', children: [
          // 옵션 그룹들...
        ]},
      ],
    },
  ],
};
```

### Task 4: 와이어프레임 생성
**Requirement Mapping**: 모든 REQ

**작업 내용**:
- 분석된 레이아웃을 시각화한 HTML 생성
- CSS로 2열 그리드 레이아웃 표현
- 각 영역에 라벨과 크기 정보 표시

**출력물**:
- `premium-postcard-wireframe.html` 업데이트
- 혹은 `main-section-wireframe.html` 새로 생성

### Task 5: Figma 배치 명세 작성
**Requirement Mapping**: 모든 REQ

**작업 내용**:
- Mapper에서 사용할 배치 명세 작성
- layout-spec.json 혹은 TypeScript 상수 파일
- 각 요소의 위치, 크기, 스타일, 계층 정보 포함

**출력물**:
```typescript
// layout-spec.ts
export const MAIN_SECTION_LAYOUT_SPEC = {
  // 컨테이너 정보
  container: {
    width: 1200,
    layout: 'grid-12-columns',
    gap: 30,
    padding: { top: 40, right: 40, bottom: 40, left: 40 },
  },

  // 왼쪽 열 (이미지 갤러리)
  leftColumn: {
    gridColumns: 6,
    width: 565,
    x: 40,
    children: [
      {
        name: 'MainImagePreview',
        type: 'RECTANGLE',
        width: 400,
        height: 400,
        cornerRadius: 0,
      },
      {
        name: 'ThumbnailGrid',
        type: 'FRAME',
        layoutMode: 'HORIZONTAL',
        width: 400,
        height: 148,
        itemCount: 4,
        itemWidth: 74,
        itemHeight: 74,
        gap: 8,
      },
    ],
  },

  // 오른쪽 열 (상품 상세)
  rightColumn: {
    gridColumns: 6,
    width: 565,
    x: 635,
    children: [
      // ... 상세 구조
    ],
  },

  // 반응형 정의
  responsive: {
    desktop: { minWidth: 1024, columns: 2 },
    tablet: { minWidth: 768, maxWidth: 1023, columns: 2, gap: 20 },
    mobile: { maxWidth: 767, columns: 1 },
  },
} as const;
```

### Task 6: 검증 및 문서화
**Requirement Mapping**: 모든 REQ

**작업 내용**:
- 실제 HTML과 분석 결과 비교 검증
- 와이어프레임이 실제 레이아웃과 일치하는지 확인
- 명세가 Mapper에서 사용 가능한 형태인지 확인

**출력물**:
- 검증 리포트 (Markdown)
- 개선 필요 사항 목록

## 6. 데이터 모델 확장

### mapper/types.ts에 추가할 타입

```typescript
/**
 * 레이아웃 배치 명세
 * HTML → Figma 변환 시 사용하는 배치 정보
 */
export interface LayoutSpec {
  container: ContainerSpec;
  columns: ColumnSpec[];
  responsive: ResponsiveSpec;
  styles?: Record<string, Partial<FigmaNodeSpec>>;
}

export interface ContainerSpec {
  width: number;
  layout: 'grid-12-columns' | 'flex';
  gap: number;
  padding: PaddingSpec;
}

export interface ColumnSpec {
  name: string;
  gridColumns: number; // 12열 중 몇 열 차지
  width: number;
  x: number;
  selector?: string; // HTML CSS 선택자
  children: LayoutItemSpec[];
}

export interface LayoutItemSpec {
  name: string;
  type: 'FRAME' | 'TEXT' | 'RECTANGLE' | 'GROUP';
  selector?: string;
  width?: number;
  height?: number;
  x?: number;
  y?: number;
  children?: LayoutItemSpec[];
  defaultStyles?: Partial<FigmaNodeSpec>;
}

export interface ResponsiveSpec {
  desktop: BreakpointSpec;
  tablet?: BreakpointSpec;
  mobile: BreakpointSpec;
}

export interface BreakpointSpec {
  minWidth?: number;
  maxWidth?: number;
  columns: number;
  gap: number;
}

/**
 * Zod 스키마: LayoutSpec
 */
export const LayoutSpecSchema: z.ZodType<LayoutSpec> = z.lazy(() =>
  z.object({
    container: z.object({
      width: z.number().positive(),
      layout: z.enum(['grid-12-columns', 'flex']),
      gap: z.number().min(0),
      padding: PaddingSpecSchema,
    }),
    columns: z.array(
      z.object({
        name: z.string(),
        gridColumns: z.number().int().positive(),
        width: z.number().positive(),
        x: z.number().min(0),
        selector: z.string().optional(),
        children: z.array(z.lazy(() => LayoutItemSpecSchema)),
      })
    ),
    responsive: z.object({
      desktop: z.object({
        minWidth: z.number().optional(),
        maxWidth: z.number().optional(),
        columns: z.number().int().positive(),
        gap: z.number().min(0),
      }),
      tablet: z.object({
        minWidth: z.number().optional(),
        maxWidth: z.number().optional(),
        columns: z.number().int().positive(),
        gap: z.number().min(0),
      }).optional(),
      mobile: z.object({
        minWidth: z.number().optional(),
        maxWidth: z.number().optional(),
        columns: z.number().int().positive(),
        gap: z.number().min(0),
      }),
    }),
    styles: z.record(z.unknown()).optional(),
  })
);

const LayoutItemSpecSchema: z.ZodType<LayoutItemSpec> = z.lazy(() =>
  z.object({
    name: z.string(),
    type: z.enum(['FRAME', 'TEXT', 'RECTANGLE', 'GROUP']),
    selector: z.string().optional(),
    width: z.number().positive().optional(),
    height: z.number().positive().optional(),
    x: z.number().min(0).optional(),
    y: z.number().min(0).optional(),
    children: z.array(z.lazy(() => LayoutItemSpecSchema)).optional(),
    defaultStyles: z.unknown().optional(),
  })
);
```

## 7. 위험 요소 및 대응 계획

### 7.1 Woodmart 테마 버전 차이
**위험**: 테마 버전에 따라 HTML 구조가 다를 수 있음

**대응**:
- 다수 HTML 파일 샘플 분석 (product_14529 외 최소 5개)
- 공통 패턴과 차이점 문서화
- Fallback 로직 고려

### 7.2 CSS Grid 계산 복잡도
**위험**: 12열 Grid 기반 계산이 복잡할 수 있음

**대응**:
- 단위 테스트로 계산 로직 검증
- 계산기 함수 모듈화
- 다양한 브레이크포인트 테스트

### 7.3 반응형 레이아웃 변화
**위험**: 모바일에서 레이아웃이 크게 변함

**대응**:
- 각 브레이크포인트별 명세 정의
- 계층 구조 변화 문서화
- 와이어프레임에 모든 브레이크포인트 표시

## 8. 테스트 전략

### 8.1 단위 테스트
- 좌표 계산 함수 테스트
- 계층 구조 빌더 테스트
- LayoutSpec Zod 검증 테스트

### 8.2 통합 테스트
- HTML → LayoutSpec 변환 테스트
- LayoutSpec → FigmaNodeSpec 변환 테스트

### 8.3 시각적 검증
- 와이어프레임과 실제 HTML 비교
- Figma 미리보기와 비교

## 9. 상세 작업 분해 (Task Decomposition)

최종 작업 분석 결과 10개의 태스크로 분해되었습니다.

### TASK-001: Figma 디자인 구조 분석 및 검증

**Priority**: HIGH | **Effort**: MEDIUM | **Dependencies**: 없음

**Description**: 제공된 Figma URL의 "design" 페이지를 분석하여 실제 디자인 구조를 확인하고 HTML 분석 결과와 비교 검증합니다.

**Acceptance Criteria**:
- [ ] Figma "design" 페이지의 노드 계층 구조 문서화 완료
- [ ] 주요 요소별 위치, 크기, 스타일 정보 추출
- [ ] HTML 분석 결과와의 차이점 식별 및 문서화
- [ ] Figma 디자인 분석 리포트 작성 (`.moai/reports/figma-design-analysis-{DATE}.md`)

**Figma URL**: `https://www.figma.com/design/puUKhQjudeJB8K5CVK5OhU/huni_product_option--dev2-?node-id=0-1&t=JNKAWBW1PbLDRv5f-1`

---

### TASK-002: 기존 레이아웃 분석 모듈 통합 검증

**Priority**: HIGH | **Effort**: MEDIUM | **Dependencies**: TASK-001

**Description**: layout-analyzer.ts, coordinate-calculator.ts, hierarchy-builder.ts 모듈의 기능을 검증하고 상호 연동이 정상 작동하는지 확인합니다.

**Acceptance Criteria**:
- [ ] layout-analyzer.ts가 모든 CSS 선택자를 정확히 식별
- [ ] coordinate-calculator.ts가 정확한 좌표 계산 (오차 ±5px)
- [ ] hierarchy-builder.ts가 완전한 노드 계층 구조 생성
- [ ] 실제 HTML 파일(product_14529_20260126_231614.html) 분석 테스트 통과

---

### TASK-003: 레이아웃 분석 결과 검증 모듈 구현

**Priority**: HIGH | **Effort**: SMALL | **Dependencies**: TASK-002

**Description**: layout-validator.ts를 생성하여 레이아웃 분석 결과의 정확성을 검증합니다.

**Acceptance Criteria**:
- [ ] src/analyzer/layout-validator.ts 파일 생성
- [ ] CSS 선택자 유효성 검증 함수 구현
- [ ] 좌표 범위 검증 (음수, 컨테이너 범위 초과 등)
- [ ] 계층 구조 완전성 검증
- [ ] 단위 테스트 작성 및 통과 (85%+ 커버리지)

---

### TASK-004: HTML-Figma 레이아웃 비교 모듈 구현

**Priority**: MEDIUM | **Effort**: MEDIUM | **Dependencies**: TASK-001, TASK-002

**Description**: layout-comparator.ts를 생성하여 HTML 기반 레이아웃 분석 결과와 Figma 디자인 구조를 비교 분석합니다.

**Acceptance Criteria**:
- [ ] src/analyzer/layout-comparator.ts 파일 생성
- [ ] HTML vs Figma 요소 매핑 함수 구현
- [ ] 위치/크기/스타일 차이점 계산 함수 구현
- [ ] 일치율 계산 및 리포트 생성 기능 구현

---

### TASK-005: 레이아웃 와이어프레임 생성 모듈 구현

**Priority**: MEDIUM | **Effort**: MEDIUM | **Dependencies**: TASK-002, TASK-003

**Description**: wireframe-generator.ts를 생성하여 분석된 레이아웃 정보를 기반으로 시각적 와이어프레임 HTML을 생성합니다.

**Acceptance Criteria**:
- [ ] src/analyzer/wireframe-generator.ts 파일 생성
- [ ] 2열 그리드 레이아웃 HTML 생성 함수 구현
- [ ] 반응형 브레이크포인트별 와이어프레임 생성
- [ ] docs/wireframes/main-section-wireframe.html 생성/업데이트

---

### TASK-006: Mapper 연동을 위한 타입 정의 확장

**Priority**: HIGH | **Effort**: SMALL | **Dependencies**: TASK-002

**Description**: src/mapper/types.ts에 LayoutSpec 관련 타입을 추가하여 레이아웃 분석 결과가 Mapper에서 사용될 수 있도록 합니다.

**Acceptance Criteria**:
- [ ] src/mapper/types.ts에 LayoutSpec 인터페이스 추가
- [ ] LayoutSpec → FigmaNodeSpec 변환 타입 정의
- [ ] Zod 스키마 검증 함수 추가
- [ ] 기존 FigmaNodeSpec 타입과의 호환성 검증

---

### TASK-007: LayoutSpec → FigmaNodeSpec 변환 모듈 구현

**Priority**: HIGH | **Effort**: MEDIUM | **Dependencies**: TASK-006

**Description**: layout-mapper.ts를 생성하여 LayoutSpec을 FigmaPageData의 FigmaNodeSpec으로 변환하는 기능을 구현합니다.

**Acceptance Criteria**:
- [ ] src/mapper/layout-mapper.ts 파일 생성
- [ ] LayoutSpec → FigmaNodeSpec 변환 함수 구현
- [ ] 계층 구조 변환 로직 구현
- [ ] 단위 테스트 작성 및 통과

---

### TASK-008: 통합 레이아웃 분석 파이프라인 구현

**Priority**: MEDIUM | **Effort**: MEDIUM | **Dependencies**: TASK-003, TASK-004, TASK-005, TASK-007

**Description**: layout-analyzer-pipeline.ts를 생성하여 HTML 입력부터 LayoutSpec 출력까지의 전체 파이프라인을 통합 관리합니다.

**Acceptance Criteria**:
- [ ] src/analyzer/layout-analyzer-pipeline.ts 파일 생성
- [ ] HTML → LayoutAnalysis → Coordinate → Hierarchy → LayoutSpec 파이프라인 구현
- [ ] 각 단계별 검증 및 에러 처리
- [ ] 진행 상황 로깅 기능

---

### TASK-009: 반응형 좌표 계산 정확성 검증

**Priority**: MEDIUM | **Effort**: MEDIUM | **Dependencies**: TASK-001, TASK-002

**Description**: Desktop/Tablet/Mobile 각 브레이크포인트에서의 좌표 계산이 정확한지 검증합니다.

**Acceptance Criteria**:
- [ ] Desktop (>=1024px) 좌표 계산 검증 완료
- [ ] Tablet (768px-1023px) 좌표 계산 검증 완료
- [ ] Mobile (<768px) 좌표 계산 검증 완료
- [ ] Figma 디자인과의 좌표 일치율 95% 이상

---

### TASK-010: 최종 문서화 및 검증 리포트 작성

**Priority**: LOW | **Effort**: SMALL | **Dependencies**: TASK-008, TASK-009

**Description**: 모든 구현 작업이 완료된 후 최종 검증 리포트를 작성합니다.

**Acceptance Criteria**:
- [ ] docs/layout-analysis-report.md 최종 리포트 작성
- [ ] 모든 REQ 충족 여부 확인
- [ ] Figma vs HTML 분석 결과 비교표 작성
- [ ] README 업데이트

---

## 10. 구현 순서

태스크 의존성 그래프:

```
TASK-001 (Figma 분석)
    ↓
TASK-002 (기존 모듈 통합) ──────┐
    ↓                          │
TASK-003 (검증 모듈)            │
    ↓                          │
TASK-004 (비교 모듈) ←──────────┘
    ↓
TASK-005 (와이어프레임) ───────┐
    ↓                          │
TASK-006 (타입 정의)           │
    ↓                          │
TASK-007 (LayoutMapper)        │
    ↓                          │
TASK-008 (파이프라인) ←────────┘
    ↓
TASK-009 (반응형 검증) ←────── TASK-001
    ↓
TASK-010 (문서화)
```

실행 순서:
1. TASK-001 → TASK-002 → TASK-003 → TASK-004
2. 병렬 실행 가능: TASK-005, TASK-006
3. TASK-006 → TASK-007
4. TASK-003 + TASK-004 + TASK-005 + TASK-007 → TASK-008
5. TASK-001 + TASK-002 → TASK-009 (TASK-008과 병렬 가능)
6. TASK-008 + TASK-009 → TASK-010

## 10. 성공 기준

- [ ] HTML 구조가 완전히 매핑됨 (모든 CSS 선택자 식별)
- [ ] 2열 그리드 레이아웃 좌표가 정확히 계산됨
- [ ] Figma 노드 계층 구조가 정의됨
- [ ] 와이어프레임이 실제 레이아웃을 정확히 반영함
- [ ] layout-spec.json이 Mapper에서 사용 가능한 형태임
- [ ] 검증 리포트가 작성됨
