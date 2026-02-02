# Detail Page Structure Analysis

## Overview

**Figma URL**: https://www.figma.com/design/puUKhQjudeJB8K5CVK5OhU/huni_product_option--dev2-?node-id=0-1&t=JNKAWBW1PbLDRv5f-1
**Target Pages**: Detail page variations (product detail pages)
**Analysis Date**: 2026-02-02
**Purpose**: Detailed section structure analysis for HTML-Figma mapping

## Page Types

Based on the Figma file structure, there are two main detail page types:

1. **Premium Postcard (프리미엄엽서)** - Main reference page
2. **Other Product Variations** - Similar structure with different content

---

## Detail Page Structure

### Page Hierarchy

```
Detail Page
├── Header (Global)
│   ├── Logo
│   ├── Navigation Menu
│   └── User Actions
├── Breadcrumb Section
├── Main Product Section
│   ├── Image Gallery (Left Column)
│   └── Product Details (Right Column)
│       ├── Title & Price
│       ├── Product Options
│       ├── Quantity & Add to Cart
│       └── Product Meta
├── Additional Information Sections
│   ├── Product Description
│   ├── Additional Information
│   └── Reviews
└── Footer (Global)
```

---

## Detailed Section Analysis

### 1. Breadcrumb Section

**Purpose**: Navigation trail showing current page location
**HTML Selector**: `nav.woocommerce-breadcrumb`
**Location**: Above main product section

#### Structure:

```html
<nav class="woocommerce-breadcrumb">
  <a href="https://example.com">홈</a>
  <span class="delimiter"> / </span>
  <a href="https://example.com/shop">상점</a>
  <span class="delimiter"> / </span>
  <a href="https://example.com/product-category/postcards">엽서</a>
  <span class="delimiter"> / </span>
  <span>프리미엄엽서</span>
</nav>
```

#### CSS Properties:
```css
.woocommerce-breadcrumb {
  font-size: 14px;
  color: #666666;
  margin-bottom: 20px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}

.woocommerce-breadcrumb a {
  color: #666666;
  text-decoration: none;
  transition: color 0.2s;
}

.woocommerce-breadcrumb a:hover {
  color: #333333;
}

.woocommerce-breadcrumb .delimiter {
  margin: 0 5px;
}
```

#### HTML-Figma Mapping:

| Figma Element | HTML Selector | Content |
|--------------|---------------|---------|
| Breadcrumb Container | `nav.woocommerce-breadcrumb` | Entire navigation |
| Breadcrumb Links | `nav.woocommerce-breadcrumb a` | Clickable navigation items |
| Breadcrumb Delimiter | `.woocommerce-breadcrumb .delimiter` | Separator ("/") |
| Current Page | `nav.woocommerce-breadcrumb span:last-child` | Non-link current page name |

---

### 2. Main Product Section

#### 2.1 Image Gallery (Left Column)

**Purpose**: Display product images with thumbnail navigation
**HTML Selector**: `.wd-product-gallery`
**Grid Column**: 6 of 12 (50% width)
**Responsive Behavior**: Stacks on mobile

##### 2.1.1 Main Image Display

**HTML Selector**: `.woocommerce-product-gallery__image:first-child`
**Structure**:

```html
<div class="woocommerce-product-gallery__image">
  <a href="path/to/full/image.jpg" data-rel="prettyPhoto[product-gallery]">
    <img src="path/to/image-800x800.jpg"
         alt="프리미엄엽서"
         class="wp-post-image"
         width="800"
         height="800">
  </a>
</div>
```

**CSS Properties**:
```css
.woocommerce-product-gallery__image {
  position: relative;
  margin-bottom: 15px;
}

.woocommerce-product-gallery__image img {
  width: 100%;
  height: auto;
  object-fit: cover;
  border-radius: 8px;
  aspect-ratio: 1 / 1;
}
```

**Image Specifications**:
| Property | Value |
|----------|-------|
| Main Image Size | 800x800px (displayed at 100% width) |
| Thumbnail Size | 148x148px |
| Aspect Ratio | 1:1 (square) |
| Border Radius | 8px |
| Image Format | JPG |

##### 2.1.2 Thumbnail Grid

**HTML Selector**: `.woocommerce-product-gallery__image:nth-child(n+2)`
**Structure**:

