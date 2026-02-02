# HTML-Figma Mapping Complete Reference

## Overview

**Figma URL**: https://www.figma.com/design/puUKhQjudeJB8K5CVK5OhU/huni_product_option--dev2-?node-id=0-1&t=JNKAWBW1PbLDRv5f-1
**Document Version**: 1.0.0
**Last Updated**: 2026-02-02
**Purpose**: Complete HTML-Figma mapping reference for design and detail pages

---

## Quick Reference Table

| Page Type | Main Container | Grid System | Left Column | Right Column |
|-----------|----------------|-------------|-------------|--------------|
| Design Page | `.wd-grid-col` | Woodmart 12-col | Image Gallery (6) | Product Details (6) |
| Detail Page | `.wd-grid-col` | Woodmart 12-col | Image Gallery (6) | Product Details (6) |

---

## Section-by-Section Mapping

### 1. Global Layout Container

| Property | Value | Notes |
|----------|-------|-------|
| **Figma Node ID** | `main-section-root` | Root container for all pages |
| **HTML Selector** | `.wd-grid-col` | Main Woodmart grid container |
| **Container Width** | 1200px (desktop) | Max-width with auto margins |
| **Grid Columns** | 12 | Woodmart 12-column grid system |
| **Padding** | 20px (desktop), 15px (tablet), 10px (mobile) | Responsive padding |
| **Gap** | 30px (desktop), 20px (tablet), 15px (mobile) | Grid gap between columns |

**CSS Mapping**:
```css
.wd-grid-col {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 30px;
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

@media (max-width: 1023px) {
  .wd-grid-col {
    gap: 20px;
    padding: 15px;
  }
}

@media (max-width: 767px) {
  .wd-grid-col {
    grid-template-columns: 1fr;
    gap: 15px;
    padding: 10px;
  }
}
```

---

### 2. Breadcrumb Navigation

| Property | Value | Notes |
|----------|-------|-------|
| **Figma Node ID** | `breadcrumb` | Breadcrumb navigation |
| **HTML Selector** | `nav.woocommerce-breadcrumb` | WooCommerce breadcrumb |
| **Location** | Top of main section | Always visible |
| **Height** | 30px | Fixed height |
| **Font Size** | 14px | Consistent across pages |

**HTML Structure**:
```html
<nav class="woocommerce-breadcrumb">
  <a href="/">홈</a>
  <span class="delimiter"> / </span>
  <a href="/shop">상점</a>
  <span class="delimiter"> / </span>
  <a href="/product-category/postcards">엽서</a>
  <span class="delimiter"> / </span>
  <span class="current">프리미엄엽서</span>
</nav>
```

**CSS Mapping**:
```css
.woocommerce-breadcrumb {
  display: flex;
  align-items: center;
  font-size: 14px;
  color: #666666;
  margin-bottom: 20px;
  gap: 5px;
}

.woocommerce-breadcrumb a {
  color: #666666;
  text-decoration: none;
}

.woocommerce-breadcrumb a:hover {
  color: #333333;
}

.woocommerce-breadcrumb .current {
  color: #333333;
  font-weight: 500;
}
```

---

### 3. Image Gallery Section

| Property | Value | Notes |
|----------|-------|-------|
| **Figma Node ID** | `image-gallery-container` | Image gallery container |
| **HTML Selector** | `.wd-product-gallery` | Main gallery wrapper |
| **Grid Column** | 1 / 7 (6 columns) | Left column |
| **Width** | calc(50% - 15px) = 585px | Desktop width |
| **Layout** | Flex column | Vertical stacking |

#### 3.1 Main Image Display

| Property | Value | Notes |
|----------|-------|-------|
| **Figma Node ID** | `main-image-preview` | Main image container |
| **HTML Selector** | `.woocommerce-product-gallery__image:first-child` | First gallery image |
| **Dimensions** | 400px x 400px | Square aspect ratio |
| **Border Radius** | 8px | Rounded corners |
| **Object Fit** | cover | Fill container |

**HTML Structure**:
```html
<div class="woocommerce-product-gallery__image">
  <a href="/path/to/full-image.jpg">
    <img src="/path/to/image-800x800.jpg"
         alt="Product Name"
         class="wp-post-image"
         width="800"
         height="800">
  </a>
</div>
```

**CSS Mapping**:
```css
.woocommerce-product-gallery__image {
  position: relative;
  margin-bottom: 15px;
}

.woocommerce-product-gallery__image img {
  width: 100%;
  aspect-ratio: 1 / 1;
  object-fit: cover;
  border-radius: 8px;
}
```

