"use client";

// Turning a topic on or off and setting how often it comes up (A4): Now and
// then, Regularly or Often. Every topic starts Off; one tap turns it on at
// Regularly. Once on, the level reads as a line of text with a Change button,
// which opens the four choices (Off included) as a radio group; they close
// again on Escape, or when focus or a click goes elsewhere. Turning a topic on opens them
// right away, so the level can be set in the same go.

import { useEffect, useRef, useState } from "react";
import { DEFAULT_INTEREST, INTEREST_LEVELS, interestLabel } from "@/lib/rules/onboarding";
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
  const [open, setOpen] = useState(false);
  // Turning on or off, opening or closing swaps the controls, so move focus to what replaced them.
  const focusNext = useRef<"turn-on" | "choices" | "change" | null>(null);
  const onRef = useRef<HTMLButtonElement>(null);
  const changeRef = useRef<HTMLButtonElement>(null);
  const groupRef = useRef<HTMLFieldSetElement>(null);
  useEffect(() => {
    const target = focusNext.current;
    focusNext.current = null;
    if (target === "turn-on") onRef.current?.focus();
    else if (target === "choices") groupRef.current?.querySelector<HTMLInputElement>("input:checked")?.focus();
    else if (target === "change") changeRef.current?.focus();
  }, [value, open]);

  // A click or tap anywhere else closes the choices. (Focus alone can't tell:
  // Safari doesn't focus a radio on click, so a blur may come from a click inside.)
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!groupRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  const set = (v: number) => {
    if (v === 0 && value !== 0) {
      focusNext.current = "turn-on";
      setOpen(false);
    } else if (v !== 0 && value === 0) {
      focusNext.current = "choices";
      setOpen(true);
    }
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

  if (!open) {
    return (
      <p className="flex min-h-11 flex-wrap items-center gap-x-3">
        <span>
          Comes up <span className="font-semibold">{interestLabel(value).toLowerCase()}</span>
        </span>
        <button
          ref={changeRef}
          type="button"
          disabled={disabled}
          aria-expanded={false}
          aria-label={`Change how often ${topicName} comes up`}
          onClick={() => {
            focusNext.current = "choices";
            setOpen(true);
          }}
          className="inline-flex min-h-11 items-center text-[15px] underline underline-offset-4 hover:text-accent hover:no-underline disabled:cursor-not-allowed disabled:text-text-muted"
        >
          Change
        </button>
      </p>
    );
  }

  const options = [{ value: 0, label: "Off" }, ...INTEREST_LEVELS];
  return (
    <fieldset
      ref={groupRef}
      disabled={disabled}
      className="flex flex-wrap gap-1"
    >
      <legend className="sr-only">{`How often ${topicName} comes up`}</legend>
      {options.map((l) => (
        <label key={l.value} className="relative">
          <input
            type="radio"
            name={`interest-${topicId}`}
            value={l.value}
            checked={value === l.value}
            onChange={() => set(l.value)}
            onBlur={(e) => {
              // Tabbing out closes them; a blur with nowhere to go is left to the click check above.
              if (e.relatedTarget && !groupRef.current?.contains(e.relatedTarget as Node)) setOpen(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                focusNext.current = "change";
                setOpen(false);
              }
            }}
            className="peer absolute inset-0 cursor-pointer opacity-0"
          />
          <span className="flex min-h-11 items-center rounded-full border border-border px-3 text-[15px] font-semibold text-text-muted transition-colors peer-[:hover:not(:checked)]:border-text peer-[:hover:not(:checked)]:text-text peer-checked:border-text peer-checked:bg-text peer-checked:text-page peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus-ring">
            {l.label}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
