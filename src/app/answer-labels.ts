import type { Answer } from "@/domain/readiness";

export const ANSWER_LABELS: Record<Answer, string> = {
  ready: "Ready",
  working_on_it: "Working on it",
  worried: "Worried about this",
};