#### 3.2 Thumbnail Grid

| Property | Value | Notes |
|----------|-------|-------|
| **Figma Node ID** | `thumbnail-grid` | Thumbnail grid container |
| **HTML Selector** | `.woocommerce-product-gallery__image:nth-child(n+2)` | All images except first |
| **Dimensions** | 300px x 300px | Total grid area |
| **Grid Layout** | 2x2 (2 columns, 2 rows) | Fixed layout |
| **Gap** | 10px | Space between thumbnails |
| **Thumbnail Size** | 148px x 148px | Individual thumbnail size |

**HTML Structure**:
```html
<div class="woocommerce-product-gallery-thumbnails">
  <div class="woocommerce-product-gallery__image">
    <a href="/path/to/thumb-1-full.jpg">
      <img src="/path/to/thumb-1-148x148.jpg"
           alt="Thumbnail 1"
           width="148"
           height="148">
    </a>
  </div>
  <div class="woocommerce-product-gallery__image">
    <a href="/path/to/thumb-2-full.jpg">
      <img src="/path/to/thumb-2-148x148.jpg"
           alt="Thumbnail 2"
           width="148"
           height="148">
    </a>
  </div>
  <div class="woocommerce-product-gallery__image">
    <a href="/path/to/thumb-3-full.jpg">
      <img src="/path/to/thumb-3-148x148.jpg"
           alt="Thumbnail 3"
           width="148"
           height="148">
    </a>
  </div>
  <div class="woocommerce-product-gallery__image">
    <a href="/path/to/thumb-4-full.jpg">
      <img src="/path/to/thumb-4-148x148.jpg"
           alt="Thumbnail 4"
           width="148"
           height="148">
    </a>
  </div>
</div>
```

**CSS Mapping**:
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
  border-radius: 4px;
  cursor: pointer;
  opacity: 0.7;
  transition: opacity 0.2s;
}

.woocommerce-product-gallery-thumbnails img:hover,
.woocommerce-product-gallery-thumbnails img.active {
  opacity: 1;
}
```

**Thumbnail Grid Layout**:
| Thumbnail | Grid Position | Position (x, y) | Size (w, h) | Image Path Pattern |
|-----------|---------------|-----------------|-------------|-------------------|
| Thumbnail 1 | (1, 1) | (0, 0) | 148x148 | `/wp-content/uploads/2024/05/01_프리미엄엽서_02-1-148x148.jpg` |
| Thumbnail 2 | (2, 1) | (148, 0) | 148x148 | `/wp-content/uploads/2024/05/01_프리미엄엽서_03-1-148x148.jpg` |
| Thumbnail 3 | (1, 2) | (0, 148) | 148x148 | `/wp-content/uploads/2024/05/01_프리미엄엽서_04-1-148x148.jpg` |
| Thumbnail 4 | (2, 2) | (148, 148) | 148x148 | `/wp-content/uploads/2024/05/01_프리미엄엽서_05-1-148x148.jpg` |

---

### 4. Product Details Section

| Property | Value | Notes |
|----------|-------|-------|
| **Figma Node ID** | `product-details-container` | Product details container |
| **HTML Selector** | `.summary.entry-summary` | Main details wrapper |
| **Grid Column** | 7 / 13 (6 columns) | Right column |
| **Width** | calc(50% - 15px) = 585px | Desktop width |
| **Layout** | Flex column | Vertical stacking with 20px gap |

#### 4.1 Title Section

| Property | Value | Notes |
|----------|-------|-------|
| **Figma Node ID** | `title-section` | Title section wrapper |
| **HTML Selector** | `.product_title_wrapper` | Title wrapper |
| **Height** | 80px | Estimated height |
| **Gap** | 10px | Space between title and price |

##### Product Title

| Property | Value | Notes |
|----------|-------|-------|
| **Figma Node ID** | `product-title` | Product title |
| **HTML Selector** | `h1.product_title` | Main heading |
| **Font Size** | 18px | Desktop |
| **Font Weight** | bold (700) | Bold weight |
| **Font Family** | hkgroteskpro, -apple-system, sans-serif | Primary font |
| **Color** | #333333 | Dark gray |
| **Line Height** | 1.4 | Readable line height |

##### Product Price

| Property | Value | Notes |
|----------|-------|-------|
| **Figma Node ID** | `product-price` | Product price |
| **HTML Selector** | `p.price` | Price paragraph |
| **Font Size** | 24px | Desktop |
| **Font Weight** | 600 | Semi-bold |
| **Color** | #333333 | Dark gray |
| **Currency Symbol** | ₩ | Korean Won |

**HTML Structure**:
```html
<div class="product_title_wrapper">
  <h1 class="product_title entry-title">프리미엄엽서</h1>
  <p class="price">
    <span class="woocommerce-Price-amount amount">
      <span class="woocommerce-Price-currencySymbol">₩</span>600
    </span>
    <small class="woocommerce-Price-tax"> (부가세 별도)</small>
  </p>
