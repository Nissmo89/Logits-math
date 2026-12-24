# Logits — Design Tokens

## 1. Token status

This file separates **observed reference values** from **Logits recommendations**.

- The observed colors below were sampled from the rendered four-page Deep-ML PDF. They are useful reference values, not a claim that the original source defines the same CSS variables.
- Font family names are confirmed by the PDF's embedded font list, but exact weights and sizes are approximated from the page rendering.
- Spacing, radii, type scales, breakpoints, and layout widths are recommended Logits defaults. They are not measurements of the original CSS.
- The PDF shows a light theme. Dark-theme values are intentionally not fabricated here.

## 2. Color tokens

### 2.1 Neutral foundation

| Token | Value | Use | Evidence |
|---|---|---|---|
| `color.canvas` | `#FAFAFA` | Main lesson/workspace background | Sampled frequently from page 1–2. |
| `color.surface` | `#FFFFFF` | Concept, playground, practice, resource cards | Dominant page/card surface. |
| `color.surface-subtle` | `#F4F4F5` | Disabled controls and subtle secondary surfaces | Sampled from control backgrounds. |
| `color.border` | `#E4E4E7` | Card, input, option, and divider outlines | Repeated structural border color. |
| `color.border-strong` | `#D4D4D8` | More prominent outlines where needed | Derived from the same neutral family; use sparingly. |
| `color.text` | `#18181B` | Main heading and body text | Sampled from rendered page. |
| `color.text-secondary` | `#52525B` | Secondary body labels and option text | Neutral text family, visually estimated. |
| `color.text-muted` | `#71717A` | Section labels, metadata, helper copy | Sampled from rendered page. |
| `color.text-disabled` | `#A1A1AA` | Disabled labels and inactive controls | Proposed neutral disabled state. |

### 2.2 Semantic accents

| Token | Value | Use | Evidence |
|---|---|---|---|
| `color.accent` | `#3B82F6` | Active slider track/handle, selected interactive state, focus accent | Exact recurring blue sample on page 1. |
| `color.accent-hover` | `#2563EB` | Hover/pressed accent | Proposed state derived from the same blue family. |
| `color.success` | `#16A34A` | Success text, solved label, check icon | Sampled from the solved practice card on page 2. |
| `color.success-border` | `#86EFAC` | Solved card outline | Exact recurring outline sample on page 2. |
| `color.success-soft` | `#F0FDF4` | Optional subtle success surface | Proposed; use only for small feedback, not a full card fill by default. |
| `color.warning` | `#A16207` | Difficulty label and warning text | Sampled amber-brown text on page 1. |
| `color.warning-dot` | `#FCBA04` | Small difficulty indicator | Dominant sampled amber indicator. |
| `color.warning-accent` | `#F59E0B` | Secondary warning marker | Sampled orange/amber detail on page 2. |
| `color.danger` | `#DC2626` | Incorrect/error feedback | Proposed semantic token; not shown clearly in the PDF. |

### 2.3 Usage rules

- Keep the neutral foundation dominant. The reference is mostly white, pale gray, dark text, and thin borders.
- Blue indicates interaction, not generic decoration. Use it for active controls, focus, and selected elements.
- Green means a verified successful result. Do not use green for an unverified optimistic state.
- Amber is for difficulty or caution, not a generic attention-grabbing badge.
- Red is reserved for errors or incorrect answers. Do not use it for ordinary incomplete progress.
- Avoid large saturated fills. A quiet outline and an explicit label are usually enough.
- Do not encode any state by color alone; pair it with text, iconography, or shape.

## 3. Typography tokens

### 3.1 Font families

| Token | Stack | Intended use |
|---|---|---|
| `font.ui` | `Inter, "Segoe UI", Arial, sans-serif` | Headings, reading text, UI labels, buttons, feedback. |
| `font.mono` | `"JetBrains Mono", Consolas, "SFMono-Regular", monospace` | Code, graph values, variable names, equations, test output, precise numeric controls. |

The embedded PDF font list contains Inter, JetBrains Mono, Consolas, Segoe UI, and Arial. Inter and JetBrains Mono are the clearest matches for the visible application typography. Keep fallbacks because not every platform has both fonts installed.

### 3.2 Type scale

| Token | Size | Weight | Line height | Use |
|---|---:|---:|---:|---|
| `type.xs` | 12px | 500–600 | 16px | Metadata, practice counter, compact labels. |
| `type.sm` | 14px | 400–500 | 20px | Helper text, button labels, secondary copy. |
| `type.md` | 16px | 400 | 25–26px | Default body copy and question text. |
| `type.lg` | 18px | 500–600 | 26px | Card prompts and resource titles. |
| `type.xl` | 20px | 600 | 28px | Secondary headings. |
| `type.2xl` | 24px | 650–700 | 30px | Section or compact page heading. |
| `type.display` | 32px | 700 | 38–40px | Main lesson title on desktop. |

These values are Logits starting points. Use responsive title sizing on narrow screens; do not reduce body text to fit more content.

### 3.3 Typography rules

- Body copy should remain readable at 16px by default.
- Keep paragraph measure around 60–80 characters for long explanations.
- Use uppercase section labels only for small structural labels such as `CONCEPT` or `PLAYGROUND`; do not uppercase full explanations.
- Use weight and size to establish hierarchy. Do not rely on many accent colors.
- Use monospace for aligned technical values, not for all headings.
- Equations may use a math renderer when notation becomes complex; plain text is acceptable for short formulas.

## 4. Spacing and layout tokens

Use a 4px base unit. The table is a recommended Logits scale.

