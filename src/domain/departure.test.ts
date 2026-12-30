import { describe, expect, it } from "vitest";
import { formatDate, hasStarted, timeUntil } from "./departure";

describe("hasStarted", () => {
  it.each([
    ["the evening before", "2027-05-05T22:59:00Z", false],
    ["the morning it starts", "2027-05-06T00:00:00Z", true],
    ["afterwards", "2027-05-20T12:00:00Z", true],
  ])("%s", (_name, now, expected) => {
    expect(hasStarted("2027-05-06", new Date(now))).toBe(expected);
  });
});

describe("timeUntil", () => {
  it.each([
    ["2027-02-25", "in 10 weeks"],
    ["2027-04-22", "in 2 weeks"],
    ["2027-04-23", "in 13 days"],
    ["2027-05-05", "tomorrow"],
  ])("from %s is %s", (today, expected) => {
    expect(timeUntil("2027-05-06", new Date(today))).toBe(expected);
  });
});

it("writes dates the way people say them", () => {
  expect(formatDate("2027-05-06")).toBe("Thursday 6 May");
});