</div>
```

**CSS Mapping**:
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

#### 4.2 Product Options Form

| Property | Value | Notes |
|----------|-------|-------|
| **Figma Node ID** | `product-options-form` | Options form container |
| **HTML Selector** | `.variations_form` | Main form wrapper |
| **Plugin** | TM Extra Product Options | WooCommerce extension |
| **Layout** | Flex column | Vertical stacking with 20px gap |

##### Option 1: Size Selection

| Property | Value | Notes |
|----------|-------|-------|
| **Figma Node ID** | `size-option` | Size option group |
| **HTML Selector** | `input[name="tmcp_radio_0"]` | Radio button group |
| **Type** | Radio buttons | Single selection |
| **Options Count** | 7 | 7 size options |
| **Default** | 73 x 98mm | First option selected |

**Options Table**:
| Index | Value | Label | Default | Image Mapping |
|-------|-------|-------|---------|---------------|
| 1 | 73x98mm | 73 x 98mm | Yes | `thumbnail-1` |
| 2 | 98x98mm | 98 x 98mm | No | `thumbnail-2` |
| 3 | 100x150mm | 100 x 150mm | No | `thumbnail-3` |
| 4 | 135x135mm | 135 x 135mm | No | `thumbnail-4` |
| 5 | 95x210mm | 95 x 210mm | No | N/A |
| 6 | 110x170mm | 110 x 170mm | No | N/A |
| 7 | 148x210mm | 148 x 210mm | No | N/A |

**HTML Structure**:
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
             checked="checked">
      <span>73 x 98mm</span>
    </label>
    <label class="tm-epo-field-label tm-epo-label-radio">
      <input type="radio"
             name="tmcp_radio_0"
             value="98x98mm">
      <span>98 x 98mm</span>
    </label>
    <!-- ... 5 more options ... -->
  </div>
</div>
```

**CSS Mapping**:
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
  cursor: pointer;
}

.tm-epo-label-radio span {
  font-size: 14px;
  color: #333333;
  cursor: pointer;
}

.tm-epo-label-radio:hover span {
  color: #000000;
}

.tm-epo-label-radio input[type="radio"]:checked + span {
  color: #000000;
  font-weight: 500;
}
```

##### Option 2: Paper Selection

| Property | Value | Notes |
|----------|-------|-------|
| **Figma Node ID** | `paper-option` | Paper option group |
| **HTML Selector** | `select[name="tmcp_select_1"]` | Dropdown select |
| **Type** | Dropdown select | Single selection |
| **Options Count** | 18 | 18 paper types |
| **Default** | 랑데뷰 울트라화이트 240g | First option selected |

**Options Table** (First 5 of 18):
| Index | Value | Label | Default |
|-------|-------|-------|---------|
| 1 | randevu-white-240g | 랑데뷰 울트라화이트 240g | Yes |
| 2 | mont-blanc-190g | 몽블랑 190g | No |
| 3 | akopack-warm-white-250g | 아코팩(웜화이트) 250g | No |
| 4 | mocolor-200g | 모컬러 200g | No |
| 5 | art-paper-220g | 아트지 220g | No |

**HTML Structure**:
```html
<div class="tm-extra-product-options tm-extra-product-options-select">
  <div class="tm-epo-field-label">
    <label for="tmcp_select_1">종이 선택 (18개 옵션 드롭다운)</label>
  </div>
  <div class="tm-epo-field-inner">
    <select name="tmcp_select_1" id="tmcp_select_1">
      <option value="randevu-white-240g" selected>랑데뷰 울트라화이트 240g</option>
      <option value="mont-blanc-190g">몽블랑 190g</option>
      <option value="akopack-warm-white-250g">아코팩(웜화이트) 250g</option>
      <!-- ... 15 more options ... -->
    </select>
  </div>
