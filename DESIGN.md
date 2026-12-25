---
name: Hankan
description: Modern two-color bilingual print dictionary for parallel HSK 1–6 and JLPT N5–N4 study.
colors:
  paper-bg: "#f4f6f9"
  sheet-white: "#ffffff"
  surface-muted: "#eef2f6"
  surface-secondary: "#edf1f6"
  ink-navy: "#141c2b"
  ink-muted: "#506078"
  rail-navy: "#162236"
  rail-elevated: "#22324d"
  rail-fg: "#e7edf5"
  rail-muted: "#9eb1cc"
  rule-border: "#d4dce6"
  rule-subtle: "#e4eaf2"
  input-border: "#c6d0de"
  cinnabar-zh: "#ad2c20"
  cinnabar-soft: "#fcf1ef"
  cinnabar-border: "#eac4be"
  indigo-teal-ja: "#145670"
  indigo-teal-soft: "#edf5f8"
  indigo-teal-border: "#b8d6e3"
  ochre-warn: "#8f4604"
  ochre-soft: "#fef5e3"
  ochre-border: "#e6c27a"
  pine-ok: "#135e42"
  pine-soft: "#ebf6f1"
  pine-border: "#b1dbc8"
  plum-custom: "#563291"
  plum-soft: "#f4effb"
  plum-border: "#d4c3ed"
typography:
  page-title:
    fontFamily: "Be Vietnam Pro, PingFang SC, Microsoft YaHei, Hiragino Sans, Yu Gothic, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  section-heading:
    fontFamily: "Be Vietnam Pro, PingFang SC, Microsoft YaHei, Hiragino Sans, Yu Gothic, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  headword-cjk:
    fontFamily: "Be Vietnam Pro, PingFang SC, Microsoft YaHei, Hiragino Sans, Yu Gothic, system-ui, sans-serif"
    fontSize: "1.625rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.01em"
  headword-flashcard:
    fontFamily: "Be Vietnam Pro, PingFang SC, Microsoft YaHei, Hiragino Sans, Yu Gothic, system-ui, sans-serif"
    fontSize: "3rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Be Vietnam Pro, PingFang SC, Microsoft YaHei, Hiragino Sans, Yu Gothic, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  label:
    fontFamily: "Be Vietnam Pro, PingFang SC, Microsoft YaHei, Hiragino Sans, Yu Gothic, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.04em"
rounded:
  sm: "6px"
  md: "8px"
  lg: "10px"
  xl: "14px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.rail-navy}"
    textColor: "{colors.sheet-white}"
    rounded: "{rounded.md}"
    padding: "8px 14px"
    height: "36px"
  button-outline:
    backgroundColor: "{colors.sheet-white}"
    textColor: "{colors.ink-navy}"
    rounded: "{rounded.md}"
    padding: "8px 14px"
    height: "36px"
  input-search:
    backgroundColor: "{colors.sheet-white}"
    textColor: "{colors.ink-navy}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
    height: "44px"
  badge-zh:
    backgroundColor: "{colors.cinnabar-soft}"
    textColor: "{colors.cinnabar-zh}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
  badge-ja:
    backgroundColor: "{colors.indigo-teal-soft}"
    textColor: "{colors.indigo-teal-ja}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
  badge-warn:
    backgroundColor: "{colors.ochre-soft}"
    textColor: "{colors.ochre-warn}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
  badge-ok:
    backgroundColor: "{colors.pine-soft}"
    textColor: "{colors.pine-ok}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
  sheet-card:
    backgroundColor: "{colors.sheet-white}"
    textColor: "{colors.ink-navy}"
    rounded: "{rounded.xl}"
    padding: "16px"
---

# Design System: Hankan

## Overview
**Creative North Star: "Song ngữ Ấn phẩm — The Two-Color Bilingual Print Dictionary"**

