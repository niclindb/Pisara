"use client";

// The quiz after a lesson, graded on the server (C1–C3), with up to 2 review
// questions from earlier lessons (C5). Results show on the same page.

import { NotQuiteMark, OPTION_ROW, optionClass, RightMark } from "./answer-mark";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import type { QuizOutcome } from "@/app/(learner)/actions";
import type { QuizQuestionView, QuizView } from "@/lib/jobs/quiz";
import type { GradedAnswer, SubmittedAnswer } from "@/lib/rules/quiz";
import { QuizHint } from "./quiz-hint";
import { plural } from "@/lib/rules/words";
import { Button, ErrorList } from "./ui";

type Done = Extract<QuizOutcome, { ok: true }>;

/**
 * `grade` is a server action: the learner's quiz (saved, with review) or the
 * free preview (nothing saved, so `saves` is false). `next` is what to offer
 * once done or skipped, or with `nextAlways`, right after the quiz from the start.
 */
export function LessonQuiz({
  quiz: fromServer,
  grade,
  next,
  saves = true,
  nextAlways = false,
}: {
  quiz: QuizView | null;
  grade: (answers: { lesson: SubmittedAnswer[]; review: SubmittedAnswer[] }) => Promise<QuizOutcome>;
  next: ReactNode;
  /** False for the free preview: nothing is kept, so don't promise review. */
  saves?: boolean;
  /** Show `next` below the quiz before it's done too (the preview's sign-up offer). */
  nextAlways?: boolean;
}) {
  // Keep the questions as first shown: after grading, the page refreshes without the review questions.
  const [quiz] = useState(fromServer);
  const [chosen, setChosen] = useState<Record<string, number>>({});
  const [result, setResult] = useState<Done | null>(null);
  const [skipped, setSkipped] = useState(false);
  // "Check answers" was pressed with questions still open: say which.
  const [tried, setTried] = useState(false);
  const [problems, setProblems] = useState<string[]>([]);
  const [pending, start] = useTransition();
  const resultsRef = useRef<HTMLDivElement>(null);
  const questionsRef = useRef<HTMLDivElement>(null);
  const reopenRef = useRef(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move focus to the results once they're on screen. The transition can commit
  // well after the grade comes back (the page refreshes too), so wait for it.
  useEffect(() => {
    if (result) resultsRef.current?.focus();
  }, [result]);

  // Reopening a skipped quiz puts focus on its heading.
  useEffect(() => {
    if (!skipped && reopenRef.current) {
      reopenRef.current = false;
      headingRef.current?.focus();
    }
  }, [skipped]);

  // Once graded, the page refreshes with the quiz marked done; keep showing the results.
  if (!quiz || (!result && (quiz.completed || skipped))) {
    return (
      <section aria-label="What's next" className="mt-12 border-t border-hairline pt-6">
        {quiz?.completed && <p className="mb-4 text-text-muted">You&rsquo;ve done this lesson&rsquo;s quiz.</p>}
        {quiz && skipped && !quiz.completed && (
          <p className="mb-4 text-text-muted">
            Skipped the quiz.{" "}
            <button
              type="button"
              onClick={() => {
                reopenRef.current = true;
                setSkipped(false);
              }}
              className="inline-flex min-h-11 items-center text-text underline underline-offset-4 hover:text-accent hover:no-underline"
            >
              Take the quiz
            </button>
          </p>
        )}
        {next}
      </section>
    );
  }

  const questions = [...quiz.lessonQuestions, ...quiz.reviewQuestions];
  const graded = new Map<string, GradedAnswer>(result ? [...result.lessonAnswers, ...result.reviewAnswers].map((a) => [a.questionId, a]) : []);
  const unanswered = questions.flatMap((q, i) => (chosen[q.id] === undefined ? [i + 1] : []));
  const allAnswered = unanswered.length === 0;
  const right = [...graded.values()].filter((a) => a.correct).length;

  const submit = () => {
    if (!allAnswered) {
      // Say which questions are open and take them to the first one.
      setTried(true);
      const first = questions[unanswered[0]! - 1]!;
      questionsRef.current?.querySelector<HTMLInputElement>(`input[name="${CSS.escape(first.id)}"]`)?.focus();
      return;
    }
    start(async () => {
      const pick = (qs: QuizQuestionView[]) => qs.map((q) => ({ questionId: q.id, chosenIndex: chosen[q.id]! }));
      const outcome = await grade({ lesson: pick(quiz.lessonQuestions), review: pick(quiz.reviewQuestions) });
      if (!outcome.ok) {
        setProblems(outcome.problems);
        return;
      }
      setProblems([]);
      setResult(outcome);
    });
  };

  return (
    <section aria-labelledby="quiz-heading" className="mt-14 border-t border-hairline pt-8">
      <h2 id="quiz-heading" ref={headingRef} tabIndex={-1} className="text-[22px] outline-none">
        Quick quiz
      </h2>
      <p className="mt-1 text-text-muted">
        {plural(questions.length, "question")} to see what stuck. You can skip it.
      </p>
      <div ref={questionsRef} className="mt-6 divide-y divide-hairline">
        {questions.map((q, i) => {
          const g = graded.get(q.id);
          return (
            <fieldset key={q.id} className="py-6 first:pt-0">
              <legend className="sr-only">{`Question ${i + 1}: ${q.prompt}`}</legend>
              {/* The legend carries the prompt for screen readers, so this is for the eye only. */}
              <p aria-hidden className="text-[18px] font-semibold leading-snug">
                {i + 1}. {q.prompt}
              </p>
              {q.reviewTopic && <p className="mt-1 text-[15px] text-text-muted">A review question from {q.reviewTopic}</p>}
              <div className="mt-4 space-y-2">
                {q.options.map((o, j) => {
                  // Green only when they picked it; a miss never lights up the right answer.
                  const isRight = g && g.correct && j === g.correctIndex;
                  const isWrong = g && g.chosenIndex === j && !g.correct;
                  return (
                    <label
                      key={j}
                      className={`${OPTION_ROW} ${optionClass(Boolean(isRight), Boolean(isWrong))}`}
                    >
                      <input
                        type="radio"
                        name={q.id}
                        disabled={Boolean(result) || pending}
                        checked={chosen[q.id] === j}
                        onChange={() => setChosen({ ...chosen, [q.id]: j })}
                        className="radio"
                      />
                      <span>{o}</span>
                      {isRight && <RightMark chosen />}
                      {isWrong && <NotQuiteMark />}
                    </label>
                  );
                })}
              </div>
              {g && !g.correct && (
                <p className="mt-3 text-[15px]">
                  The answer: <span className="font-medium">{q.options[g.correctIndex]}</span>
                </p>
              )}
              {g?.explanation && <p className="mt-3 text-[15px]">{g.explanation}</p>}
            </fieldset>
          );
        })}
      </div>

      {!result ? (
        <div className="mt-5 space-y-4">
          <ErrorList problems={problems} />
          <div className="flex flex-wrap items-center gap-3">
            {/* With the sign-up offer below, that's the screen's one accent button. */}
            <Button variant={nextAlways ? "secondary" : "primary"} disabled={pending} onClick={submit} aria-describedby={tried && !allAnswered ? "quiz-hint" : undefined}>
              {pending ? "Checking…" : "Check answers"}
            </Button>
            <Button variant="quiet" disabled={pending} onClick={() => setSkipped(true)}>
              Skip quiz
            </Button>
          </div>
          <div aria-live="polite">{tried && !allAnswered && <QuizHint id="quiz-hint" unanswered={unanswered} total={questions.length} />}</div>
          {nextAlways && <div className="pt-8">{next}</div>}
        </div>
      ) : (
        <div ref={resultsRef} tabIndex={-1} role="status" className="mt-6 space-y-5 outline-none">
          <p className="text-[26px] font-light leading-tight tracking-[-0.01em]">
            {right} of {questions.length} right.
          </p>
          <p className="-mt-3 text-text-muted">
            {right === questions.length
              ? "It all stuck."
              : saves
                ? `${questions.length - right === 1 ? "The one you missed comes" : "The ones you missed come"} back for review in a day or two.`
                : "Once you've signed up, the questions you miss come back the next day for review."}
          </p>
          {result.suggestReread && (
            <p>
              <a href="#lesson-title" className="font-semibold underline underline-offset-4 hover:text-accent">
                Read the lesson again
              </a>{" "}
              to go over it.
            </p>
          )}
          {result.milestoneText && (
            <p className="rounded-[10px] bg-accent-fill px-5 py-4 text-[19px] leading-snug text-accent-fill-text">
              <span className="font-semibold">A milestone: </span>
              {result.milestoneText}
            </p>
          )}
          {result.goDeeper.length > 0 && (
            <div>
              <h3 className="mb-2 text-[18px]">Go deeper</h3>
              <ul className="space-y-1">
                {result.goDeeper.map((t) => (
                  <li key={t.id}>
                    <Link href={`/explore/${t.id}`} className="font-semibold underline underline-offset-4 hover:text-accent">
                      {t.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {next}
        </div>
      )}
    </section>
  );
}