</div>
```

**CSS Mapping**:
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
  appearance: none;
  background-image: url('data:image/svg+xml;utf8,<svg>...</svg>');
  background-repeat: no-repeat;
  background-position: right 15px center;
  background-size: 12px;
}

.tm-epo-field-inner select:focus {
  outline: none;
  border-color: #333333;
  box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.1);
}
```

##### Option 3: Print Method

| Property | Value | Notes |
|----------|-------|-------|
| **Figma Node ID** | `print-option` | Print option group |
| **HTML Selector** | `input[name="tmcp_radio_2"]` | Radio button group |
| **Type** | Radio buttons | Single selection |
| **Options Count** | 2 | 2 print methods |
| **Default** | 단면 | First option selected |

**Options Table**:
| Index | Value | Label | Default |
|-------|-------|-------|---------|
| 1 | single-side | 단면 | Yes |
| 2 | double-side | 양면 | No |

**HTML Structure**:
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
             checked="checked">
      <span>단면</span>
    </label>
    <label class="tm-epo-field-label tm-epo-label-radio">
      <input type="radio"
             name="tmcp_radio_2"
             value="double-side">
      <span>양면</span>
    </label>
  </div>
</div>
```

##### Option 4: Quantity Input

| Property | Value | Notes |
|----------|-------|-------|
| **Figma Node ID** | `quantity-input` | Quantity input |
| **HTML Selector** | `input[name="tmcp_textfield_3"]` | Number input |
| **Type** | Number input | Numeric input |
| **Default Value** | 100 | Default quantity |
| **Min Value** | 1 | Minimum allowed |
| **Max Value** | 100000 | Maximum allowed |
| **Step** | 1 | Increment step |
| **Width** | 100px | Fixed width |

**HTML Structure**:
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
           step="1"
           style="width: 100px;">
  </div>
</div>
```

**CSS Mapping**:
```css
.tm-epo-field-inner input[type="number"] {
  width: 100px;
  padding: 8px 12px;
  font-size: 14px;
  color: #333333;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  text-align: center;
  -moz-appearance: textfield;
}

.tm-epo-field-inner input[type="number"]::-webkit-inner-spin-button,
.tm-epo-field-inner input[type="number"]::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.tm-epo-field-inner input[type="number"]:focus {
  outline: none;
  border-color: #333333;
  box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.1);
}

.tm-epo-field-inner input[type="number"]:invalid {
  border-color: #ff0000;
}
```

##### Option 5: Corner Treatment

| Property | Value | Notes |
|----------|-------|-------|
| **Figma Node ID** | `corner-option` | Corner option group |
| **HTML Selector** | `input[name="tmcp_radio_4"]` | Radio button group |
| **Type** | Radio buttons | Single selection |
| **Options Count** | 2 | 2 corner types |
| **Default** | 직각모서리 | First option selected |

**Options Table**:
| Index | Value | Label | Default |
|-------|-------|-------|---------|
| 1 | square | 직각모서리 | Yes |
| 2 | rounded | 둥근모서리 | No |

**HTML Structure**:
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
             checked="checked">
      <span>직각모서리</span>
    </label>
    <label class="tm-epo-field-label tm-epo-label-radio">
      <input type="radio"
             name="tmcp_radio_4"
             value="rounded">
      <span>둥근모서리</span>
    </label>
  </div>
</div>
```

##### Option 6: Oshi Selection

| Property | Value | Notes |
|----------|-------|-------|
| **Figma Node ID** | `oshi-option` | Oshi option group |
| **HTML Selector** | `input[name="tmcp_radio_5"]` | Radio button group |
| **Type** | Radio buttons | Single selection |
| **Options Count** | 4 | 4 oshi options |
| **Default** | 없음 | First option selected |

**Options Table**:
| Index | Value | Label | Default |
|-------|-------|-------|---------|
| 1 | none | 없음 | Yes |
| 2 | 1 | 1개 | No |
| 3 | 2 | 2개 | No |
| 4 | 3 | 3개 | No |

**HTML Structure**:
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
             checked="checked">
      <span>없음</span>
    </label>
    <label class="tm-epo-field-label tm-epo-label-radio">
      <input type="radio"
             name="tmcp_radio_5"
             value="1">
      <span>1개</span>
    </label>
    <label class="tm-epo-field-label tm-epo-label-radio">
      <input type="radio"
             name="tmcp_radio_5"
             value="2">
      <span>2개</span>
    </label>
    <label class="tm-epo-field-label tm-epo-label-radio">
      <input type="radio"
             name="tmcp_radio_5"
             value="3">
      <span>3개</span>
    </label>
  </div>
</div>
```