```html
<div class="woocommerce-product-gallery-thumbnails">
  <div class="woocommerce-product-gallery__image">
    <a href="path/to/full/image-2.jpg">
      <img src="path/to/thumb-2-148x148.jpg"
           alt="프리미엄엽서 썸네일 2"
           width="148"
           height="148">
    </a>
  </div>
  <!-- Repeat for thumbnails 3, 4, 5 -->
</div>
```

**CSS Properties**:
```css
.woocommerce-product-gallery-thumbnails {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  margin-top: 15px;
}

.woocommerce-product-gallery-thumbnails img {
  width: 148px;
  height: 148px;
  object-fit: cover;
  cursor: pointer;
  opacity: 0.7;
  transition: opacity 0.2s;
  border-radius: 4px;
}

.woocommerce-product-gallery-thumbnails img:hover,
.woocommerce-product-gallery-thumbnails img.active {
  opacity: 1;
}
```

**Thumbnail Grid Layout**:
| Thumbnail | Grid Position | Size | Image Path |
|-----------|---------------|------|------------|
| Thumbnail 1 | (1, 1) | 148x148 | `/wp-content/uploads/2024/05/01_프리미엄엽서_02-1-148x148.jpg` |
| Thumbnail 2 | (2, 1) | 148x148 | `/wp-content/uploads/2024/05/01_프리미엄엽서_03-1-148x148.jpg` |
| Thumbnail 3 | (1, 2) | 148x148 | `/wp-content/uploads/2024/05/01_프리미엄엽서_04-1-148x148.jpg` |
| Thumbnail 4 | (2, 2) | 148x148 | `/wp-content/uploads/2024/05/01_프리미엄엽서_05-1-148x148.jpg` |

---

#### 2.2 Product Details (Right Column)

**Purpose**: Display product information, options, and purchase controls
**HTML Selector**: `.summary.entry-summary`
**Grid Column**: 7 / 13 (6 columns, 50% width)
**Responsive Behavior**: Stacks below image gallery on mobile

##### 2.2.1 Title Section

**HTML Selector**: `.product_title_wrapper`
**Structure**:

```html
<div class="product_title_wrapper">
  <h1 class="product_title entry-title">프리미엄엽서</h1>
</div>
```

**CSS Properties**:
```css
.product_title_wrapper {
  margin-bottom: 10px;
}

.product_title {
  font-size: 18px;
  font-weight: bold;
  font-family: hkgroteskpro, -apple-system, sans-serif;
  color: #333333;
  line-height: 1.4;
  margin: 0 0 10px 0;
}
```

##### 2.2.2 Price Section

**HTML Selector**: `p.price`
**Structure**:

```html
<p class="price">
  <span class="woocommerce-Price-amount amount">
    <span class="woocommerce-Price-currencySymbol">₩</span>600
  </span>
  <small class="woocommerce-Price-tax"> (부가세 별도)</small>
</p>
```

**CSS Properties**:
```css
.price {
  font-size: 24px;
  font-weight: 600;
  color: #333333;
  margin: 0 0 20px 0;
}

.woocommerce-Price-currencySymbol {
  margin-right: 2px;
}

.woocommerce-Price-tax {
  font-size: 14px;
  font-weight: 400;
  color: #666666;
}
```

##### 2.2.3 Product Options (TM Extra Product Options)

**Purpose**: Display product customization options (size, paper, print method, etc.)
**HTML Selector**: `.tm-extra-product-options`
**Plugin**: TM Extra Product Options

###### Option 1: Size (사이즈 선택)

**Type**: Radio buttons
**HTML Selector**: `.tm-extra-product-options[data-tm-epo-field="tmcp_radio_0"]`

**Structure**:
```html
<div class="tm-extra-product-options tm-extra-product-options-radio">
  <div class="tm-epo-field-label">
    <label for="tmcp_radio_0">사이즈 선택</label>
  </div>
  <div class="tm-epo-field-inner tmcp-radio-wrap">
    <label class="tm-epo-field-label tm-epo-label-radio">
      <input type="radio"
             name="tmcp_radio_0"
             value="73x98mm"
             data-price=""
             checked="checked">
      <span>73 x 98mm</span>
    </label>
    <label class="tm-epo-field-label tm-epo-label-radio">
      <input type="radio"
             name="tmcp_radio_0"
             value="98x98mm"
             data-price="">
      <span>98 x 98mm</span>
    </label>
    <!-- ... more options ... -->
  </div>
</div>
```

