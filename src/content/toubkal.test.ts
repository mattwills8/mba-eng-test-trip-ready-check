import { expect, it } from "vitest";
import { toubkal } from "./toubkal";

it("gives every must-have its own id, so answers can't be mixed up", () => {
  const ids = toubkal.mustHaves.map((mustHave) => mustHave.id);
  expect(new Set(ids).size).toBe(ids.length);
});

it("keeps to the three to five must-haves we agreed, so the check stays short", () => {
  expect(toubkal.mustHaves.length).toBeGreaterThanOrEqual(3);
  expect(toubkal.mustHaves.length).toBeLessThanOrEqual(5);
});