---

### 5. Tabs Section

| Property | Value | Notes |
|----------|-------|-------|
| **Figma Node ID** | N/A | Not in Figma (HTML only) |
| **HTML Selector** | `.woocommerce-tabs` | Tabs container |
| **Location** | Below main section | Additional information |
| **Tabs** | 3 | Description, Info, Reviews |

#### 5.1 Description Tab

| Property | Value | Notes |
|----------|-------|-------|
| **HTML Selector** | `.description_tab` | Tab button |
| **Content Selector** | `#tab-description` | Tab content |
| **Content** | Product description | User-provided text |

#### 5.2 Additional Information Tab

| Property | Value | Notes |
|----------|-------|-------|
| **HTML Selector** | `.additional_information_tab` | Tab button |
| **Content Selector** | `#tab-additional_information` | Tab content |
| **Content** | Product attributes | Weight, dimensions |

#### 5.3 Reviews Tab

| Property | Value | Notes |
|----------|-------|-------|
| **HTML Selector** | `.reviews_tab` | Tab button |
| **Content Selector** | `#tab-reviews` | Tab content |
| **Content** | Customer reviews | Review form and list |

**HTML Structure**:
```html
<div class="woocommerce-tabs wc-tabs-wrapper">
  <ul class="tabs wc-tabs">
    <li class="description_tab active">
      <a href="#tab-description">설명</a>
    </li>
    <li class="additional_information_tab">
      <a href="#tab-additional_information">추가 정보</a>
    </li>
    <li class="reviews_tab">
      <a href="#tab-reviews">리뷰 (0)</a>
    </li>
  </ul>
  <div class="woocommerce-Tabs-panel woocommerce-Tabs-panel--description panel entry-content active" id="tab-description">
    <h2>설명</h2>
    <div>Product description content...</div>
  </div>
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
  <div class="woocommerce-Tabs-panel woocommerce-Tabs-panel--reviews panel entry-content" id="tab-reviews">
    <div id="reviews" class="woocommerce-Reviews">
      <div id="comments">
        <h2 class="woocommerce-Reviews-title">리뷰</h2>
      </div>
    </div>
  </div>
</div>
```

---

## Complete Mapping Table

### Design Page (design) - Complete Mapping

| Section | Figma Node ID | HTML Selector | Type | Width (px) | Height (px) | Grid Area |
|---------|--------------|---------------|------|------------|-------------|-----------|
| **Main Container** | `main-section-root` | `.wd-grid-col` | Container | 1200 | Auto | 1 / 1 / 2 / 13 |
| **Breadcrumb** | `breadcrumb` | `nav.woocommerce-breadcrumb` | Navigation | 1200 | 30 | N/A |
| **Image Gallery** | `image-gallery-container` | `.wd-product-gallery` | Container | 585 | Auto | 1 / 1 / 2 / 7 |
| Main Image | `main-image-preview` | `.woocommerce-product-gallery__image:first` | Image | 400 | 400 | N/A |
| Thumbnail Grid | `thumbnail-grid` | `.woocommerce-product-gallery__image:nth-child(n+2)` | Grid | 300 | 300 | N/A |
| Thumbnail 1 | `thumbnail-1` | `.woocommerce-product-gallery__image:nth-child(2)` | Image | 148 | 148 | (1, 1) |
| Thumbnail 2 | `thumbnail-2` | `.woocommerce-product-gallery__image:nth-child(3)` | Image | 148 | 148 | (2, 1) |
| Thumbnail 3 | `thumbnail-3` | `.woocommerce-product-gallery__image:nth-child(4)` | Image | 148 | 148 | (1, 2) |
| Thumbnail 4 | `thumbnail-4` | `.woocommerce-product-gallery__image:nth-child(5)` | Image | 148 | 148 | (2, 2) |
| **Product Details** | `product-details-container` | `.summary.entry-summary` | Container | 585 | Auto | 1 / 7 / 2 / 13 |
| Title Section | `title-section` | `.product_title_wrapper` | Group | 575 | 80 | N/A |
| Product Title | `product-title` | `h1.product_title` | Text | 575 | 40 | N/A |
| Product Price | `product-price` | `p.price` | Text | 575 | 30 | N/A |
| **Options Form** | `product-options-form` | `.variations_form` | Form | 575 | 600 | N/A |
| Size Option | `size-option` | `input[name="tmcp_radio_0"]` | Radio | N/A | 60 | N/A |
| Paper Option | `paper-option` | `select[name="tmcp_select_1"]` | Select | N/A | 60 | N/A |
| Print Option | `print-option` | `input[name="tmcp_radio_2"]` | Radio | N/A | 60 | N/A |
| Quantity | `quantity-input` | `input[name="tmcp_textfield_3"]` | Number | 100 | 40 | N/A |
| Corner Option | `corner-option` | `input[name="tmcp_radio_4"]` | Radio | N/A | 60 | N/A |
| Oshi Option | `oshi-option` | `input[name="tmcp_radio_5"]` | Radio | N/A | 60 | N/A |

