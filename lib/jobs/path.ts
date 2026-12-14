// A topic's path for one learner (or a visitor): every published lesson in
// order, with which ones they've read and which are waiting. Drawn as the line
// on Home, the lesson page and the topic page. Titles ahead are shown, never
// opened: there's no reading ahead (B4).

import { localDate, type LocalDate } from "../rules/dates";
import type { Sql } from "./postgres-store";

export type StopState =
  /** Read, on this local date. */
  | "read"
  /** Delivered and waiting to be read. */
  | "waiting"
  /** Not delivered yet. */
  | "ahead";

export interface PathStop {
  lessonId: string;
  /** 1-based place on the path, counting published lessons only. */
  number: number;
  title: string;
  level: number;
  state: StopState;
  readOn: LocalDate | null;
  /** The moment it was read, to tell a lesson read on this visit from one read before. */
  readAt?: Date | null;
}

export interface TopicPath {
  topicId: string;
  topicName: string;
  goal: string | null;
  stops: PathStop[];
}

/** Null when the topic doesn't exist. A visitor (no user) sees every stop as ahead. */
export async function loadTopicPath(sql: Sql, userId: string | null, topicId: string): Promise<TopicPath | null> {
  const [topic] = await sql`select id, name, goal from public.topics where id = ${topicId}`;
  if (!topic) return null;
  const [profile] = userId ? await sql`select time_zone from public.profiles where id = ${userId}` : [];
  const rows = await sql`
    select l.id, l.title, l.level, d.read_at, (d.lesson_id is not null) as delivered
    from public.lessons l
    left join public.deliveries d on d.lesson_id = l.id and d.user_id = ${userId}
    where l.topic_id = ${topicId} and l.status = 'published'
    order by l.position`;
  return {
    topicId: topic.id,
    topicName: topic.name,
    goal: topic.goal,
    stops: rows.map((r, i) => ({
      lessonId: r.id,
      number: i + 1,
      title: r.title,
      level: r.level,
      state: r.read_at ? "read" : r.delivered ? "waiting" : "ahead",
      readOn: r.read_at && profile ? localDate(r.read_at, profile.time_zone) : null,
      readAt: r.read_at ?? null,
    })),
  };
}

/**
 * The stops to draw around one lesson on a phone: the last few read, the
 * focus, and the next few ahead, plus how many are hidden at each end.
 */
export function pathWindow(stops: PathStop[], focusId: string, before = 3, after = 3) {
  const at = Math.max(0, stops.findIndex((s) => s.lessonId === focusId));
  const start = Math.max(0, at - before);
  const end = Math.min(stops.length, at + after + 1);
  return { shown: stops.slice(start, end), hiddenBefore: start, hiddenAfter: stops.length - end };
}
