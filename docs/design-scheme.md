# Pisara design scheme

_Version 2, December 13, 2026: "the line diagram". This replaces version 1 (Fjord navy, Mist, cherry and cyan, with Libre Baskerville and Karla). Only the name and the river-stone logo carry over, and the logo is now ink._

Each topic is a line of stops, and the learner moves one stop a day. The page is white with ink text, and has one warm accent for the stop you're on and the one thing to do next. Everything else is held back so that the line and the lesson stand out.

## 1. Colors

The palette is ink and one accent. Use the token names in code: Tailwind theme and the CSS variables in `app/globals.css`. Every pair is checked by `lib/a11y/color-pairs.ts` on each pull request. Text meets WCAG 2.2 AA (4.5:1) and borders, focus rings and controls meet 3:1, in both modes.

| Token | Light | Dark | Use |
|---|---|---|---|
| `page` | `#FFFFFF` | `#121416` | Page background |
| `surface` | `#F6F6F4` | `#1A1D20` | Rare quiet panels, such as the danger button fill |
| `text` | `#16191C` | `#EDEEEF` | Body text, headings and the line itself |
| `textMuted` | `#5E6369` | `#A9AEB3` | Dates, reading time, notes under titles, category headings |
| `border` | `#777C82` | `#7C8288` | Inputs, quiz options, hollow stops |
| `hairline` | `#E3E4E6` | `#2C3035` | Rules between list rows, and the line beyond where you are |
| `primary` | `#16191C` | `#EDEEEF` | Links and quiet buttons (ink) |
| `primaryText` | `#FFFFFF` | `#121416` | Text on ink fills |
| `accent` / `bright` | `#B8490C` | `#F08A4B` | Today's stop ring, the one main button, link hover |
| `brightText` | `#FFFFFF` | `#121416` | Text on the accent button |
| `accentFill` | `#FCEBDD` | `#3A2417` | Inside the ready-stop ring, selection, gentle "already on" notes |
| `accentFillText` | `#16191C` | `#EDEEEF` | Text on `accentFill` |
| `focusRing` | `#16191C` | `#EDEEEF` | 3px keyboard focus outline, 2px offset |
| `success` / `successBg` | `#1E6B47` / `#EAF4EE` | `#7CD3A6` / `#12301F` | The learner's right pick, with a check and "Correct" |
| `danger` / `dangerBg` | `#B42318` / `#FDEDEB` | `#FF8A80` / `#3A1714` | A missed answer (cross and "Not quite"), form errors, delete |

**The accent is rare.** It marks today's stop and the single main action on a screen, such as "Begin lesson", "Sign up" or "Continue". Every other button is ink. If two orange things compete on one screen, one of them is wrong. On pages that show many lines at once (Progress), the focus ring turns ink (`quietFocus`) so the accent isn't repeated.

**Links** are ink and underlined. On hover they turn accent and lose the underline. Dark mode follows the device setting.

There are no gradients, shadows, tinted backgrounds or decorative colors.

## 2. Type

There's one family: **Source Sans 3**, loaded with `next/font` (`--font-source-sans`).

| Role | Size / leading | Weight |
|---|---|---|
| Page title (`PageTitle`) | 34px, 42px from `sm` / 1.08, −0.02em | 300 (light) |
| Lesson title | 32px+ / 1.15 | 300 |
| Section heading (h2) | 22px | 600 |
| Body and UI | 17px / 1.55 | 400 |
| Lesson text (`.prose-lesson`) | 18px / 1.75, max 65ch | 400 |
| Meta (dates, minutes, stop N of M) | 15px | 400, `textMuted` |
| Dense tables (author runs) | 14px, 15px from `sm` | 400 |

- Headings use `text-wrap: balance` and −0.01em tracking. Numbers use tabular figures everywhere.
- Large titles are light, and section headings are semibold. Contrast comes from that size and weight jump, not from color.
- There are **no eyebrows**: no small uppercase labels above headings. Context goes in a quiet note *under* the title.

## 3. The line

The line is the signature element (`components/path-line.tsx`, data from `lib/jobs/path.ts`). It runs vertically, with a 3px rail 19px from the left edge of its column.

| Stop | Mark | Meaning |
|---|---|---|
| Read | Solid ink dot, 13px | Done. Meta shows the short date ("Read Dec 7") |
| Ready | 28px accent ring with an `accentFill` center | Today's or a waiting lesson; the one you can open |
| Ahead | Hollow dot with a `border` color edge | Not yet delivered; shown, but can't be opened |
| Goal | Rounded square, solid once reached | The topic's goal, at the end of the line |

