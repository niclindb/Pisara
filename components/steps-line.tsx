// Getting started as three stops on a short line: Your email, Pick topics,
// First lesson. Shown on "Start free" and onboarding so a new learner sees
// where they are and how little is left.

const STEPS = ["Your email", "Pick topics", "First lesson"] as const;

export function StepsLine({ at }: { at: 0 | 1 }) {
  return (
    <ol aria-label="Getting started" className="flex items-start">
      {STEPS.map((label, i) => {
        const done = i < at;
        const here = i === at;
        return (
          <li key={label} aria-current={here ? "step" : undefined} className="relative flex-1 pt-6 text-[14px] leading-tight">
            {i < STEPS.length - 1 && (
              <span aria-hidden className={`absolute left-4 right-0 top-[9.5px] h-[3px] ${i + 1 <= at ? "bg-text" : "bg-hairline"}`} />
            )}
            <span
              aria-hidden
              className={`absolute rounded-full ${
                here
                  ? "left-0 top-[3px] size-4 border-[3px] border-bright bg-page"
                  : done
                    ? "left-[1.5px] top-[4.5px] size-[13px] bg-text"
                    : "left-[1.5px] top-[4.5px] size-[13px] border-[3px] border-border bg-page"
              }`}
            />
            <span className={here ? "font-semibold" : "text-text-muted"}>
              {label}
              {done && <span className="sr-only"> (done)</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
