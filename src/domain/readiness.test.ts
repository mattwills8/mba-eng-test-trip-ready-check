import { describe, expect, it } from "vitest";
import {
  findGaps,
  groupForHost,
  parseAnswers,
  statusOf,
  type Answers,
  type MustHave,
} from "./readiness";

const mustHaves: MustHave[] = [
  { id: "walking", title: "Walking", detail: "", advice: "Walk more" },
  { id: "boots", title: "Boots", detail: "", advice: "Wear them in" },
];

describe("parseAnswers", () => {
  it("accepts an answer for every must-have", () => {
    expect(parseAnswers(mustHaves, { walking: "ready", boots: "worried" })).toEqual({
      walking: "ready",
      boots: "worried",
    });
  });

  it("refuses a missing answer, so a skipped question can't pass as ready", () => {
    expect(parseAnswers(mustHaves, { walking: "ready" })).toBeNull();
  });

  it("refuses an answer we don't offer", () => {
    expect(parseAnswers(mustHaves, { walking: "ready", boots: "my knee hurts" })).toBeNull();
  });

  it("drops fields we didn't ask for", () => {
    const input = { walking: "ready", boots: "ready", notes: "my knee hurts" };
    expect(parseAnswers(mustHaves, input)).toEqual({ walking: "ready", boots: "ready" });
  });
});

describe("findGaps", () => {
  it("returns every must-have that isn't ready, with the worries first", () => {
    const gaps = findGaps(mustHaves, { walking: "working_on_it", boots: "worried" });
    expect(gaps.map((gap) => [gap.mustHave.id, gap.answer])).toEqual([
      ["boots", "worried"],
      ["walking", "working_on_it"],
    ]);
  });

  it("returns nothing when everything is ready", () => {
    expect(findGaps(mustHaves, { walking: "ready", boots: "ready" })).toEqual([]);
  });
});

describe("statusOf", () => {
  it.each<[string, Answers, string]>([
    ["one worry outweighs everything else", { walking: "ready", boots: "worried" }, "worried"],
    ["something in progress", { walking: "ready", boots: "working_on_it" }, "working_on_it"],
    ["everything ready", { walking: "ready", boots: "ready" }, "ready"],
    ["no answers", {}, "not_answered"],
    ["some answers missing, the rest ready", { walking: "ready" }, "not_answered"],
    ["some answers missing, one worry", { boots: "worried" }, "worried"],
  ])("%s", (_name, answers, expected) => {
    expect(statusOf(mustHaves, answers)).toBe(expected);
  });
});

describe("groupForHost", () => {
  const sam = { id: "sam", name: "Sam" };
  const priya = { id: "priya", name: "Priya" };
  const leo = { id: "leo", name: "Leo" };
  const ana = { id: "ana", name: "Ana" };

  it("puts the people who most need help first", () => {
    const answers = new Map<string, Answers>([
      ["sam", { walking: "ready", boots: "ready" }],
      ["leo", { walking: "worried", boots: "ready" }],
      ["ana", { walking: "working_on_it", boots: "ready" }],
    ]);

    const groups = groupForHost(mustHaves, [sam, priya, leo, ana], answers);

    expect(groups.map((g) => [g.status, g.people.map((p) => p.traveller.name)])).toEqual([
      ["worried", ["Leo"]],
      ["working_on_it", ["Ana"]],
      ["not_answered", ["Priya"]],
      ["ready", ["Sam"]],
    ]);
  });

  it("shows what each person needs help with", () => {
    const answers = new Map<string, Answers>([
      ["leo", { walking: "worried", boots: "working_on_it" }],
    ]);

    const [group] = groupForHost(mustHaves, [leo], answers);

    expect(group?.people[0]?.gaps.map((gap) => gap.mustHave.title)).toEqual(["Walking", "Boots"]);
  });

  it("lists everyone as not answered before any answers arrive", () => {
    const groups = groupForHost(mustHaves, [sam, leo], new Map());
    expect(groups.map((g) => [g.status, g.people.length])).toEqual([["not_answered", 2]]);
  });
});
