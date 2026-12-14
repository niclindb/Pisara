"use client";

// Turning a topic on or off and setting how often it comes up (A4): Now and
// then, Regularly or Often. Every topic starts Off; one tap turns it on at
// Regularly, and Off sits in the same row once it's on.

import { useEffect, useRef } from "react";
import { DEFAULT_INTEREST, INTEREST_LEVELS } from "@/lib/rules/onboarding";
import { Button } from "./ui";

export function InterestControl({
  topicId,
  topicName,
  value,
  onChange,
  disabled = false,
}: {
  topicId: string;
  topicName: string;
  value: number;
  onChange: (interest: number) => void;
  disabled?: boolean;
}) {
  // Turning on or off swaps the controls, so move focus to what replaced the button.
  const moved = useRef(false);
  const onRef = useRef<HTMLButtonElement>(null);
  const groupRef = useRef<HTMLFieldSetElement>(null);
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    if (value === 0) onRef.current?.focus();
    else groupRef.current?.querySelector<HTMLInputElement>("input:checked")?.focus();
  }, [value]);
  const set = (v: number) => {
    if ((v === 0) !== (value === 0)) moved.current = true;
    onChange(v);
  };

  if (value === 0) {
    return (
      <Button
        ref={onRef}
        type="button"
        variant="secondary"
        disabled={disabled}
        aria-label={`Turn on ${topicName}`}
        onClick={() => set(DEFAULT_INTEREST)}
      >
        Turn on
      </Button>
    );
  }
  const options = [{ value: 0, label: "Off" }, ...INTEREST_LEVELS];
  return (
    <fieldset ref={groupRef} disabled={disabled} className="flex flex-wrap gap-1">
      <legend className="sr-only">{`How often ${topicName} comes up`}</legend>
      {options.map((l) => (
        <label key={l.value} className="relative">
          <input
            type="radio"
            name={`interest-${topicId}`}
            value={l.value}
            checked={value === l.value}
            onChange={() => set(l.value)}
            className="peer absolute inset-0 cursor-pointer opacity-0"
          />
          <span className="flex min-h-11 items-center rounded-full border border-border px-3 text-[15px] font-semibold text-text-muted transition-colors peer-hover:border-text peer-hover:text-text peer-checked:border-text peer-checked:bg-text peer-checked:text-page peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus-ring">
            {l.label}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
