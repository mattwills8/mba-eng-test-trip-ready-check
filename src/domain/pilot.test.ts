import { expect, it } from "vitest";
import { measurePilot } from "./pilot";
import type { Answer } from "./readiness";

const saved = (travellerId: string, boots: Answer, walking: Answer) => ({
  travellerId,
  answers: { boots, walking },
});

it("counts who answered, however many times they did", () => {
  const history = [saved("sam", "ready", "ready"), saved("sam", "ready", "ready")];
  expect(measurePilot(["sam", "leo"], history)).toMatchObject({ invited: 2, answered: 1 });
});

it("counts a gap as closed once the latest answer is ready", () => {
  const history = [
    saved("sam", "worried", "working_on_it"),
    saved("leo", "worried", "ready"),
    saved("sam", "ready", "working_on_it"),
  ];
  expect(measurePilot(["sam", "leo"], history)).toMatchObject({ gapsFound: 3, gapsClosed: 1 });
});

it("doesn't count moving from worried to working on it as closed", () => {
  const history = [saved("sam", "worried", "ready"), saved("sam", "working_on_it", "ready")];
  expect(measurePilot(["sam"], history)).toMatchObject({ gapsFound: 1, gapsClosed: 0 });
});

it("counts a gap that comes back as open, and only once", () => {
  const history = [
    saved("sam", "worried", "ready"),
    saved("sam", "ready", "ready"),
    saved("sam", "worried", "ready"),
  ];
  expect(measurePilot(["sam"], history)).toMatchObject({ gapsFound: 1, gapsClosed: 0 });
});

it("leaves out people who are no longer on the trip", () => {
  const history = [saved("zoe", "worried", "ready")];
  expect(measurePilot(["sam"], history)).toEqual({
    invited: 1,
    answered: 0,
    gapsFound: 0,
    gapsClosed: 0,
  });
});

it("doesn't count a question added part-way through as a gap", () => {
  const history = [
    { travellerId: "sam", answers: { boots: "ready" as const } },
    saved("sam", "ready", "ready"),
  ];
  expect(measurePilot(["sam"], history)).toMatchObject({ gapsFound: 0, gapsClosed: 0 });
});
