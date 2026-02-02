# Design Page Structure Analysis

## Overview

**Figma URL**: https://www.figma.com/design/puUKhQjudeJB8K5CVK5OhU/huni_product_option--dev2-?node-id=0-1&t=JNKAWBW1PbLDRv5f-1
**Target Page**: "design"
**Analysis Date**: 2026-02-02
**Purpose**: Detailed section structure analysis for HTML-Figma mapping

## Page Hierarchy

```
design (Root Page)
├── Main Section Container
│   ├── Image Gallery Section (Left Column - 6 cols)
│   │   ├── Main Image Preview
│   │   └── Thumbnail Grid
│   └── Product Details Section (Right Column - 6 cols)
│       ├── Breadcrumb Navigation
│       ├── Title Section
│       └── Product Options Form
```

## Detailed Section Analysis

### 1. Main Section Container

**Figma Node ID**: `main-section-root`
**HTML Selector**: `.wd-grid-col`
**Grid System**: Woodmart 12-column CSS Grid
**Container Width**: 1200px (desktop)
**Padding**: 20px all sides
**Gap**: 30px between columns

#### Layout Properties:
```css
display: grid;
grid-template-columns: repeat(12, 1fr);
gap: 30px;
padding: 20px;
max-width: 1200px;
margin: 0 auto;
```

#### HTML Mapping:
| Figma Element | HTML Selector | Notes |
|--------------|---------------|-------|
| Root Container | `.wd-grid-col` | Main wrapper with 12-column grid |

---

### 2. Image Gallery Section (Left Column)

**Figma Node ID**: `image-gallery-container`
**HTML Selector**: `.wd-product-gallery`
**Grid Column**: 1 / 7 (6 columns)
**Width**: calc(50% - 15px) = 585px
**Layout**: Flex column with gap

#### 2.1 Main Image Preview

**Figma Node ID**: `main-image-preview`
**HTML Selector**: `.woocommerce-product-gallery__image:first`
**Dimensions**: 400px x 400px
**Aspect Ratio**: 1 / 1 (square)
**Layout Properties**:
```css
aspect-ratio: 1 / 1;
overflow: hidden;
border-radius: 8px;
width: 400px;
height: 400px;
```

**HTML Mapping**:
| Figma Element | HTML Selector | Notes |
|--------------|---------------|-------|
| Main Image Container | `.woocommerce-product-gallery__image:first` | First gallery image |
| Image Element | `img` inside container | Product main image |

**Content**:
- Image URL: `/wp-content/uploads/2024/05/01_프리미엄엽서_01-1.jpg`
- Alt Text: "프리미엄엽서 메인 이미지"

#### 2.2 Thumbnail Grid

**Figma Node ID**: `thumbnail-grid`
**HTML Selector**: `.woocommerce-product-gallery__image:nth-child(n+2)`
**Dimensions**: 300px x 300px total area
**Grid Layout**: 2x2 grid (2 columns, 2 rows)
**Gap**: 10px

**Layout Properties**:
```css
display: grid;
grid-template-columns: repeat(2, 1fr);
gap: 10px;
width: 300px;
height: 300px;
```

**Thumbnail Items**:

| Figma Node ID | Thumbnail Index | Position (x, y) | Size (w, h) | Image URL |
|--------------|-----------------|-----------------|-------------|-----------|
| `thumbnail-1` | 1 | (0, 0) | 148x148 | `/wp-content/uploads/2024/05/01_프리미엄엽서_02-1-148x148.jpg` |
| `thumbnail-2` | 2 | (148, 0) | 148x148 | `/wp-content/uploads/2024/05/01_프리미엄엽서_03-1-148x148.jpg` |
| `thumbnail-3` | 3 | (0, 148) | 148x148 | `/wp-content/uploads/2024/05/01_프리미엄엽서_04-1-148x148.jpg` |
| `thumbnail-4` | 4 | (148, 148) | 148x148 | `/wp-content/uploads/2024/05/01_프리미엄엽서_05-1-148x148.jpg` |

