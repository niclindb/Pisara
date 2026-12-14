"use client";

import { NotQuiteMark, OPTION_ROW, optionClass, RightMark } from "@/components/answer-mark";
import { useEffect, useRef, useState, useTransition } from "react";
import { Button, ErrorList, LinkButton } from "@/components/ui";
import type { SubmittedAnswer } from "@/lib/rules/quiz";
import type { RecapOutcome } from "../../actions";

type Question = { id: string; prompt: string; options: string[] };

export function RecapQuiz({ questions, grade }: { questions: Question[]; grade: (answers: SubmittedAnswer[]) => Promise<RecapOutcome> }) {
  const [step, setStep] = useState(0);
  const [chosen, setChosen] = useState<Record<string, number>>({});
  const [result, setResult] = useState<Extract<RecapOutcome, { ok: true }> | null>(null);
  const [problems, setProblems] = useState<string[]>([]);
  const [pending, start] = useTransition();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const focusHeading = () => requestAnimationFrame(() => headingRef.current?.focus());
  // The results commit with the transition, so focus them once they're on screen.
  useEffect(() => {
    if (result) headingRef.current?.focus();
  }, [result]);

  if (result) {
    const right = result.answers.filter((a) => a.correct).length;
    return (
      <section aria-labelledby="recap-results">
        <h2 id="recap-results" ref={headingRef} tabIndex={-1} className="text-[28px] font-light tracking-[-0.01em] outline-none">
          {right} of {result.answers.length} right
        </h2>
        <p className="mt-1 text-text-muted">
          {right === result.answers.length
            ? "This week's lessons stuck."
            : `${result.answers.length - right === 1 ? "The one you missed comes" : "The ones you missed come"} back for review in a day or two.`}
        </p>
        <ol className="mt-6 mb-8 divide-y divide-hairline border-y border-hairline">
          {result.answers.map((a, i) => {
            const q = questions.find((x) => x.id === a.questionId)!;
            return (
              <li key={a.questionId} className="py-5">
                <p className="mb-2 font-semibold">
                  {i + 1}. {q.prompt}
                </p>
                <p className="flex flex-wrap items-center gap-x-2">
                  {a.correct ? <RightMark chosen className="" /> : <NotQuiteMark className="" />}
                  <span>
                    {a.correct ? "" : `You said ${q.options[a.chosenIndex]}. The answer: `}
                    {q.options[a.correctIndex]}
                  </span>
                </p>
                {a.explanation && <p className="mt-2 text-[15px]">{a.explanation}</p>}
              </li>
            );
          })}
        </ol>
        <LinkButton href="/home" variant="secondary">
          Back to Today
        </LinkButton>
      </section>
    );
  }

  const q = questions[step]!;
  const last = step === questions.length - 1;
  const next = () => {
    if (!last) {
      setStep(step + 1);
      focusHeading();
      return;
    }
    start(async () => {
      const r = await grade(questions.map((x) => ({ questionId: x.id, chosenIndex: chosen[x.id]! })));
      if (!r.ok) return setProblems(r.problems);
      setResult(r);
    });
  };
  return (
    <section aria-labelledby="recap-q">
      <div className="mb-6 flex items-center gap-3">
        <ol aria-hidden className="flex items-center">
          {questions.map((x, i) => (
            <li key={x.id} className="flex items-center">
              {i > 0 && <span className={`h-[3px] w-6 ${i <= step ? "bg-text" : "bg-hairline"}`} />}
              <span
                className={`block rounded-full ${
                  i === step ? "size-4 border-[3px] border-bright bg-page" : i < step ? "size-[11px] bg-text" : "size-[11px] border-[3px] border-border bg-page"
                }`}
              />
            </li>
          ))}
        </ol>
        <p className="text-[15px] text-text-muted">
          Question {step + 1} of {questions.length}
        </p>
      </div>
      <fieldset>
        <legend className="sr-only">Question {step + 1}</legend>
        <h2 id="recap-q" ref={headingRef} tabIndex={-1} className="text-[22px] font-semibold leading-snug outline-none">
          {q.prompt}
        </h2>
        <div className="mt-5 space-y-2">
          {q.options.map((o, j) => (
            <label key={j} className={`${OPTION_ROW} ${optionClass(false, false)}`}>
              <input
                type="radio"
                name={q.id}
                checked={chosen[q.id] === j}
                onChange={() => setChosen({ ...chosen, [q.id]: j })}
                className="radio"
              />
              <span>{o}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-5 space-y-4">
        <ErrorList problems={problems} />
        <div className="flex flex-wrap gap-3">
          {step > 0 && (
            <Button variant="secondary" disabled={pending} onClick={() => setStep(step - 1)}>
              Back
            </Button>
          )}
          <Button
            disabled={chosen[q.id] === undefined || pending}
            onClick={next}
            aria-describedby={chosen[q.id] === undefined ? "recap-hint" : undefined}
          >
            {last ? (pending ? "Checking…" : "See results") : "Next"}
          </Button>
        </div>
        {chosen[q.id] === undefined && (
          <p id="recap-hint" className="text-[15px] text-text-muted">
            Pick an answer to {last ? "see your results" : "go on"}.
          </p>
        )}
      </div>
    </section>
  );
}
