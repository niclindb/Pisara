"use client";

// A quiz that grades in the browser. Only for author previews, where the
// answers are already known; learners' quizzes are graded on the server.

import { NotQuiteMark, OPTION_ROW, optionClass, RightMark } from "./answer-mark";
import { useState } from "react";
import { QuizHint } from "./quiz-hint";
import { Button } from "./ui";

export interface TryQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export function QuizTry({ questions }: { questions: TryQuestion[] }) {
  const [chosen, setChosen] = useState<Record<string, number>>({});
  const [checked, setChecked] = useState(false);
  if (!questions.length) return null;
  const unanswered = questions.flatMap((q, i) => (chosen[q.id] === undefined ? [i + 1] : []));
  const allAnswered = unanswered.length === 0;
  return (
    <section aria-labelledby="quiz-heading" className="mt-14 border-t border-hairline pt-8">
      <h2 id="quiz-heading" className="text-[22px]">
        Quick quiz
      </h2>
      <div className="mt-6 divide-y divide-hairline">
        {questions.map((q, i) => (
          <fieldset key={q.id} className="py-6 first:pt-0">
            <legend className="sr-only">Question {i + 1}</legend>
            <p className="text-[18px] font-semibold leading-snug">
              {i + 1}. {q.prompt}
            </p>
            <div className="mt-4 space-y-2">
              {q.options.map((o, j) => {
                // Green only when they picked it; a miss never lights up the right answer.
                const right = checked && chosen[q.id] === j && j === q.correctIndex;
                const wrong = checked && chosen[q.id] === j && j !== q.correctIndex;
                return (
                  <label key={j} className={`${OPTION_ROW} ${optionClass(right, wrong)}`}>
                    <input
                      type="radio"
                      name={q.id}
                      disabled={checked}
                      checked={chosen[q.id] === j}
                      onChange={() => setChosen({ ...chosen, [q.id]: j })}
                      className="radio"
                    />
                    <span>{o}</span>
                    {right && <RightMark chosen />}
                    {wrong && <NotQuiteMark />}
                  </label>
                );
              })}
            </div>
            {checked && chosen[q.id] !== q.correctIndex && (
              <p className="mt-3 text-[15px]">
                The answer: <span className="font-medium">{q.options[q.correctIndex]}</span>
              </p>
            )}
            {checked && q.explanation && <p className="mt-3 text-[15px]">{q.explanation}</p>}
          </fieldset>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3" role="status">
        {!checked ? (
          <Button disabled={!allAnswered} onClick={() => setChecked(true)} aria-describedby={allAnswered ? undefined : "quiz-hint"}>
            Check answers
          </Button>
        ) : (
          <>
            <p className="text-[26px] font-light leading-tight tracking-[-0.01em]">
              {questions.filter((q) => chosen[q.id] === q.correctIndex).length} of {questions.length} right.
            </p>
            <Button
              variant="secondary"
              onClick={() => {
                setChosen({});
                setChecked(false);
              }}
            >
              Try again
            </Button>
          </>
        )}
      </div>
      {!checked && !allAnswered && <QuizHint id="quiz-hint" unanswered={unanswered} total={questions.length} className="mt-3" />}
    </section>
  );
}