**Options Table**:
| Value | Label | Price Modifier | Default |
|-------|-------|----------------|---------|
| 73x98mm | 73 x 98mm | ₩0 | Yes |
| 98x98mm | 98 x 98mm | ₩0 | No |
| 100x150mm | 100 x 150mm | ₩0 | No |
| 135x135mm | 135 x 135mm | ₩0 | No |
| 95x210mm | 95 x 210mm | ₩0 | No |
| 110x170mm | 110 x 170mm | ₩0 | No |
| 148x210mm | 148 x 210mm | ₩0 | No |

**CSS Properties**:
```css
.tm-epo-field-label {
  font-size: 14px;
  font-weight: 600;
  color: #000000;
  margin-bottom: 10px;
  display: block;
}

.tm-epo-label-radio {
  display: inline-flex;
  align-items: center;
  margin-right: 15px;
  margin-bottom: 10px;
  cursor: pointer;
}

.tm-epo-label-radio input[type="radio"] {
  margin-right: 8px;
}

.tm-epo-label-radio span {
  font-size: 14px;
  color: #333333;
}
```

###### Option 2: Paper (종이 선택)

**Type**: Dropdown select
**HTML Selector**: `.tm-extra-product-options[data-tm-epo-field="tmcp_select_1"]`

**Structure**:
```html
<div class="tm-extra-product-options tm-extra-product-options-select">
  <div class="tm-epo-field-label">
    <label for="tmcp_select_1">종이 선택 (18개 옵션 드롭다운)</label>
  </div>
  <div class="tm-epo-field-inner">
    <select name="tmcp_select_1" id="tmcp_select_1">
      <option value="randevu-white-240g" data-price="" selected>랑데뷰 울트라화이트 240g</option>
      <option value="mont-blanc-190g" data-price="">몽블랑 190g</option>
      <option value="akopack-warm-white-250g" data-price="">아코팩(웜화이트) 250g</option>
      <!-- ... 15 more options ... -->
    </select>
  </div>
</div>
```

**CSS Properties**:
```css
.tm-epo-field-inner select {
  width: 100%;
  padding: 10px 15px;
  font-size: 14px;
  color: #333333;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background-color: #ffffff;
  cursor: pointer;
}
```

###### Option 3: Print Method (인쇄 방식)

**Type**: Radio buttons
**HTML Selector**: `.tm-extra-product-options[data-tm-epo-field="tmcp_radio_2"]`

**Structure**:
```html
<div class="tm-extra-product-options tm-extra-product-options-radio">
  <div class="tm-epo-field-label">
    <label for="tmcp_radio_2">인쇄 방식 (단면/양면)</label>
  </div>
  <div class="tm-epo-field-inner tmcp-radio-wrap">
    <label class="tm-epo-field-label tm-epo-label-radio">
      <input type="radio"
             name="tmcp_radio_2"
             value="single-side"
             data-price=""
             checked="checked">
      <span>단면</span>
    </label>
    <label class="tm-epo-field-label tm-epo-label-radio">
      <input type="radio"
             name="tmcp_radio_2"
             value="double-side"
             data-price="">
      <span>양면</span>
    </label>
  </div>
</div>
```

**Options Table**:
| Value | Label | Price Modifier | Default |
|-------|-------|----------------|---------|
| single-side | 단면 | ₩0 | Yes |
| double-side | 양면 | ₩0 | No |

###### Option 4: Quantity (제작수량)

**Type**: Number input
**HTML Selector**: `.tm-extra-product-options[data-tm-epo-field="tmcp_textfield_3"]`

**Structure**:
```html
<div class="tm-extra-product-options tm-extra-product-options-textfield">
  <div class="tm-epo-field-label">
    <label for="tmcp_textfield_3">제작수량 입력</label>
  </div>
  <div class="tm-epo-field-inner">
    <input type="number"
           name="tmcp_textfield_3"
           id="tmcp_textfield_3"
           value="100"
           min="1"
           max="100000"
           style="width: 100px;">
  </div>
</div>
```

**CSS Properties**:
```css
.tm-epo-field-inner input[type="number"] {
  width: 100px;
  padding: 8px 12px;
  font-size: 14px;
  color: #333333;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  text-align: center;
}

.tm-epo-field-inner input[type="number"]:focus {
  outline: none;
  border-color: #333333;
}
```

**Input Validation**:
| Property | Value |
|----------|-------|
| Default Value | 100 |
| Minimum | 1 |
| Maximum | 100000 |
| Step | 1 |
| Width | 100px |

###### Option 5: Corner Treatment (모서리 처리)

**Type**: Radio buttons
**HTML Selector**: `.tm-extra-product-options[data-tm-epo-field="tmcp_radio_4"]`

