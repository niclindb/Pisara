import { describe, expect, it } from "vitest";
import { arrivalTime, deliveryInstant, timeZoneOption, timeZoneOptions, zoneCity, zoneName } from "./time-zones";

const winter = new Date("2026-12-13T15:00:00Z");
const summer = new Date("2026-07-01T15:00:00Z");

describe("deliveryInstant", () => {
  it("is 8am in New York: 13:00 UTC in winter, 12:00 in summer", () => {
    expect(deliveryInstant(winter).toISOString()).toBe("2026-12-13T13:00:00.000Z");
    expect(deliveryInstant(summer).toISOString()).toBe("2026-07-01T12:00:00.000Z");
  });

  it("uses New York's date, not UTC's", () => {
    // 02:00 UTC on the 14th is still the 13th in New York.
    expect(deliveryInstant(new Date("2026-12-14T02:00:00Z")).toISOString()).toBe("2026-12-13T13:00:00.000Z");
  });
});

describe("arrivalTime", () => {
  it("gives the local clock time of the daily run", () => {
    expect(arrivalTime("America/New_York", winter)).toBe("8:00 AM");
    expect(arrivalTime("America/Los_Angeles", winter)).toBe("5:00 AM");
    expect(arrivalTime("Europe/Helsinki", winter)).toBe("3:00 PM");
    expect(arrivalTime("Asia/Kolkata", winter)).toBe("6:30 PM");
  });

  it("follows daylight saving on both sides", () => {
    // New York and Helsinki both on summer time: still 7 hours apart.
    expect(arrivalTime("Europe/Helsinki", summer)).toBe("3:00 PM");
    // Arizona stays on standard time, so it moves.
    expect(arrivalTime("America/Phoenix", winter)).toBe("6:00 AM");
    expect(arrivalTime("America/Phoenix", summer)).toBe("5:00 AM");
  });
});

describe("zone names", () => {
  it("names the zone and the city", () => {
    expect(zoneName("America/Los_Angeles", winter)).toBe("Pacific Time");
    expect(zoneCity("America/Argentina/Buenos_Aires")).toBe("Buenos Aires");
    expect(timeZoneOption("America/New_York", winter)).toEqual({
      value: "America/New_York",
      label: "New York (Eastern Time)",
      name: "Eastern Time",
      region: "America",
      arrives: "8:00 AM",
    });
  });

  it("puts zones without a region last", () => {
    expect(timeZoneOptions(["UTC", "Europe/Helsinki", "America/Denver"], winter).map((o) => o.value)).toEqual([
      "America/Denver",
      "Europe/Helsinki",
      "UTC",
    ]);
  });
});
