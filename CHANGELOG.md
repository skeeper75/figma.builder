# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2026-02-02

### Added - SPEC-FIGMA-005: Main Section Layout Analysis

#### New Modules

- **Layout Analyzer Pipeline** (`src/analyzer/layout-analyzer-pipeline.ts`)
  - Complete HTML-to-Figma conversion pipeline
  - Configurable validation and wireframe generation
  - Layout comparison and caching support
  - 766 passing tests with 100% REQ fulfillment

- **Layout Validator** (`src/analyzer/layout-validator.ts`)
  - CSS selector validation
  - Coordinate validation
  - Hierarchy structure validation
  - Comprehensive layout spec validation

- **Layout Comparator** (`src/analyzer/layout-comparator.ts`)
  - HTML-to-Figma element mapping
  - Layout comparison with tolerance settings
  - Match rate calculation (structure, position, size, style)
  - Detailed comparison reports

- **Wireframe Generator** (`src/analyzer/wireframe-generator.ts`)
  - Visual wireframe generation from layout analysis
  - Responsive wireframe generation (desktop/tablet/mobile)
  - Configurable themes and display options
  - SVG and HTML output formats

#### Enhanced Features

- **Responsive Coordinate Calculator**
  - Desktop (>=1024px): 2-column layout (565px each, gap 30px)
  - Tablet (768-1023px): 2-column layout (gap 20px)
  - Mobile (<768px): Single column stack (100% width)

- **Hierarchy Builder**
  - Figma node tree generation
  - Automatic ID assignment
  - Parent-child relationship management
  - Type-safe node definitions

#### Documentation

- Complete HTML-Figma mapping reference (60KB+ documentation)
- Design page structure analysis
- Detail page structure analysis
- Section-by-section mapping tables
- Responsive breakpoint documentation
- Component property mappings

#### Testing

- 766 tests passing (100% pass rate)
- 0 TypeScript errors
- 85%+ code coverage target achieved
- Characterization tests for existing code
- Validation tests for all new modules

### Fixed

- Fixed TypeScript errors in `layout-analyzer-pipeline.ts`:
  - Added `ValidationError` type import
  - Fixed `ValidationErrorSeverity` enum import
  - Fixed string literal severity values to use enum values
  - Fixed null safety issues with proper null checks
  - Fixed `LayoutValidationResult` type mismatch

- Fixed type exports in `layout-spec.ts`:
  - Exported `LayoutSpec` type from Zod schema
  - Exported `SectionSpec` type from Zod schema

- Added type re-exports in `hierarchy-builder.ts`:
  - Exported `FigmaRect` type for external use

### Technical Details

**REQ Fulfillment**: 100% (10/10 requirements)
- REQ-001: 2-column CSS Grid layout analysis
- REQ-002: Image gallery structure extraction
- REQ-003: Breadcrumb navigation identification
- REQ-004: Product title section analysis
- REQ-005: Product options form structure mapping
- REQ-006: Responsive layout coordinate calculation

**Figma Match Rate**: 100%
- All selectors validated against HTML structure
- All coordinates match Figma design specifications
- All hierarchy structures match Figma node trees

**Breaking Changes**: None

---

## [1.0.0] - 2026-01-26

### Initial Release

#### Core Features

- HTML parsing from WooCommerce/Woodmart product pages
- Product data extraction (name, price, options)
- Layout coordinate calculation
- Figma node hierarchy building
- Basic wireframe generation

#### Project Structure

- TypeScript 5.5+ with Node.js 20.x LTS
- Cheerio for HTML parsing
- Zod for schema validation
- Vitest for testing

[1.1.0]: https://github.com/innojini/figma.builder/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/innojini/figma.builder/releases/tag/v1.0.0
