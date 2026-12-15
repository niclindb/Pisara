// The line diagram: a topic's path drawn as stops on one ink line. Read stops
// are solid, today's stop is a large accent ring, stops ahead are hollow and
// can't be opened, and the line ends at the topic's goal. Used on Home, the
// lesson page, the topic page and Progress.

import Link from "next/link";
import type { ReactNode } from "react";
import type { PathStop, TopicPath } from "@/lib/jobs/path";
import { formatShortDate } from "@/lib/rules/dates";
import { levelName } from "@/lib/rules/levels";

type Row =
  | { kind: "stop"; stop: PathStop; focus: boolean; reached: boolean; level: string | null }
  | { kind: "gap"; count: number; reached: boolean; where: "before" | "after" }
  | { kind: "goal"; text: string; reached: boolean };

const reachedStop = (s: PathStop) => s.state !== "ahead";

export function PathLine({
  path,
  focusId,
  focus,
  before = 3,
  after = 3,
  links = true,
  goal = true,
  year,
  label,
  quietFocus = false,
  plainFocus = false,
  focusCurrent = "step",
}: {
  path: TopicPath;
  /** The stop drawn large. With none, every stop is shown. */
  focusId?: string;
  /** What sits beside the large stop: the lesson title and its action. */
  focus?: ReactNode;
  before?: number;
  after?: number;
  /** Read and waiting stops link to their lesson (signed-in learners only). */
  links?: boolean;
  goal?: boolean;
  year: number;
  label: string;
  /** Draw the large stop in ink, not the accent: for a stop that isn't ready to read yet. */
  quietFocus?: boolean;
  /** Center the window on the focus stop but draw it at normal size, for a line the learner hasn't started. */
  plainFocus?: boolean;
  /** How the focus stop is announced: where the learner is ("step"), or the lesson on screen ("page"). */
  focusCurrent?: "step" | "page";
}) {
  const { stops } = path;
  const at = focusId ? stops.findIndex((s) => s.lessonId === focusId) : -1;
  const start = at < 0 ? 0 : Math.max(0, at - before);
  const end = at < 0 ? stops.length : Math.min(stops.length, at + after + 1);

  const rows: Row[] = [];
  if (start > 0) rows.push({ kind: "gap", where: "before", count: start, reached: stops.slice(0, start).every(reachedStop) });
  let prevLevel: number | null = start > 0 ? stops[start - 1]!.level : null;
  for (const stop of stops.slice(start, end)) {
    const isFocus = stop.lessonId === focusId;
    rows.push({
      kind: "stop",
      stop,
      focus: isFocus,
      reached: reachedStop(stop),
      level: stop.level !== prevLevel ? levelName(stop.level) : null,
    });
    prevLevel = stop.level;
  }
  if (end < stops.length) rows.push({ kind: "gap", where: "after", count: stops.length - end, reached: stops.slice(end).every(reachedStop) });
  if (goal && path.goal) rows.push({ kind: "goal", text: path.goal, reached: stops.every((s) => s.state === "read") });

  return (
    <ol aria-label={label} className="relative">
      {rows.map((row, i) => {
        const inbound = i > 0 ? row.reached : null;
        const outbound = i < rows.length - 1 ? rows[i + 1]!.reached : null;
        const big = row.kind === "stop" && row.focus && !plainFocus;
        const key = row.kind === "stop" ? row.stop.lessonId : `${row.kind}-${i}`;
        return (
          <li key={key} className={`relative pl-12 ${big ? "pt-1 pb-8" : "pb-5"} ${row.kind === "gap" ? "pb-6" : ""}`}>
            <Rail inbound={inbound} outbound={outbound} center={big ? 22 : 12} dashed={row.kind === "gap"} />
            <Marker row={row} quiet={quietFocus} plain={plainFocus} />
            <RowBody row={row} focus={focus} links={links} year={year} current={focusCurrent} />
          </li>
        );
      })}
    </ol>
  );
}