| Token | Value | Typical use |
|---|---:|---|
| `space.1` | 4px | Icon-to-label micro gap. |
| `space.2` | 8px | Tight control spacing. |
| `space.3` | 12px | Input padding gap and compact internal spacing. |
| `space.4` | 16px | Default component gap. |
| `space.5` | 20px | Card internal spacing on compact surfaces. |
| `space.6` | 24px | Standard card padding and section gap. |
| `space.8` | 32px | Major vertical separation. |
| `space.10` | 40px | Lesson section separation. |
| `space.12` | 48px | Large visual breathing room. |
| `space.16` | 64px | Page-level separation. |

Recommended layout constraints:

| Token | Value | Use |
|---|---:|---|
| `layout.content-max` | 1120px | Maximum lesson content width. |
| `layout.reading-max` | 760px | Long-form explanation measure. |
| `layout.playground-min-height` | 360px | Default minimum for a substantial desktop playground; content may grow. |
| `layout.header-height` | 64px | Compact application header starting point. |
| `layout.mobile-gutter` | 16px | Page gutter on narrow screens. |
| `layout.desktop-gutter` | 32px | Page gutter on desktop. |

The reference gives the playground substantially more space than the Concept card. Preserve that hierarchy rather than assigning the same height to every section.

## 5. Shape, border, and elevation tokens

| Token | Value | Use |
|---|---:|---|
| `radius.control` | 8px | Text inputs, option rows, compact buttons. |
| `radius.card` | 12px | Concept, playground, practice, and resource cards. |
| `radius.dialog` | 16px | Large overlays, if used. |
| `radius.pill` | 999px | Difficulty and metadata pills. |
| `border.width` | 1px | Default structural border. |
| `border.focus-width` | 2px | Visible keyboard focus indicator. |
| `shadow.card` | `none` | Default lesson cards. |
| `shadow.popover` | `0 4px 16px rgba(24, 24, 27, 0.08)` | Popovers or overlays only. |

Use border and spacing rather than strong shadows to separate content. The reference cards are visually quiet.

## 6. Control tokens

| Control | Recommended values |
|---|---|
| Input height | 44px minimum. |
| Button height | 36–40px compact; 44px on touch-first layouts. |
| Option row height | 52–60px depending on text wrapping. |
| Checkbox/radio target | At least 24px visual control inside a 44px or larger target. |
| Slider thumb | 16–20px diameter. |
| Focus outline | 2px accent with 2px offset; visible against both surface and canvas. |
| Disabled opacity | Prefer semantic foreground/background tokens over opacity-only fading. |

## 7. Motion tokens

Motion is not prominent in the PDF. These are Logits recommendations.

| Token | Value | Use |
|---|---:|---|
| `motion.fast` | 120ms | Hover, focus, small state change. |
| `motion.normal` | 180ms | Disclosure, option selection, feedback reveal. |
| `motion.slow` | 280ms | Playground transitions where the learner needs to follow a change. |
| `motion.easing` | `cubic-bezier(0.2, 0, 0, 1)` | Calm standard transition. |

Do not animate a graph continuously. Animate only the causal change that helps a learner understand an operation. Respect reduced-motion settings.

## 8. Responsive breakpoints

These are implementation defaults, not measurements from the PDF.

| Token | Width | Behavior |
|---|---:|---|
| `breakpoint.sm` | 640px | Small-screen layout changes; compact metadata wrapping. |
| `breakpoint.md` | 768px | Tablet layout; stacked actions and playground controls. |
| `breakpoint.lg` | 1024px | Wider lesson composition; larger playground canvas. |
| `breakpoint.xl` | 1280px | Full content width with desktop spacing. |

Prefer content-driven wrapping over breakpoint-only layout rules. The graph may need its own responsive renderer rather than being scaled down.

## 9. CSS custom properties starter

```css
:root {
  color-scheme: light;

  --color-canvas: #FAFAFA;
  --color-surface: #FFFFFF;
  --color-surface-subtle: #F4F4F5;
  --color-border: #E4E4E7;
  --color-border-strong: #D4D4D8;

  --color-text: #18181B;
  --color-text-secondary: #52525B;
  --color-text-muted: #71717A;
  --color-text-disabled: #A1A1AA;

  --color-accent: #3B82F6;
  --color-accent-hover: #2563EB;
  --color-success: #16A34A;
  --color-success-border: #86EFAC;
  --color-success-soft: #F0FDF4;
  --color-warning: #A16207;
  --color-warning-dot: #FCBA04;
  --color-warning-accent: #F59E0B;
  --color-danger: #DC2626;

  --font-ui: Inter, "Segoe UI", Arial, sans-serif;
  --font-mono: "JetBrains Mono", Consolas, "SFMono-Regular", monospace;

  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;

  --radius-control: 8px;
  --radius-card: 12px;
  --radius-dialog: 16px;
  --radius-pill: 999px;

  --border-width: 1px;
  --focus-width: 2px;
}
```

## 10. Dark theme status

The PDF includes a theme control, but the captured lesson is light. Do not derive a dark theme by mechanically inverting the light values. Define and review a separate dark palette when the Logits dark theme is implemented. It must preserve:

- readable primary and secondary text;
- visible but quiet card boundaries;
- accessible focus indicators;
- distinct success, warning, and error states;
- readable code/graph labels;
- a clear distinction between page background and interactive surface.

## 11. Token governance

- Components consume semantic tokens, not raw hex values.
- New colors require a semantic reason and a contrast check.
- Do not introduce a new radius for one isolated component without a reusable need.
- Changes to tokens should be reviewed against Concept, Playground, Practice, disabled, focus, success, and error states.
- Keep reference-observed values and Logits-only proposals distinguishable during future revisions.