Hankan is styled as a disciplined, flat-printed reference tool where Chinese (HSK 1–6) and Japanese (JLPT N5–N4) never blur into undifferentiated prose. A deep ink-navy navigation rail anchors the workspace like a cloth spine, while cool uncoated paper hosts flat white ruled sheets divided by crisp 1px hairlines. Every color carries linguistic or semantic meaning so a learner scanning a lesson, lookup table, or FSRS flashcard can immediately distinguish Mandarin, Japanese, true cognates, and false-friend traps in milliseconds.

The system deliberately rejects document-like density, pastel pill soup, soft drop shadows under bordered cards, one-sided left border stripes, and Unicode emoji icons. Controls stay flat, keyboard-accessible, and quiet until interacted with, reserving cinnabar-vermilion, indigo-teal, ochre-amber, and pine-green ink strictly for language tracks and study status.

**Key Characteristics:**
- Persistent ink-navy navigation rail (`#162236`) on desktop paired with a compact single-line mobile top bar.
- Uncoated cool-paper workspace (`#f4f6f9` light, `#0e1420` dark) with flat ruled sheets (`1px #d4dce6` / `#27344b`).
- Strict two-color language coding: cinnabar-vermilion (`#ad2c20`) for Chinese HSK, indigo-teal (`#145670`) for Japanese JLPT.
- Full-border tinted alert boxes with vector `AlertTriangle` icons for false-friend traps (`#8f4604` on `#fef5e3`).
- `Be Vietnam Pro` UI typography with CJK system fallbacks and `tabular-nums` across all counts, lesson numbers, and SRS intervals.

## Colors
Restrained cool paper neutrals paired with high-contrast print-ink accents calibrated for WCAG AA (≥ 4.5:1) in both light and dark modes.

### Primary & Bilingual Language Tracks
- **Ink Navy (`#162236`)**: Persistent desktop rail spine, mobile top bar, and primary action buttons (`#e8eef6` text on dark primary inversion).
- **Cinnabar Vermilion (`#ad2c20`, dark `#f28479`)**: Chinese HSK track, headwords, active HSK level underline, and due-SRS rail badge. Soft tint `#fcf1ef` (dark `#2a1718`), border `#eac4be` (dark `#5e2d2d`).
- **Indigo Teal (`#145670`, dark `#6cc0df`)**: Japanese JLPT track, headwords, JLPT links, text selection/caret accent, and semantic mapping badges. Soft tint `#edf5f8` (dark `#102532`), border `#b8d6e3` (dark `#214c61`).

### Semantic Feedback
- **Ochre Amber (`#8f4604`, dark `#f0b657`)**: False-friend traps (`Bẫy chữ`), destructive-overwrite confirmation banners, and "Hard" SRS grade. Soft tint `#fef5e3` (dark `#2a2010`), border `#e6c27a` (dark `#63491b`).
- **Pine Green (`#135e42`, dark `#61cb9d`)**: Cognate pairs (`Đồng gốc`), completed lessons, "In SRS" state, and "Good" SRS grade. Soft tint `#ebf6f1` (dark `#10271e`), border `#b1dbc8` (dark `#20523d`).
- **Plum Custom (`#563291`, dark `#be9df2`)**: User-created custom mappings (`Tùy chỉnh`). Soft tint `#f4effb` (dark `#221936`), border `#d4c3ed` (dark `#493374`).

### Neutrals
- **Paper Background (`#f4f6f9`, dark `#0e1420`)**: Main scrollable reading surface.
- **Sheet White (`#ffffff`, dark `#151e2e`)**: Ruled dictionary sheets, cards, inputs, and table bodies.
- **Rule Border (`#d4dce6`, dark `#27344b`)** and **Subtle Rule (`#e4eaf2`, dark `#1f2b3f`)**: Outer frames and internal row/column dividers.
- **Ink Text (`#141c2b`, dark `#e8eef6`)** and **Muted Ink (`#506078`, dark `#96a8c3`)**: Body text, metadata, and secondary labels.

