import { expect, it } from "vitest";
import { openAnswers } from "./answers";

const monday = new Date("2027-03-01T09:00:00Z");
const friday = new Date("2027-03-05T09:00:00Z");

it("keeps earlier answers when someone updates theirs, oldest first", async () => {
  const answers = openAnswers(":memory:");
  await answers.save("may-6", "sam", { boots: "worried", walking: "ready" }, monday);
  await answers.save("may-6", "sam", { boots: "ready", walking: "ready" }, friday);

  expect(await answers.history("may-6")).toEqual([
    { travellerId: "sam", answers: { boots: "worried", walking: "ready" }, savedAt: monday },
    { travellerId: "sam", answers: { boots: "ready", walking: "ready" }, savedAt: friday },
  ]);
});

it("keeps each departure's answers separate", async () => {
  const answers = openAnswers(":memory:");
  await answers.save("may-6", "sam", { boots: "ready" }, monday);

  expect(await answers.history("may-7")).toEqual([]);
});