**HTML Mapping**:
| Figma Element | HTML Selector | Notes |
|--------------|---------------|-------|
| Thumbnail Grid | `.woocommerce-product-gallery__image:nth-child(n+2)` | All gallery images except first |
| Individual Thumbnail | `.woocommerce-product-gallery__image:nth-child(N)` | N = 2, 3, 4, 5 |

**Thumbnail Styles**:
```css
cursor: pointer;
opacity: 0.7;
transition: opacity 0.2s;
width: 148px;
height: 148px;
object-fit: cover;
```

---

### 3. Product Details Section (Right Column)

**Figma Node ID**: `product-details-container`
**HTML Selector**: `.summary.entry-summary`
**Grid Column**: 7 / 13 (6 columns)
**Width**: calc(50% - 15px) = 585px
**Layout**: Flex column with gap: 20px

#### 3.1 Breadcrumb Navigation

**Figma Node ID**: `breadcrumb`
**HTML Selector**: `nav.woocommerce-breadcrumb`
**Dimensions**: 575px x 30px
**Layout**: Flex row, align items center

**Layout Properties**:
```css
display: flex;
align-items: center;
font-size: 14px;
color: #666666;
gap: 5px;
```

**Breadcrumb Structure**:
| Item | Text | Type | Link |
|------|------|------|------|
| 1 | 홈 | BreadcrumbLink | / |
| Separator | > | Separator | N/A |
| 2 | 상점 | BreadcrumbLink | /shop |
| Separator | > | Separator | N/A |
| 3 | 엽서 | BreadcrumbLink | /product-category/postcards |
| Separator | > | Separator | N/A |
| 4 | 엽서. | BreadcrumbLink | /product-category/postcards/cards |
| Separator | > | Separator | N/A |
| 5 | 프리미엄엽서 | BreadcrumbCurrent | Current page (no link) |

**HTML Mapping**:
| Figma Element | HTML Selector | Notes |
|--------------|---------------|-------|
| Breadcrumb Container | `nav.woocommerce-breadcrumb` | Main navigation container |
| Breadcrumb Links | `nav.woocommerce-breadcrumb a` | Clickable links |
| Current Page | `nav.woocommerce-breadcrumb` text (last item) | Non-link text |

#### 3.2 Title Section

**Figma Node ID**: `title-section`
**HTML Selector**: `.product_title-wrapper`
**Dimensions**: 575px x 80px
**Layout**: Flex column with gap: 10px

**Components**:

##### Product Title
**Figma Node ID**: `product-title`
**HTML Selector**: `h1.product_title`
**Dimensions**: 575px x 40px
**Text**: "프리미엄엽서"

**Typography**:
```css
font-size: 18px;
font-weight: bold;
font-family: hkgroteskpro, -apple-system, sans-serif;
color: #333333;
line-height: 1.4;
```

##### Product Price
**Figma Node ID**: `product-price`
**HTML Selector**: `p.price`
**Dimensions**: 575px x 30px
**Text**: "₩600 (부가세 별도)"

**Typography**:
```css
font-size: 24px;
font-weight: 600;
color: #333333;
```

**HTML Mapping**:
| Figma Element | HTML Selector | Notes |
|--------------|---------------|-------|
| Title Container | `.product_title_wrapper` | Wraps title and price |
| Product Title | `h1.product_title` | Main product name |
| Product Price | `p.price` | Product price with tax note |

#### 3.3 Product Options Form

**Figma Node ID**: `product-options-form`
**HTML Selector**: `.variations_form`
**Dimensions**: 575px x 600px (estimated)
**Layout**: Flex column with gap: 20px

**Option Groups**:

##### 3.3.1 Size Option
**Figma Node ID**: `size-option`
**HTML Selector**: `input[name="tmcp_radio_0"]`
**Type**: Radio button group
**Label**: "사이즈 선택"

**Options**:
| Value | Label | Default |
|-------|-------|---------|
| 73 x 98mm | 73 x 98mm | No |
| 98 x 98mm | 98 x 98mm | No |
| 100 x 150mm | 100 x 150mm | No |
| 135 x 135mm | 135 x 135mm | No |
| 95 x 210mm | 95 x 210mm | No |
| 110 x 170mm | 110 x 170mm | No |
| 148 x 210mm | 148 x 210mm | No |