### Named Rules
**The One Ink Per Language Rule.** Never swap or blend Chinese and Japanese track colors: HSK headwords and tags always read in cinnabar-vermilion (`--zh`), while JLPT headwords, kana/kanji tiles, and linked video references always read in indigo-teal (`--ja`).
**The Full-Border Warning Rule.** False-friend traps (`Bẫy chữ`) and caution notes always use a full 1px border (`--warn-border`), soft ochre tint (`--warn-soft`), and a leading `AlertTriangle` vector icon — never a thick one-sided left border stripe or emoji.

## Typography
**Display / Body / CJK Stack:** `Be Vietnam Pro` (loaded via `next/font/google`, weights 400–800, `latin` + `vietnamese` subsets) paired with `"PingFang SC", "Microsoft YaHei", "Hiragino Sans", "Yu Gothic", "Noto Sans CJK SC", "Noto Sans CJK JP", system-ui, sans-serif`. Monospace (`font-mono`) is reserved strictly for grammar syntax templates, timestamps, and speaker tags.

### Hierarchy
- **Page Title** (800, `1.5rem`, line-height `1.25`, tracking `-0.02em`): Primary view headings (`Lộ trình HSK 1–6 ↔ JLPT N5–N4`, `Tra cứu từ điển song ngữ`).
- **Section Heading** (700, `1.125rem`, line-height `1.3`, tracking `-0.015em`): Selected HSK stage headings and subsection dividers.
- **Dictionary Headword** (700, `1.5rem`–`1.625rem`, line-height `1.15`): Baseline-locked Chinese Hanzi and Japanese Kanji inside two-column dictionary sheets.
- **Flashcard Prompt** (700, `3rem`, line-height `1.1`): Single-word recall target on `SrsView` front face.
- **Body** (400, `0.875rem`, line-height `1.5`): Vietnamese meanings, lesson notes, and explanations.
- **Label** (600, `0.6875rem`, line-height `1.2`, tracking `0.04em`): Uppercase column headers (`TIẾNG TRUNG · HSK`, `TIẾNG NHẬT · JLPT N5–N4`) and compact badges. All counts, progress ratios, and SRS intervals enforce `tabular-nums`.

## Layout
Landscape tablets and desktop (`>= 1024px` / `lg:`) use a two-column CSS grid: a sticky `240px` ink-navy navigation rail (`100vh`) beside a cool-paper reading column (`max-w-6xl mx-auto`). Portrait tablets (`768px–1023px` / `md:`) render a single-line ink-navy top bar with all 5 navigation items inline, preserving 100% width for content. Phones (`< 768px`) collapse into a compact top bar with a horizontally scrollable 5-item tab strip. Safe-area insets (`viewportFit: 'cover'`) are applied to header, rail, main workspace, and fixed toast.

`LessonView` renders mapped vocabulary in a balanced 50/50 two-column hairline-ruled sheet (`TIẾNG TRUNG · HSK` | `TIẾNG NHẬT · JLPT N5–N4`) and collapses unmapped HSK-only words into clean single-band rows. `LookupView` uses a three-column sheet (`minmax(0,1fr) minmax(0,1fr) 168px`) on `lg:`. Tab bars always own their own `border-b border-border` wrapper so active underlines never detach on wrap.

## Elevation & Depth
Flat print hierarchy. Cards, dictionary sheets, accordions, inputs, and buttons rely strictly on crisp `1px` borders (`--border`, `--border-subtle`) and tonal surface separation (`--background` vs `--card` vs `--muted`) with zero resting drop shadows.
- **Shadow Vocabulary**: Modal dialogs (`DialogContent`) are the sole floating layer, using `0 10px 15px -3px rgba(0, 0, 0, 0.1)` over a `bg-black/50 backdrop-blur-[1px]` scrim.

## Shapes
Clean architectural rounding without pill bloat:
- Outer ruled sheets and modal dialogs: `12px–14px` radius (`rounded-xl`).
- Buttons, inputs, selects, and inline warning boxes: `8px` radius (`rounded-md`).
- Status and language badges: `6px` radius (`rounded-md`) or compact pills only for rail numeric counters (`rounded-full`).