/** The line through one row: the half above the stop and the half below, each ink once reached. */
function Rail({ inbound, outbound, center, dashed }: { inbound: boolean | null; outbound: boolean | null; center: number; dashed: boolean }) {
  const seg = (on: boolean) =>
    dashed
      ? `border-l-[3px] border-dashed ${on ? "border-text" : "border-hairline"}`
      : `w-[3px] ${on ? "bg-text" : "bg-hairline"}`;
  return (
    <span aria-hidden>
      {inbound !== null && <span className={`absolute left-[19px] top-0 ${seg(inbound)}`} style={{ height: center }} />}
      {outbound !== null && <span className={`absolute bottom-0 left-[19px] ${seg(outbound)}`} style={{ top: center }} />}
    </span>
  );
}

function Marker({ row, quiet, plain }: { row: Row; quiet: boolean; plain: boolean }) {
  if (row.kind === "gap") return null;
  if (row.kind === "goal") {
    return (
      <span aria-hidden className={`absolute left-[12px] top-[5px] size-[17px] rounded-[3px] border-[3px] bg-page ${row.reached ? "border-text bg-text" : "border-border"}`} />
    );
  }
  if (row.focus && !plain) {
    return (
      <span aria-hidden className={`absolute left-[6.5px] top-[9px] size-7 rounded-full border-[5px] bg-page ${quiet ? "border-text" : "border-bright"}`}>
        {!quiet && <span className="absolute inset-[3px] rounded-full bg-accent-fill" />}
      </span>
    );
  }
  const s = row.stop.state;
  const look =
    s === "read"
      ? "left-[14px] top-[6.5px] size-[13px] bg-text"
      : s === "waiting"
        ? "left-[12.5px] top-[5px] size-4 border-[3px] border-bright bg-page"
        : "left-[14px] top-[6.5px] size-[13px] border-[3px] border-border bg-page";
  return <span aria-hidden className={`absolute rounded-full ${look}`} />;
}

function RowBody({ row, focus, links, year, current }: { row: Row; focus: ReactNode; links: boolean; year: number; current: "step" | "page" }) {
  if (row.kind === "gap") {
    return (
      <p className="text-[15px] text-text-muted">
        {row.where === "before" ? `${row.count} earlier ${row.count === 1 ? "stop" : "stops"}` : `${row.count} more ${row.count === 1 ? "stop" : "stops"}`}
      </p>
    );
  }
  if (row.kind === "goal") {
    return (
      <p className="max-w-[46ch] text-[15px] leading-snug text-text-muted">
        <span className="font-semibold text-text">Where this leads: </span>
        {row.text}
      </p>
    );
  }
  const { stop } = row;
  if (row.focus) {
    return (
      <div aria-current={current}>{focus}</div>
    );
  }
  const meta = [
    row.level,
    stop.state === "read" ? (stop.readOn ? `Read ${formatShortDate(stop.readOn, year)}` : "Read") : null,
    stop.state === "waiting" ? "Ready to read" : null,
  ].filter(Boolean);
  const open = links && stop.state !== "ahead";
  return (
    <div className="leading-snug">
      {open ? (
        <Link href={`/lessons/${stop.lessonId}`} className={stopLink}>
          {stop.title}
        </Link>
      ) : (
        <span className={stop.state === "ahead" ? "text-text-muted" : ""}>
          {stop.title}
          {stop.state === "ahead" && <span className="sr-only"> (not open yet)</span>}
        </span>
      )}
      {meta.length > 0 && <span className="block text-[15px] text-text-muted">{meta.join(" · ")}</span>}
    </div>
  );
}

/**
 * A stop title that opens its lesson: ink and underlined like every link, and
 * its hit area reaches 10px above and below the 24px line (44px in all)
 * without moving anything.
 */
export const stopLink =
  "relative underline decoration-1 underline-offset-4 hover:text-accent hover:no-underline before:absolute before:inset-x-0 before:-inset-y-[10px] before:content-['']";
