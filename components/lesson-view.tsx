// How a lesson looks to a learner: title, reading time, text, then practice
// problems with "Show solution". Shared by the lesson page and author preview.

import type { ReactNode } from "react";
import { levelName } from "@/lib/rules/levels";
import { Markdown } from "./markdown";

export function LessonArticle({
  title,
  topicName,
  readingMinutes,
  level,
  body,
  stop,
}: {
  title: string;
  topicName: string;
  readingMinutes: number;
  level: number;
  body: string;
  /** Where the lesson sits on its topic's line, when known. */
  stop?: { number: number; total: number };
}) {
  return (
    <article>
      <header className="mb-10 border-b border-hairline pb-8">
        <h1 id="lesson-title" tabIndex={-1} className="text-[36px] font-light leading-[1.06] tracking-[-0.02em] sm:text-[46px]">
          {title}
        </h1>
        <p className="mt-3 text-text-muted">
          <span className="font-semibold text-text">{topicName}</span>
          {stop ? ` · Stop ${stop.number} of ${stop.total}` : ""} · {levelName(level)} · {readingMinutes} minute read
        </p>
      </header>
      <Markdown>{body}</Markdown>
    </article>
  );
}

export function PracticeProblems({ problems }: { problems: { id: string; prompt: string; solution: string }[] }) {
  if (!problems.length) return null;
  return (
    <section aria-labelledby="practice-heading" className="mt-12">
      <h2 id="practice-heading" className="mb-4 text-[22px]">
        Practice
      </h2>
      <ol className="space-y-6">
        {problems.map((p, i) => (
          <li key={p.id} className="border-t border-hairline pt-5">
            <h3 className="mb-2 text-[17px]">Problem {i + 1}</h3>
            <Markdown>{p.prompt}</Markdown>
            <details className="mt-3">
              <summary className="cursor-pointer py-2 font-semibold underline underline-offset-4 hover:text-accent">Show solution</summary>
              <div className="mt-2 border-t border-hairline pt-3">
                <Markdown>{p.solution}</Markdown>
              </div>
            </details>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function LessonPageFrame({ children }: { children: ReactNode }) {
  return <div className="mx-auto max-w-[44rem]">{children}</div>;
}