## Components
- **Navigation Rail (`HankanApp`)**: Sticky `240px` `#162236` column (`>= 1024px`) holding wordmark (`漢缶 Hankan`), 5 nav rows (dynamic due-SRS pill in `--zh` shown **only** when `dueCount > 0`), and aligned bottom `Sao lưu` (`h-9`) + theme toggle (`size-9`) controls.
- **Ruled Bilingual Sheet (`LookupView`, `LessonView`)**: Outer `1px` bordered white sheet with `#eef2f6` uppercase column header strip separating `--zh` and `--ja` tracks, locked CJK headword rows with per-track audio buttons, inline per-word `+ SRS` / `Đã SRS` controls, and full-border `--warn` `Bẫy chữ` callout below every false-friend pair (even when `note` is empty).
- **Hanzi Stroke Link (`HanziStrokeLink`)**: Individual Chinese characters carry a subtle dotted underline on both desktop and touch (`hover` upgrades to solid) opening `https://www.strokeorder.com/chinese/<ch>` in a new tab with explicit Vietnamese `aria-label`.
- **Undoable Toast & Backup Preview (`HankanApp`)**: Fixed toast stays `6s` for undoable actions (`Hoàn tác`) and `7s` for errors, with an explicit dismiss button; JSON backup import displays a full-border `--warn` confirmation preview comparing current vs incoming counts before overwriting.
- **Buttons (`ui/button.tsx`)**: Flat `36px` default height (`32px` compact; `>= 40px` on `pointer: coarse`), crisp `2px` focus-visible ring in `--ring`. Variants: `default` (ink-navy), `outline` (white + `1px --input`), `secondary`, `ghost`, `destructive`, `link` (`--ja`).
- **Badges (`ui/badge.tsx`)**: Zero transition flicker (no `transition-colors`), `11px` semibold `tabular-nums`, semantic variants `zh`, `ja`, `warn`, `ok`, `outline`, `secondary`.
- **Inputs (`ui/input.tsx`)**: Flat `36px`–`44px` height, `1px --input`, zero transition flicker on theme toggle, `caret-color: var(--ja)`.
- **HSK Module Accordion & Tablist (`HskCourseView`, `CurriculumView`)**: Scroll-snap horizontal tablist with fade-edge CSS masks, roving `tabIndex`, arrow-key navigation, and active `2.5px` `--zh` bottom bar; native `<details class="hsk-module">` accordions with animated chevron rotation and `interpolate-size: allow-keywords`.

## Do's and Don'ts
### Do:
- **Do** use `var(--zh)` for Chinese HSK elements, `var(--ja)` for Japanese JLPT elements, `var(--ok)` for cognates/completion, and `var(--warn)` with `AlertTriangle` for false friends across both light and dark modes.
- **Do** declare elevation once using flat `1px` borders (`border-border` / `border-border-subtle`) and keep cards shadow-free.
- **Do** apply `tabular-nums` to all numeric badges, progress counts, stroke counters, and SRS intervals.
- **Do** omit `transition-colors` on form inputs and badges so light/dark theme switching renders instantaneously without mid-fade gray states.
- **Do** keep `Học phần HSK` free of Coursera links and labels while preserving provenance inside `Lộ trình` and `Thư viện`.

### Don't:
- **Don't** add thick one-sided border stripes (`border-l-4`) to rounded cards or warning boxes.
- **Don't** use Unicode emoji or symbol glyphs (`⚠`, `🔊`) in place of `lucide-react` vector icons.
- **Don't** display arbitrary sliced Hanzi pairs (`leadChars.slice(0, 2).join('')`) as word chips — they create meaningless or misleading bigrams.
- **Don't** stack drop shadows under `1px` borders or nest bordered cards inside bordered cards without clear dictionary-row rules.
- **Don't** place kicker/eyebrow labels above page or section headings.
