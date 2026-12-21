# Design System — Editorial Engineering

## 1. Aesthetic Direction
**Editorial Engineering** combines dark independent technical publication design with Swiss-inspired asymmetric grids and sharp brutalist structure. It avoids generic centered hero templates, purple gradients, excessive rounded cards, decorative blobs, and stock illustrations.

## 2. Color Tokens (`src/app/globals.css`)

| CSS Variable | Tailwind Token | Hex | Intended Role |
| :--- | :--- | :--- | :--- |
| `--bg-primary` | `bg-bg-primary` | `#101114` | Primary canvas background |
| `--bg-secondary` | `bg-bg-secondary` | `#17191D` | Panels, cards, admin sidebar, footer |
| `--surface-elevated` | `bg-surface-elevated` | `#1E2126` | Highlighted cards, secondary surfaces |
| `--text-primary` | `text-text-primary` | `#F2F0E9` | Headings, primary interactive copy |
| `--text-secondary` | `text-text-secondary` | `#A3A6AC` | Body text, descriptions, metadata |
| `--accent-lime` | `text-accent-lime` | `#C5F36B` | Primary CTA, active indicators, terminal prompt, hover accents |
| `--accent-muted` | `text-accent-muted` | `#8293A6` | Organization labels, secondary tech metadata |
| `--border-subtle` | `border-border-subtle` | `#303239` | Crisp `1px` structural hairline borders |
| `--danger` | `text-danger` | `#E5534B` | Destructive actions and error states |

## 3. Typography (`next/font/google`)
- **Display (`font-display`):** `Space Grotesk` — tight tracking (`-0.025em`) for editorial H1–H4 headings.
- **Body (`font-sans`):** `Inter` — 16px–18px base, `1.65–1.75` line-height for comfortable long-form reading.
- **Technical / Code (`font-mono`):** `JetBrains Mono` — section indices (`[01] // SELECTED_WORK`), dates, proficiency labels, buttons, terminal shell, and syntax-highlighted code.

## 4. Layout & Component Primitives
- **Container (`EditorialContainer`):** `max-w-7xl` with responsive horizontal padding (`px-4 sm:px-6 lg:px-8`).
- **Section Headers (`SectionHeader`):** 12-column asymmetric split with monospace index + label on the left and concise engineering context on the right.
- **Project Cards (`ProjectCard`):** Three distinct editorial variants (`featured-wide`, `editorial-split`, `compact-mono`) with an original CSS blueprint grid fallback when no cover image is uploaded.
- **Buttons (`Button`):** Sharp edges, uppercase monospace tracking, four variants (`primary`, `secondary`, `ghost`, `danger`), and four sizes (`sm`, `md`, `lg`, `icon`).

## 5. Motion & Accessibility Rules
- Unified cubic-bezier easing `[0.22, 1, 0.36, 1]` animating strictly `transform` and `opacity`.
- `<MotionConfig reducedMotion="user">` disables animations automatically when OS reduced motion is active.
- Custom cursor activates strictly on `(pointer: fine) and (hover: hover)` without hiding the native browser cursor.
- `:focus-visible` renders a high-contrast `2px solid #C5F36B` outline on all focusable controls.