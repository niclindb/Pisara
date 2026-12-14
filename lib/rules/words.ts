// Small wording helpers shared by pages, so counts and repeats read right.

/** "1 lesson", "3 lessons". Pass `many` for irregular plurals. */
export function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

/** Text reduced to its words: case, spacing, punctuation and Markdown marks don't count. */
function words(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^\p{L}\p{N}']+/gu, " ")
    .trim();
}

/** Whether two texts say the same words, such as a topic's goal and its description. */
export function sameWords(a: string | null | undefined, b: string | null | undefined): boolean {
  const x = words(a ?? "");
  return x.length > 0 && x === words(b ?? "");
}