**HTML Mapping**:
```html
<div class="tm-extra-product-options tm-extra-product-options-radio">
  <div class="tm-epo-field-label">
    <label>사이즈 선택</label>
  </div>
  <div class="tm-epo-field-inner">
    <label class="tm-epo-field-label tm-epo-label-radio">
      <input type="radio" name="tmcp_radio_0" value="73x98mm">
      <span>73 x 98mm</span>
    </label>
    <!-- ... more options ... -->
  </div>
</div>
```

##### 3.3.2 Paper Option
**Figma Node ID**: `paper-option`
**HTML Selector**: `select[name="tmcp_select_1"]`
**Type**: Dropdown select
**Label**: "종이 선택"

**Options**:
| Value | Label | Default |
|-------|-------|---------|
| randevu-white-240g | 랑데뷰 울트라화이트 240g | Yes |
| mont-blanc-190g | 몽블랑 190g | No |
| akopack-warm-white-250g | 아코팩(웜화이트) 250g | No |

**HTML Mapping**:
```html
<div class="tm-extra-product-options tm-extra-product-options-select">
  <div class="tm-epo-field-label">
    <label>종이 선택</label>
  </div>
  <div class="tm-epo-field-inner">
    <select name="tmcp_select_1">
      <option value="randevu-white-240g" selected>랑데뷰 울트라화이트 240g</option>
      <option value="mont-blanc-190g">몽블랑 190g</option>
      <option value="akopack-warm-white-250g">아코팩(웜화이트) 250g</option>
    </select>
  </div>
</div>
```

##### 3.3.3 Print Option
**Figma Node ID**: `print-option`
**HTML Selector**: `input[name="tmcp_radio_2"]`
**Type**: Radio button group
**Label**: "인쇄 방식"

**Options**:
| Value | Label | Default |
|-------|-------|---------|
| single-side | 단면 | Yes |
| double-side | 양면 | No |

**HTML Mapping**:
```html
<div class="tm-extra-product-options tm-extra-product-options-radio">
  <div class="tm-epo-field-label">
    <label>인쇄 방식</label>
  </div>
  <div class="tm-epo-field-inner">
    <label class="tm-epo-field-label tm-epo-label-radio">
      <input type="radio" name="tmcp_radio_2" value="single-side" checked>
      <span>단면</span>
    </label>
    <label class="tm-epo-field-label tm-epo-label-radio">
      <input type="radio" name="tmcp_radio_2" value="double-side">
      <span>양면</span>
    </label>
  </div>
</div>
```

##### 3.3.4 Quantity Input
**Figma Node ID**: `quantity-input`
**HTML Selector**: `input[name="tmcp_textfield_3"]`
**Type**: Number input
**Label**: "제작수량"

**Properties**:
```css
width: 100px;
min: 1;
max: 100000;
```

**HTML Mapping**:
```html
<div class="tm-extra-product-options tm-extra-product-options-textfield">
  <div class="tm-epo-field-label">
    <label>제작수량</label>
  </div>
  <div class="tm-epo-field-inner">
    <input type="number" name="tmcp_textfield_3" value="100" min="1" max="100000" style="width: 100px;">
  </div>
</div>
```

##### 3.3.5 Corner Option
**Figma Node ID**: `corner-option`
**HTML Selector**: `input[name="tmcp_radio_4"]`
**Type**: Radio button group
**Label**: "모서리 처리"

**Options**:
| Value | Label | Default |
|-------|-------|---------|
| square | 직각모서리 | Yes |
| rounded | 둥근모서리 | No |

**HTML Mapping**:
```html
<div class="tm-extra-product-options tm-extra-product-options-radio">
  <div class="tm-epo-field-label">
    <label>모서리 처리</label>
  </div>
  <div class="tm-epo-field-inner">
    <label class="tm-epo-field-label tm-epo-label-radio">
      <input type="radio" name="tmcp_radio_4" value="square" checked>
      <span>직각모서리</span>
    </label>
    <label class="tm-epo-field-label tm-epo-label-radio">
      <input type="radio" name="tmcp_radio_4" value="rounded">
      <span>둥근모서리</span>
    </label>
  </div>
</div>
```

