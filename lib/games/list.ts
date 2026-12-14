// The hand-picked rotation for Home's "Game of the day". Each entry is a free
// daily web game, found through the Listdle directory (https://listdle.com).
// Notes are our own words. Order is the rotation order: one game per day,
// starting again from the top after the last one. Categories are mixed so two
// days in a row rarely bring the same kind of game. To add a game, append it
// at the end so the games already scheduled don't move.

export type GameCategory = "Trivia" | "Word" | "Logic" | "Math" | "Geography" | "History" | "Estimation";

export type DailyGame = {
  /** Stable id, never reused. */
  id: string;
  name: string;
  category: GameCategory;
  /** One or two plain sentences on how a round works. */
  note: string;
  url: string;
};

export const DAILY_GAMES: readonly DailyGame[] = [
  {
    id: "kode",
    name: "Kode",
    category: "Logic",
    note: "Work out a four-digit code from a board of graded clues. No guessing needed, only deduction.",
    url: "https://kodethegame.com/",
  },
  {
    id: "timeguessr",
    name: "TimeGuessr",
    category: "History",
    note: "Look at a historic photo and guess both where and in what year it was taken.",
    url: "https://timeguessr.com/",
  },
  {
    id: "mentle",
    name: "Mentle",
    category: "Math",
    note: "Twenty mental math problems against one clock. Everyone gets the same set, so you can see how you compare.",
    url: "https://mentle.gg/",
  },
  {
    id: "trilogy",
    name: "Trilogy",
    category: "Word",
    note: "Find the word that joins a left word and a right word into two compound words, like back, ground, water.",
    url: "https://trilogygame.com/",
  },
  {
    id: "globle",
    name: "Globle",
    category: "Geography",
    note: "Guess the mystery country. Each wrong guess lights up on a globe, warmer the closer it is.",
    url: "https://globle-game.com/",
  },
  {
    id: "wonderhop",
    name: "Wonderhop",
    category: "Trivia",
    note: "Answer a few open questions. The common answer lifts you, the rare one drops you deeper.",
    url: "https://wonderhop.io/en/",
  },
  {
    id: "size-it-up",
    name: "Size It Up",
    category: "Estimation",
    note: "Resize one object until it matches its real size next to another. A quick test of your sense of scale.",
    url: "https://magnitudle.com/size-it-up",
  },
  {
    id: "earlier",
    name: "Earlier",
    category: "History",
    note: "Three pairs of events, and one question for each: which happened first?",
    url: "https://playearlier.com/",
  },
  {
    id: "summit",
    name: "Summit",
    category: "Math",
    note: "Arrange numbers in a pyramid so every tile equals the sum of the two tiles under it.",
    url: "https://puzzlelab.dev/games/summit/",
  },
  {
    id: "truthsweeper",
    name: "TruthSweeper",
    category: "Trivia",
    note: "A grid of statements, some false. Mark the true ones and use the counts they reveal to find the lies.",
    url: "https://mayhex.gg/truthsweeper/",
  },
  {
    id: "vennections",
    name: "Vennections",
    category: "Word",
    note: "Sort words into the three circles of a Venn diagram, then name what each circle has in common.",
    url: "https://vennections.com/",
  },
  {
    id: "maptap",
    name: "MapTap",
    category: "Geography",
    note: "Tap where five cities are on a globe, one try each. A short fact about each place follows.",
    url: "https://maptap.gg/",
  },
  {
    id: "does-monday-work",
    name: "Does Monday Work?",
    category: "Logic",
    note: "Fit a month of events onto a calendar while new rules keep showing up.",
    url: "https://www.doesmondaywork.com/",
  },
  {
    id: "yearbook",
    name: "Yearbook",
    category: "History",
    note: "Name the year from four clues about news, culture and politics, from hardest clue to easiest.",
    url: "https://yearbook.hindsightgames.com/",
  },
  {
    id: "math-sprint",
    name: "Math Sprint",
    category: "Math",
    note: "Twenty arithmetic problems in sixty seconds, the same ones for everyone today.",
    url: "https://brainsnack.games/math-sprint/",
  },
  {
    id: "daily-orbs",
    name: "Daily Orbs",
    category: "Trivia",
    note: "Four small trivia puzzles, each with its own topic and way of answering.",
    url: "https://dailyorbs.com/",
  },
  {
    id: "waffle",
    name: "Waffle",
    category: "Word",
    note: "Swap letters on a waffle-shaped grid until every row and column spells a word, in as few swaps as you can.",
    url: "https://wafflegame.net/",
  },
  {
    id: "georankle",
    name: "GeoRankle",
    category: "Geography",
    note: "Match countries to the world rankings they top, such as population or income per person.",
    url: "https://geotrivia.com/georankle",
  },
  {
    id: "more-less",
    name: "More/Less",
    category: "Estimation",
    note: "Two options, one question: which has more searches, streams or stars?",
    url: "https://lessgames.com/moreless",
  },
  {
    id: "cliffle",
    name: "Cliffle",
    category: "Trivia",
    note: "Seven top-ten lists. Pick one answer for each, and score more the lower it ranks without falling off the list.",
    url: "https://cliffle.net/",
  },
  {
    id: "route",
    name: "Route",
    category: "Math",
    note: "Climb a grid of numbers and operations to land exactly on the day's target.",
    url: "https://www.perdiem.games/route",
  },
  {
    id: "wordle",
    name: "Wordle",
    category: "Word",
    note: "The classic: find the five-letter word in six tries, with color hints after each guess.",
    url: "https://www.nytimes.com/games/wordle/index.html",
  },
  {
    id: "jetways",
    name: "Jetways",
    category: "Geography",
    note: "Find the fastest flight connection between the day's two cities.",
    url: "https://jetways.io/",
  },
  {
    id: "hundo",
    name: "Hundo",
    category: "Trivia",
    note: "Ten questions and a hand of cards from ace to ten. Bet a card on each answer and try to reach one hundred.",
    url: "https://mayhex.gg/hundo/",
  },
];