**Structure**:
```html
<div class="tm-extra-product-options tm-extra-product-options-radio">
  <div class="tm-epo-field-label">
    <label for="tmcp_radio_4">모서리 처리 (직각/둥근)</label>
  </div>
  <div class="tm-epo-field-inner tmcp-radio-wrap">
    <label class="tm-epo-field-label tm-epo-label-radio">
      <input type="radio"
             name="tmcp_radio_4"
             value="square"
             data-price=""
             checked="checked">
      <span>직각모서리</span>
    </label>
    <label class="tm-epo-field-label tm-epo-label-radio">
      <input type="radio"
             name="tmcp_radio_4"
             value="rounded"
             data-price="">
      <span>둥근모서리</span>
    </label>
  </div>
</div>
```

**Options Table**:
| Value | Label | Price Modifier | Default |
|-------|-------|----------------|---------|
| square | 직각모서리 | ₩0 | Yes |
| rounded | 둥근모서리 | ₩0 | No |

###### Option 6: Oshi (오시 선택)

**Type**: Radio buttons
**HTML Selector**: `.tm-extra-product-options[data-tm-epo-field="tmcp_radio_5"]`

**Structure**:
```html
<div class="tm-extra-product-options tm-extra-product-options-radio">
  <div class="tm-epo-field-label">
    <label for="tmcp_radio_5">오시 선택 (없음/1개/2개/3개)</label>
  </div>
  <div class="tm-epo-field-inner tmcp-radio-wrap">
    <label class="tm-epo-field-label tm-epo-label-radio">
      <input type="radio"
             name="tmcp_radio_5"
             value="none"
             data-price=""
             checked="checked">
      <span>없음</span>
    </label>
    <label class="tm-epo-field-label tm-epo-label-radio">
      <input type="radio"
             name="tmcp_radio_5"
             value="1"
             data-price="">
      <span>1개</span>
    </label>
    <label class="tm-epo-field-label tm-epo-label-radio">
      <input type="radio"
             name="tmcp_radio_5"
             value="2"
             data-price="">
      <span>2개</span>
    </label>
    <label class="tm-epo-field-label tm-epo-label-radio">
      <input type="radio"
             name="tmcp_radio_5"
             value="3"
             data-price="">
      <span>3개</span>
    </label>
  </div>
</div>
```

**Options Table**:
| Value | Label | Price Modifier | Default |
|-------|-------|----------------|---------|
| none | 없음 | ₩0 | Yes |
| 1 | 1개 | ₩0 | No |
| 2 | 2개 | ₩0 | No |
| 3 | 3개 | ₩0 | No |

---

### 3. Additional Information Sections

#### 3.1 Product Description

**HTML Selector**: `.woocommerce-tabs .description`
**Location**: Below main product section

**Structure**:
```html
<div class="woocommerce-tabs wc-tabs-wrapper">
  <ul class="tabs wc-tabs">
    <li class="description_tab">
      <a href="#tab-description">설명</a>
    </li>
    <li class="additional_information_tab">
      <a href="#tab-additional_information">추가 정보</a>
    </li>
    <li class="reviews_tab">
      <a href="#tab-reviews">리뷰 (0)</a>
    </li>
  </ul>
  <div class="woocommerce-Tabs-panel woocommerce-Tabs-panel--description panel entry-content" id="tab-description">
    <h2>설명</h2>
    <!-- Product description content -->
  </div>
</div>
```

#### 3.2 Additional Information

**HTML Selector**: `.woocommerce-tabs .additional_information`
**Data**: Product attributes (weight, dimensions, etc.)

**Structure**:
```html
<div class="woocommerce-Tabs-panel woocommerce-Tabs-panel--additional_information panel entry-content" id="tab-additional_information">
  <h2>추가 정보</h2>
  <table class="woocommerce-product-attributes shop_attributes">
    <tr>
      <th>무게</th>
      <td>N/A</td>
    </tr>
    <tr>
      <th>치수</th>
      <td>N/A</td>
    </tr>
  </table>
</div>
```

#### 3.3 Reviews

**HTML Selector**: `.woocommerce-tabs .reviews`
**Structure**:
```html
<div class="woocommerce-Tabs-panel woocommerce-Tabs-panel--reviews panel entry-content" id="tab-reviews">
  <div id="reviews" class="woocommerce-Reviews">
    <div id="comments">
      <h2 class="woocommerce-Reviews-title">리뷰</h2>
      <!-- Review comments -->
    </div>
    <div id="review_form_wrapper">
      <!-- Review form -->
    </div>
  </div>
</div>
```

