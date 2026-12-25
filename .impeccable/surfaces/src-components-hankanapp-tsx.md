---
version: 1
slug: "src-components-hankanapp-tsx"
primary_target: "src/components/HankanApp.tsx"
related_targets: ["src/components/CurriculumView.tsx","src/components/HskCourseView.tsx","src/components/LessonView.tsx","src/components/LookupView.tsx","src/components/SrsView.tsx","src/components/LibraryView.tsx"]
---

# Surface Brief: Hankan Redesign

- **Scope:** Full UI & UX redesign across the entire Hankan app (`Lộ trình`, `Học phần HSK`, `Tra cứu`, `Thư viện`, `Ôn tập SRS`, `LessonView`, `StrokeOrderViewer`, `MappingModal`).
- **Mode:** Operate (with Read ergonomics in lesson readers and library reference panels).
- **Audience & Job:** Vietnamese solo self-learner running focused 15–30 minute daily sessions combining new HSK lessons, SRS reviews, and rapid HSK ↔ JLPT cross-lookup.
- **Constraints:** Preserve all 5 capabilities, IndexedDB (`hankan-v1`) compatibility, Backup JSON import/export, zero Coursera links inside `Học phần HSK`, Vietnamese copy, light & dark modes, and WCAG contrast >= 4.5:1.

## Direction contract

- **THESIS:** Hankan reads and operates like a modern two-color bilingual print dictionary — replacing cluttered neutral rounded cards and pastel pill soup with an unmistakable split between cinnabar-vermilion Chinese (HSK) and indigo-teal Japanese (JLPT) across hairline-ruled sheets.
- **OWN-WORLD:** Deep ink-navy persistent left navigation rail (`#142033`), cool uncoated paper workspace (`#F5F7FA`) with flat `#FFFFFF` ruled sheets (`1px #D8DFE9`, zero drop shadows), cinnabar-vermilion Chinese ink (`#B93226`), indigo-teal Japanese ink (`#155A75`), pine-green cognate markers (`#146346`), and warm ochre-amber false-friend warning tints (`#9A4D06` on `#FEF6E7` with full border and leading icon). Be Vietnam Pro UI typography paired with high-legibility CJK system stacks and tabular numerals.
- **STORY:** Open the app, immediately see today's mission (`1 bài mới` + due SRS count) and the two-color language legend on the rail, jump into the next parallel lesson or cross-lookup sheet, inspect large baseline-locked Hanzi vs Kanji with instant TTS and SVG stroke order, and spot every false-friend trap at a glance.
- **FIRST VIEWPORT:** Persistent 236px ink-navy left rail on desktop (compact ink-navy top bar + horizontal nav on mobile) paired with a wide cool-paper workspace: crisp page header with direct `Học tiếp` / `Ôn SRS` primary controls, a slim ruled session strip (tabular counts), HSK 1–6 level tab bar, and flat ruled lesson cards/rows showing Chinese vs Japanese scope clearly.
- **FORM:** Chosen user selection (`Song ngữ Ấn phẩm`, IMPECCABLE’S PICK from round 1), list position #1 (grounded), seed:f4a1de5e425e7a20.
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
