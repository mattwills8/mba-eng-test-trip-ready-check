import { mkdirSync } from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import type { Answers } from "@/domain/readiness";

/** One press of "Save": a traveller's answer to every must-have at that moment. */
export type SavedAnswers = { travellerId: string; answers: Answers; savedAt: Date };

/** Returns promises, because most databases a team would swap in do. */
export type AnswerStore = {
  save(departureId: string, travellerId: string, answers: Answers, at: Date): Promise<void>;
  /** Everything saved for a departure, oldest first. */
  history(departureId: string): Promise<SavedAnswers[]>;
};

// Rows are only ever added. Overwriting them would lose the record of a gap
// closing, which is how we'll judge the pilot.
const SCHEMA = `
  CREATE TABLE IF NOT EXISTS saved_answers (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    departure_id TEXT NOT NULL,
    traveller_id TEXT NOT NULL,
    answers      TEXT NOT NULL, -- JSON: must-have id to answer
    saved_at     TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS saved_answers_by_departure ON saved_answers (departure_id);
`;

type Row = { traveller_id: string; answers: string; saved_at: string };

/** Opens the database file, creating it if needed. Use ":memory:" in tests. */
export function openAnswers(file: string): AnswerStore {
  if (file !== ":memory:") mkdirSync(path.dirname(file), { recursive: true });
  const db = new Database(file);
  db.exec(SCHEMA);

  const insert = db.prepare(
    "INSERT INTO saved_answers (departure_id, traveller_id, answers, saved_at) VALUES (?, ?, ?, ?)",
  );
  const select = db.prepare<[string], Row>(
    "SELECT traveller_id, answers, saved_at FROM saved_answers WHERE departure_id = ? ORDER BY id",
  );

  return {
    async save(departureId, travellerId, answers, at) {
      insert.run(departureId, travellerId, JSON.stringify(answers), at.toISOString());
    },
    async history(departureId) {
      return select.all(departureId).map((row) => ({
        travellerId: row.traveller_id,
        answers: JSON.parse(row.answers) as Answers,
        savedAt: new Date(row.saved_at),
      }));
    },
  };
}
