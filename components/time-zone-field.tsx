"use client";

// The time zone picker (A5): friendly names grouped by region, and when the
// daily lesson lands in the chosen zone. The value sent is the IANA ID.

import { useState } from "react";
import type { TimeZoneOption } from "@/lib/rules/time-zones";
import { Field } from "./ui";

export function TimeZoneField({
  options,
  value,
  defaultValue,
  onChange,
  disabled,
  lead,
}: {
  /** From timeZoneOptions on the server, so the times match what the server sees. */
  options: TimeZoneOption[];
  /** Controlled value; leave out and pass `defaultValue` for a plain form field. */
  value?: string;
  defaultValue?: string;
  onChange?: (timeZone: string) => void;
  disabled?: boolean;
  /** Said before the arrival time, such as "Found from your device." */
  lead?: string;
}) {
  const [own, setOwn] = useState(defaultValue ?? options[0]?.value ?? "");
  const current = value ?? own;
  const chosen = options.find((o) => o.value === current);
  const regions = [...new Set(options.map((o) => o.region))];
  const hint = [
    lead,
    chosen ? `Your lesson arrives each day at about ${chosen.arrives} ${chosen.name}.` : null,
    "Your time zone also decides when your day starts.",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Field label="Time zone" hint={hint}>
      {(p) => (
        <select
          {...p}
          name="timeZone"
          value={current}
          disabled={disabled}
          onChange={(e) => {
            setOwn(e.target.value);
            onChange?.(e.target.value);
          }}
        >
          {regions.map((r) => (
            <optgroup key={r} label={r}>
              {options
                .filter((o) => o.region === r)
                .map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      )}
    </Field>
  );
}