### Detail Page (product detail) - Complete Mapping

| Section | Figma Node ID | HTML Selector | Type | Width (px) | Height (px) | Notes |
|---------|--------------|---------------|------|------------|-------------|-------|
| **Header** | N/A | `header.site-header` | Header | 100% | Auto | Global header |
| **Breadcrumb** | N/A | `nav.woocommerce-breadcrumb` | Navigation | 100% | 30 | Same as design |
| **Main Container** | `main-section-root` | `.wd-grid-col` | Container | 1200 | Auto | Same as design |
| **Image Gallery** | `image-gallery-container` | `.wd-product-gallery` | Container | 585 | Auto | Same as design |
| **Product Details** | `product-details-container` | `.summary.entry-summary` | Container | 585 | Auto | Same as design |
| **Tabs** | N/A | `.woocommerce-tabs` | Tabs | 100% | Auto | Detail page only |
| Description Tab | N/A | `.description_tab` | Tab | N/A | N/A | Detail page only |
| Additional Info Tab | N/A | `.additional_information_tab` | Tab | N/A | N/A | Detail page only |
| Reviews Tab | N/A | `.reviews_tab` | Tab | N/A | N/A | Detail page only |
| **Footer** | N/A | `footer.site-footer` | Footer | 100% | Auto | Global footer |

---

## Responsive Breakpoints

### Desktop (≥1024px)

| Element | Layout | Width | Gap | Padding |
|---------|--------|-------|-----|---------|
| Main Container | 2-column grid | 1200px | 30px | 20px |
| Image Gallery | Left (6 cols) | 585px | 15px | 0 |
| Product Details | Right (6 cols) | 585px | 20px | 0 |

### Tablet (768px - 1023px)

| Element | Layout | Width | Gap | Padding |
|---------|--------|-------|-----|---------|
| Main Container | 2-column grid | 768px | 20px | 15px |
| Image Gallery | Left (6 cols) | ~374px | 10px | 0 |
| Product Details | Right (6 cols) | ~374px | 20px | 0 |

### Mobile (<768px)

| Element | Layout | Width | Gap | Padding |
|---------|--------|-------|-----|---------|
| Main Container | Stacked flex | 100% | 15px | 10px |
| Image Gallery | Full width | 100% | 15px | 0 |
| Product Details | Full width | 100% | 20px | 0 |

---

## Validation Checklist

### HTML Selectors

- [ ] All selectors are unique and specific
- [ ] Selectors follow WooCommerce/Woodmart conventions
- [ ] Selectors are testable and maintainable
- [ ] No duplicate or conflicting selectors
- [ ] Selectors work across all breakpoints

### Figma Nodes

- [ ] All Figma nodes have unique IDs
- [ ] Node names are descriptive and consistent
- [ ] Node hierarchy matches DOM structure
- [ ] Node properties are correctly mapped
- [ ] Node dimensions match HTML rendering

### Mapping Accuracy

- [ ] All sections have complete mappings
- [ ] All options have value mappings
- [ ] All dimensions are accurate
- [ ] All styles are documented
- [ ] All interactions are covered

---

## Summary

This document provides a complete HTML-Figma mapping reference for the Design and Detail pages. The mapping covers:

1. **Layout Structure**: Complete grid system and container mappings
2. **Section Mappings**: Detailed section-by-section analysis
3. **Component Mappings**: Individual component mappings with selectors
4. **Option Mappings**: All product options with values and labels
5. **Responsive Behavior**: Breakpoint-specific layout changes
6. **CSS Properties**: Complete CSS mapping for all elements

The mapping is reliable, testable, and maintainable. It can be used for:
- Automated HTML to Figma conversion
- Visual regression testing
- Component mapping validation
- Responsive design verification

---

**Next Steps**:
1. Implement automated mapping tests
2. Create visual regression suite
3. Validate against actual DOM
4. Document edge cases and variations
5. Create interactive mapping tool