- The rail is ink up to where you are, then `hairline` after it. Skipped runs of stops collapse into a dashed gap with a count ("3 earlier stops", "4 more stops").
- Pages choose the window size: Home shows up to 3 stops each side of the focus, Progress 2, the lesson page shows 1 on each side, and the topic page shows the whole path.
- The other uses of the motif follow the same marks:
  - `StepsLine` for sign-up: Your email / Pick topics / First lesson.
  - The recap's question dots.
  - History's ink timeline.
  - The hero illustration on the landing page.

## 4. Layout and shape

- **Ruled lists, not cards.** Rows are separated by `hairline` rules. A section that closes a page (the sign-up offer, "What's next") gets a full-weight ink rule above it. There are no card containers, stat tiles or progress bars, and there's no `Card` component.
- **Buttons are pills**, at least 44px tall and semibold. They come in four variants:
  - `primary` (accent), for the one main action.
  - `secondary` (ink outline, which fills ink on hover).
  - `quiet` (an underlined ink link with no padding).
  - `danger` (a crimson outline).
- **Inputs** have 10px corners and a `border` outline that turns ink on hover and focus. They're at least 48px tall.
- **Widths:** the app column is `max-w-5xl` and lessons are `44rem`. The line keeps its 19px rail at every width, so it works on 320px screens without sideways scrolling.
- **Spacing steps** (px): 4, 8, 12, 16, 24, 32, 48, 64. Sections are separated by space and a rule, never by boxes.

## 5. Interest levels

There are three named levels plus Off. They're shown as radio pills in `components/interest-control.tsx`, never as numbers.

| Label | Stored | Picking weight |
|---|---|---|
| Off | 0 | Not picked |
| Now and then | 1 | 1 |
| Regularly | 3 | 3 |
| Often | 5 | 5 |

## 6. Logo

The river stone with a drop worn through it stays, from the saying "drop by drop wears away the stone". Since December 13, 2026 it is drawn in ink, not navy.

| Part | Light mode | Dark mode | App icon |
|---|---|---|---|
| Stone and wordmark | `#16191C` | `#EDEEEF` | `#EDEEEF` on `#16191C` |
| Light and worn rim | `#4A5056` | `#A9AEB3` | `#A9AEB3` |

The stone is at least 16:1 against the page and surface in both modes, and the shade is at least 7.5:1. Logos are exempt from WCAG contrast rules, so these colors aren't in `lib/a11y/color-pairs.ts`.

Files live in `public/brand/`:
- Horizontal, stacked and icon-only versions, each in `-light` and `-dark`.
- `-ink` and `-white` one-color versions.
- The app icon, as SVG and as 512px and 1024px PNGs.

In the app, the wordmark is a CSS mask of `pisara-logo-horizontal-ink.svg` filled with `text` (`Wordmark` in `components/ui.tsx`). The browser icons are `app/icon.svg` (which switches for dark mode), `app/favicon.ico` (16, 32 and 48px, from `pisara-icon-light.svg`) and `app/apple-icon.png` (180px, from the app icon). If an SVG changes, re-render the PNGs and the favicon from it.

The rules:
- Keep clear space around the logo at least as wide as the drop.
- Don't use the icon below 16px or the horizontal logo below 20px tall.
- Don't recolor, stretch, rotate or add effects to the logo.
- Don't use the accent in the logo.

## 7. Email

The emails are in `lib/email/templates.ts`.
- Inline styles only: Source Sans 3 with system fallbacks, and ink text on white.
- One accent pill for the action.
- The daily lesson sits beside a 3px ink rail, echoing the line.
- No images, web fonts or SVG, since email clients strip them.
- The footer is muted, above a hairline rule, with Email settings, Stop these emails and Privacy.

## 8. Rules of thumb

- One accent per screen. A second one needs a reason.
- Show standing in words ("Beginner", "stop 5 of 12"), never with bars, percentages or scores beyond a quiz result.
- Milestones and copy never mention days in a row or missed days (design.md section 5.5).
- A missed answer is crimson with a cross and "Not quite". After a miss, the right answer is named in plain text ("The answer: …"), not lit up.
- Any new color goes into `lib/a11y/color-pairs.ts` first, with every pair it's used in.
