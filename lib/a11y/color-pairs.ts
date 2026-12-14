// Every foreground/background combination the UI uses, checked against WCAG 2.2 AA
// by color-pairs.test.ts on every pull request.
//
// The values are Pisara's line-diagram look: white ground, graphite ink and one
// warm accent for today's stop and the main action. Use the same values in the
// Tailwind theme (app/globals.css; globals.test.ts checks). If a pair fails, change the
// color, not the test. `hairline` is for decorative dividers only, so it has no pair.

export const colors = {
  light: {
    page: "#FFFFFF",
    surface: "#F6F6F4",
    text: "#16191C",
    textMuted: "#5E6369",
    border: "#777C82",
    hairline: "#E3E4E6",
    primary: "#16191C",
    primaryText: "#FFFFFF",
    accent: "#B8490C",
    accentFill: "#FCEBDD",
    accentFillText: "#16191C",
    bright: "#B8490C",
    brightText: "#FFFFFF",
    focusRing: "#16191C",
    success: "#1E6B47",
    successBg: "#EAF4EE",
    danger: "#B42318",
    dangerBg: "#FDEDEB",
    heroBg: "#FFFFFF",
    heroText: "#16191C",
    heroMuted: "#5E6369",
  },
  dark: {
    page: "#121416",
    surface: "#1A1D20",
    text: "#EDEEEF",
    textMuted: "#A9AEB3",
    border: "#7C8288",
    hairline: "#2C3035",
    primary: "#EDEEEF",
    primaryText: "#121416",
    accent: "#F08A4B",
    accentFill: "#3A2417",
    accentFillText: "#EDEEEF",
    bright: "#F08A4B",
    brightText: "#121416",
    focusRing: "#EDEEEF",
    success: "#7CD3A6",
    successBg: "#12301F",
    danger: "#FF8A80",
    dangerBg: "#3A1714",
    heroBg: "#121416",
    heroText: "#EDEEEF",
    heroMuted: "#A9AEB3",
  },
} as const;

type Mode = keyof typeof colors;
type Token = keyof (typeof colors)["light"];

export interface ColorPair {
  fg: Token;
  bg: Token;
  /** text = normal text, largeText = 24px+ or 18.66px+ bold, ui = borders, icons, focus rings */
  use: "text" | "largeText" | "ui";
  /** Where it shows up, so a failure is easy to find. */
  where: string;
}

export const pairs: ColorPair[] = [
  { fg: "text", bg: "page", use: "text", where: "Body text" },
  { fg: "text", bg: "surface", use: "text", where: "Text on cards" },
  { fg: "textMuted", bg: "page", use: "text", where: "Dates, reading time, hints" },
  { fg: "textMuted", bg: "surface", use: "text", where: "Meta text on cards" },
  { fg: "primary", bg: "page", use: "text", where: "Links" },
  { fg: "primary", bg: "surface", use: "text", where: "Links on cards" },
  { fg: "primaryText", bg: "primary", use: "text", where: "Primary button label" },
  { fg: "accent", bg: "page", use: "text", where: "Topic labels, step numbers, hovered links" },
  { fg: "accent", bg: "surface", use: "text", where: "Topic labels on cards, hovered links on cards" },
  { fg: "accentFillText", bg: "accentFill", use: "text", where: "Milestone card text" },
  { fg: "brightText", bg: "bright", use: "text", where: "Highlighted words, \"lessons waiting\" badge, bright buttons" },
  { fg: "success", bg: "surface", use: "text", where: "Right answer" },
  { fg: "success", bg: "successBg", use: "text", where: "Right answer in its tinted box" },
  { fg: "danger", bg: "surface", use: "text", where: "Missed quiz answers, form errors, delete buttons" },
  { fg: "danger", bg: "dangerBg", use: "text", where: "Missed quiz answer and error summary boxes" },
  { fg: "heroText", bg: "heroBg", use: "largeText", where: "Home page headline" },
  { fg: "heroText", bg: "heroBg", use: "text", where: "Home page navigation" },
  { fg: "heroMuted", bg: "heroBg", use: "text", where: "Home page intro text" },
  { fg: "bright", bg: "heroBg", use: "text", where: "Hovered link in the home page header" },
  { fg: "border", bg: "page", use: "ui", where: "Input and quiz option borders" },
  { fg: "border", bg: "surface", use: "ui", where: "Input borders on cards" },
  { fg: "focusRing", bg: "page", use: "ui", where: "Keyboard focus ring" },
  { fg: "focusRing", bg: "surface", use: "ui", where: "Focus ring on cards" },
  { fg: "primary", bg: "page", use: "ui", where: "Primary button against the page" },
  { fg: "primary", bg: "surface", use: "ui", where: "Picked radio button on cards" },
  { fg: "success", bg: "surface", use: "ui", where: "Picked radio in a right answer" },
  { fg: "danger", bg: "surface", use: "ui", where: "Picked radio in a missed answer" },
  { fg: "border", bg: "successBg", use: "ui", where: "Radio ring in a graded right answer row" },
  { fg: "border", bg: "dangerBg", use: "ui", where: "Radio ring in a graded missed answer row" },
  { fg: "success", bg: "successBg", use: "ui", where: "Right answer box border" },
  { fg: "danger", bg: "dangerBg", use: "ui", where: "Missed quiz answer and error summary box borders" },
];

export const modes = Object.keys(colors) as Mode[];