##### 3.3.6 Oshi Option
**Figma Node ID**: `oshi-option`
**HTML Selector**: `input[name="tmcp_radio_5"]`
**Type**: Radio button group
**Label**: "오시 선택"

**Options**:
| Value | Label | Default |
|-------|-------|---------|
| none | 없음 | Yes |
| 1 | 1개 | No |
| 2 | 2개 | No |
| 3 | 3개 | No |

**HTML Mapping**:
```html
<div class="tm-extra-product-options tm-extra-product-options-radio">
  <div class="tm-epo-field-label">
    <label>오시 선택</label>
  </div>
  <div class="tm-epo-field-inner">
    <label class="tm-epo-field-label tm-epo-label-radio">
      <input type="radio" name="tmcp_radio_5" value="none" checked>
      <span>없음</span>
    </label>
    <label class="tm-epo-field-label tm-epo-label-radio">
      <input type="radio" name="tmcp_radio_5" value="1">
      <span>1개</span>
    </label>
    <label class="tm-epo-field-label tm-epo-label-radio">
      <input type="radio" name="tmcp_radio_5" value="2">
      <span>2개</span>
    </label>
    <label class="tm-epo-field-label tm-epo-label-radio">
      <input type="radio" name="tmcp_radio_5" value="3">
      <span>3개</span>
    </label>
  </div>
</div>
```

---

## Responsive Breakpoints

### Desktop (≥1024px)
- Layout: Two-column (6:6 split)
- Container Width: 1200px
- Gap: 30px
- Padding: 20px

### Tablet (768px - 1023px)
- Layout: Two-column (6:6 split)
- Container Width: 768px
- Gap: 20px
- Padding: 15px

### Mobile (<768px)
- Layout: Stacked (single column)
- Container Width: 100%
- Gap: 15px
- Padding: 10px

---

## CSS Selector Mapping Table

| Section | Figma Node ID | HTML Selector | Grid Area | Width (px) |
|---------|--------------|---------------|-----------|------------|
| Main Section | `main-section-root` | `.wd-grid-col` | 1 / 1 / 2 / 13 | 1200 |
| Image Gallery | `image-gallery-container` | `.wd-product-gallery` | 1 / 1 / 2 / 7 | 585 |
| Main Image | `main-image-preview` | `.woocommerce-product-gallery__image:first` | N/A | 400 |
| Thumbnail Grid | `thumbnail-grid` | `.woocommerce-product-gallery__image:nth-child(n+2)` | N/A | 300 |
| Product Details | `product-details-container` | `.summary.entry-summary` | 1 / 7 / 2 / 13 | 585 |
| Breadcrumb | `breadcrumb` | `nav.woocommerce-breadcrumb` | N/A | 575 |
| Title Section | `title-section` | `.product_title_wrapper` | N/A | 575 |
| Product Title | `product-title` | `h1.product_title` | N/A | 575 |
| Product Price | `product-price` | `p.price` | N/A | 575 |
| Options Form | `product-options-form` | `.variations_form` | N/A | 575 |
| Size Option | `size-option` | `input[name="tmcp_radio_0"]` | N/A | N/A |
| Paper Option | `paper-option` | `select[name="tmcp_select_1"]` | N/A | N/A |
| Print Option | `print-option` | `input[name="tmcp_radio_2"]` | N/A | N/A |
| Quantity | `quantity-input` | `input[name="tmcp_textfield_3"]` | N/A | 100 |
| Corner Option | `corner-option` | `input[name="tmcp_radio_4"]` | N/A | N/A |
| Oshi Option | `oshi-option` | `input[name="tmcp_radio_5"]` | N/A | N/A |

---

## Summary

The Design page follows a clear two-column layout pattern with:
- **Left Column (6 cols)**: Image gallery with main preview and thumbnail grid
- **Right Column (6 cols)**: Product details including breadcrumb, title, price, and options form

All sections use consistent spacing (20px gap) and follow the Woodmart 12-column grid system. The HTML selectors follow WooCommerce/Woodmart naming conventions and can be reliably mapped to Figma nodes.

---

**Next Steps**:
1. Validate HTML selectors against actual DOM structure
2. Test responsive behavior at breakpoints
3. Create automated mapping tests
4. Document any edge cases or variations
