# Mockup vs site audit · 2026-12-05

Mockup: `design/andrianleah-landing.figcraft`, frames Desktop · Light (1440), Desktop · Dark, Mobile · Light (390).
Site: dev server, measured at a 1440 px content width (1455 px window minus a 15 px scrollbar) and 390 px.
Design system (Foundations page): 22 colours, 27 text styles, spacing 2 4 8 12 16 24 32 40 56 64 112,
grid 90/24/48 (mobile 4 columns, 16/20), radius 0, strokes 2 (rule) and 1.5 (border).

## Decisions (2026-12-05, Andrian)

1. Phones follow Mobile · Light as designed: short mobile copy, condensed sections.
2. Field guides follow the mockup: 304 × 400 covers, selection tag, hint line, GitHub note at the right; no "How to read" panel.
3. Where the mockup breaks its own design system, fix the mockup to the tokens first, then match the site.
4. Copy: the site's newer text wins; the mockup is updated to it.

## Desktop: done

Site (`src/styles/base.css` and the components):
- Tokens in `base.css` mirror the FigCraft file: `--space-*`, `--rule`, `--border`, one `--t-*` font per text style
  ("Auto" line height = `normal`), `--track-label`, `--track-display`, and the missing colours (panel, panel-2, on-ink,
  ink-85, ink-70, cover-ink). Components now use them.
- Top bar 56 px with the rule inside; labels 14 px tall (Auto), not 15.4; buttons 180 × 36 with 0 tracking.
- Hero: name lines 276 apart, role block at LEAH + 32 (660 × 232), title 26/34, numbers 80 %, arrow 64/56; info row
  40 below LEAH, intro and Parameters panel 40 below the info row; the hero's last block is 112 above 01.
- CAP is measured from the font (capitals are 0.8 em): 272 at 340 px, bracket 8 px right of the last glyph; label in
  Label Strong 11 with 8 % tracking, 20 px from the bracket; the crosshair starts on column 12's edge at 54 % of the caps,
  readout −160/+16 with tracking, in page coordinates.
- Parameters panel as the component: `[0]  2   8   16` text values, 12/14 rows, inset swatch mark.
- Vue collapsed repeated spaces in template text (Gantt weeks, spacing note): now JS strings.
- Gantt bars at the mockup's offsets; card C's visual centred with an 18 gap; 8 % tracking on every Mono label.
- Chapter rows: Label/TOC/Page styles and a dotted leader in text; the panel uses the label style and `--panel`.
- Field guides: 304 × 400 covers on columns 1, 4, 7; hint line; GitHub note at the right; the "How to read" panel is gone.
- Project rows: number column auto, so the text gets 637 px; Row 40, Text 15 at 85 %, Label tracking.
- Stack: rows 32 below the header, 14 px padding; About: body 32 below the header.
- Contact: 204/190 title, block 28/28/24, Contact Mono 22/32; both on-accent buttons 41 px with the border inside;
  colophon in Label 11 with tracking, keys in the same 70 % ink.

Mockup:
- CAP 272 (bracket 83–355), measuring lines and cursor bound to `accent/red` (they used #FF3B1F and #A82410).
- Crosshair on column 12's edge (x 1302); margin note copy from the site, bottom on the bracket.
- Info row 680, intro and panel 862; sections 112 apart (were 77, 89, 94); shelf 64 below its header, hint 32 below
  the shelf, projects 40 below the hint; Stack and About bodies 32 below their headers (were 28).
- Shelf gap 38, so the covers start on columns 1, 4, 7, 10 (were off the grid at 384, 720, 1056).
- Copy from the site: Work cards A–C, the CV column (label, designed CV, English/Italiano, ATS line), colophon.
- Button · On accent outline padded 10.5/14.5 so it is 41 like the filled one (was 44); Chip · Hover and the "List"
  segment get a 1 px stroke so states keep one size.
- Desktop · Dark rebuilt as a copy of Light in the Color collection's Dark mode.

## Fonts

- Geist: the site loaded 1.002 (`@fontsource/geist-sans`), ~1.2 % wider than the mockup's 1.800, so text wrapped
  differently (Work card A on 4 lines, cards 22 px taller). Now `@fontsource/geist` 5.3.0, Geist 1.800: the cards are
  446 as in the mockup and every section header is within 1 px of it.
- Big Shoulders Display 2.002 and Geist Mono 1.701 were already the same files on both sides.

## Open

- Chrome draws Big Shoulders ~1 % narrower than FigCraft with the same −1 % tracking: renderer difference, left as is.
- Chrome draws 1.5 px borders as 1 px on 1x screens (the panel is 246 instead of 247): browser behaviour.
- Component paddings 6, 10, 14, 20, 28 are not on the spacing scale (2 4 8 12 16 24 …): consistent across instances, but
  the scale could list them.

## Mobile: done

Site (below 1024 px), as Mobile · Light:
- Short copy from the mockup in `content.ts` (`HERO.short`, `WORK.shortNote`, `short` on cards and chapters,
  `STACK_SHORT`, `ABOUT.short`); chapters the mockup shows closed got short versions of their own text (1–3), 4 and 5
  keep theirs.
- Top bar 52 with the smaller badge; hero: section counter instead of column numbers, name 102/88, role block 20/20/18
  with the numbers on two lines and no arrow, no ROLE item, BASE short, items 12/0/12 with 8 gaps, full-width 40 px button.
- Section headers: title alone (Work keeps its short note), mockup line breaks via "\n" in the title.
- Work: text-only cards 16/8; Workflow: 14/8 rows, the open chapter unfolds under its row with its first passed check and
  last log line; Field guides: carousel of 304 px covers and a pager; no project rows; Stack as plain text, three groups;
  About as one paragraph; Contact: 84/76 title, one full-width button, the CV column kept (newer than the mockup),
  one-line footer.
- Sections 40 apart.

Mockup (Mobile · Light):
- Ten Mobile text styles added (Lead 17, Text 14, Card 28, Page 22, Contact 84, Role 17, Contact Mono 14, Numbers 11,
  Log 11, List 12) and every phone text set in a style; chapter names in Mobile/Body 17; counter, pager and footer in
  Mono/Label 11, the badge in Label Strong 11.
- Sections 40 apart (were 48 and 40); BASE item gap 8 like STATUS (was 6); title → text 16 in Stack and About (was 12);
  the Field guides header built like the others; About text in Mobile/Lead 17 (was 16/25).
- Copy from the site: card B ("no-code template builder"), the CV column under the contact block.
- Chapter panel bound to `surface/panel` (it stayed #0A0A0A in Dark).
