// Time zones in words (A5): a friendly name for each IANA ID, and when the
// daily lesson lands there. The stored value stays the IANA ID.

import { DELIVERY_HOUR, DELIVERY_TIME_ZONE } from "./constants";
import { localDate } from "./dates";
import { hourIn } from "./delivery-time";

export interface TimeZoneOption {
  /** The IANA ID, as stored. */
  value: string;
  /** "New York (Eastern Time)". */
  label: string;
  /** "Eastern Time". */
  name: string;
  /** The part before the first slash ("America"), or "Other" for zones like UTC. */
  region: string;
  /** When the daily lesson arrives there, like "5:00 AM". */
  arrives: string;
}

/** The moment of the daily run on the day `now` falls on in New York: 8am Eastern (see delivery-time.ts). */
export function deliveryInstant(now: Date): Date {
  const day = localDate(now, DELIVERY_TIME_ZONE);
  const [y, m, d] = day.split("-").map(Number) as [number, number, number];
  for (let h = 0; h < 24; h++) {
    const at = new Date(Date.UTC(y, m - 1, d, h));
    if (localDate(at, DELIVERY_TIME_ZONE) === day && hourIn(at, DELIVERY_TIME_ZONE) === DELIVERY_HOUR) return at;
  }
  // Every IANA offset is whole or half hours from UTC, so the loop always finds one for New York.
  throw new Error("No delivery hour found");
}

/** "5:00 AM": when the daily lesson arrives in `timeZone`, around `now` (daylight saving moves it). */
export function arrivalTime(timeZone: string, now: Date): string {
  return new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", minute: "2-digit" }).format(deliveryInstant(now));
}

/** "Eastern Time", "Central European Time", or "GMT+05:45" where there's no common name. */
export function zoneName(timeZone: string, now: Date): string {
  const part = (style: "longGeneric" | "long") =>
    new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: style }).formatToParts(now).find((p) => p.type === "timeZoneName")?.value;
  return part("longGeneric") ?? part("long") ?? timeZone;
}

/** "New York" for America/New_York, "Buenos Aires" for America/Argentina/Buenos_Aires. */
export function zoneCity(timeZone: string): string {
  return (timeZone.split("/").at(-1) ?? timeZone).replaceAll("_", " ");
}

export function timeZoneOption(timeZone: string, now: Date): TimeZoneOption {
  const slash = timeZone.indexOf("/");
  const name = zoneName(timeZone, now);
  return {
    value: timeZone,
    label: `${zoneCity(timeZone)} (${name})`,
    name,
    region: slash > 0 ? timeZone.slice(0, slash) : "Other",
    arrives: arrivalTime(timeZone, now),
  };
}

/** Every zone as an option, by region and then by label. */
export function timeZoneOptions(zones: readonly string[], now: Date): TimeZoneOption[] {
  return zones
    .map((z) => timeZoneOption(z, now))
    .sort((a, b) => (a.region === b.region ? a.label.localeCompare(b.label) : a.region === "Other" ? 1 : b.region === "Other" ? -1 : a.region.localeCompare(b.region)));
}
