import type { Answers } from "./readiness";

export type PilotResult = {
  invited: number;
  answered: number;
  /** Must-haves that someone, at any point, said they weren't ready for. */
  gapsFound: number;
  /** Gaps where that person's latest answer is "ready". */
  gapsClosed: number;
};

/** `history` is everything saved for a departure, oldest first. */
export function measurePilot(
  travellerIds: string[],
  history: { travellerId: string; answers: Answers }[],
): PilotResult {
  const result = { invited: travellerIds.length, answered: 0, gapsFound: 0, gapsClosed: 0 };

  for (const travellerId of travellerIds) {
    const saves = history.filter((saved) => saved.travellerId === travellerId);
    const latest = saves.at(-1);
    if (!latest) continue;
    result.answered += 1;

    for (const [mustHaveId, latestAnswer] of Object.entries(latest.answers)) {
      // No answer isn't a gap: the question may have been added after an earlier save.
      const wasGap = saves.some(({ answers }) => (answers[mustHaveId] ?? "ready") !== "ready");
      if (!wasGap) continue;
      result.gapsFound += 1;
      if (latestAnswer === "ready") result.gapsClosed += 1;
    }
  }
  return result;
}