---

## Complete HTML-Figma Mapping Table

| Section | Figma Node ID | HTML Selector | Type | Width (px) | Notes |
|---------|--------------|---------------|------|------------|-------|
| **Breadcrumb** | | | | | |
| Breadcrumb Nav | `breadcrumb` | `nav.woocommerce-breadcrumb` | Navigation | 100% | Flex layout |
| **Main Section** | | | | | |
| Main Container | `main-section-root` | `.wd-grid-col` | Container | 1200 | 12-column grid |
| **Image Gallery** | | | | | |
| Gallery Container | `image-gallery-container` | `.wd-product-gallery` | Container | 585 | Left column (6 cols) |
| Main Image | `main-image-preview` | `.woocommerce-product-gallery__image:first` | Image | 400x400 | Square aspect ratio |
| Thumbnail Grid | `thumbnail-grid` | `.woocommerce-product-gallery__image:nth-child(n+2)` | Grid | 300x300 | 2x2 grid |
| Thumbnail 1-4 | `thumbnail-[1-4]` | `.woocommerce-product-gallery__image:nth-child(N)` | Image | 148x148 | N = 2, 3, 4, 5 |
| **Product Details** | | | | | |
| Details Container | `product-details-container` | `.summary.entry-summary` | Container | 585 | Right column (6 cols) |
| Title Section | `title-section` | `.product_title_wrapper` | Group | 575 | Title + Price |
| Product Title | `product-title` | `h1.product_title` | Text | 575 | 18px bold |
| Product Price | `product-price` | `p.price` | Text | 575 | 24px semi-bold |
| **Options Form** | | | | | |
| Options Form | `product-options-form` | `.variations_form` | Form | 575 | Flex column, 20px gap |
| Size Option | `size-option` | `input[name="tmcp_radio_0"]` | Radio | N/A | 7 options |
| Paper Option | `paper-option` | `select[name="tmcp_select_1"]` | Select | N/A | 18 options |
| Print Option | `print-option` | `input[name="tmcp_radio_2"]` | Radio | N/A | 2 options |
| Quantity Input | `quantity-input` | `input[name="tmcp_textfield_3"]` | Number | 100 | 1-100000 range |
| Corner Option | `corner-option` | `input[name="tmcp_radio_4"]` | Radio | N/A | 2 options |
| Oshi Option | `oshi-option` | `input[name="tmcp_radio_5"]` | Radio | N/A | 4 options |
| **Tabs Section** | | | | | |
| Tabs Container | | `.woocommerce-tabs` | Tabs | 100% | Description, Info, Reviews |
| Description Tab | | `.description_tab` | Tab | N/A | Product description |
| Additional Info Tab | | `.additional_information_tab` | Tab | N/A | Product attributes |
| Reviews Tab | | `.reviews_tab` | Tab | N/A | Customer reviews |

---

## Responsive Behavior

### Desktop (≥1024px)

| Element | Layout | Width | Notes |
|---------|--------|-------|-------|
| Main Container | 2-column grid | 1200px | 6:6 split |
| Image Gallery | Left column | 585px | 50% - 15px |
| Product Details | Right column | 585px | 50% - 15px |

### Tablet (768px - 1023px)

| Element | Layout | Width | Notes |
|---------|--------|-------|-------|
| Main Container | 2-column grid | 768px | 6:6 split |
| Image Gallery | Left column | ~374px | 50% - 10px |
| Product Details | Right column | ~374px | 50% - 10px |

### Mobile (<768px)

| Element | Layout | Width | Notes |
|---------|--------|-------|-------|
| Main Container | Stacked flex | 100% | Single column |
| Image Gallery | Full width | 100% | Stacks first |
| Product Details | Full width | 100% | Stacks below |

---

## Summary

The Detail Page structure follows a consistent pattern:

1. **Breadcrumb Navigation**: Always present, shows hierarchy
2. **Main Product Section**: Two-column layout (6:6)
   - **Left**: Image gallery with thumbnails
   - **Right**: Product details and options
3. **Additional Sections**: Tabbed content (description, info, reviews)

All sections use consistent styling and follow Woodmart/WooCommerce conventions. The HTML selectors are reliable and can be used for automated mapping.

---

**Next Steps**:
1. Validate against actual DOM structure
2. Test option form interactions
3. Verify responsive behavior
4. Create automated tests for mapping accuracy
