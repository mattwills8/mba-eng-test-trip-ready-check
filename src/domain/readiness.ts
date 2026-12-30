/** Something a trip depends on. The host agrees the wording. */
export type MustHave = {
  id: string;
  title: string;
  detail: string;
  /** What to do about it, shown to anyone who isn't ready. */
  advice: string;
};

export const ANSWERS = ["ready", "working_on_it", "worried"] as const;
export type Answer = (typeof ANSWERS)[number];

/** One traveller's answers, keyed by must-have id. */
export type Answers = Record<string, Answer>;

export type Gap = { mustHave: MustHave; answer: Exclude<Answer, "ready"> };

/** In the order a host should act on them. */
const STATUSES = ["worried", "working_on_it", "not_answered", "ready"] as const;
export type Status = (typeof STATUSES)[number];

export type HostGroup<T> = {
  status: Status;
  people: { traveller: T; gaps: Gap[] }[];
};

function isAnswer(value: unknown): value is Answer {
  return ANSWERS.some((answer) => answer === value);
}

/** Reads submitted answers. Returns null unless every must-have has an answer we offer. */
export function parseAnswers(
  mustHaves: MustHave[],
  input: Record<string, unknown>,
): Answers | null {
  const answers: Answers = {};
  for (const { id } of mustHaves) {
    const value = input[id];
    if (!isAnswer(value)) return null;
    answers[id] = value;
  }
  return answers;
}

/** The must-haves a traveller isn't ready for, worries first. */
export function findGaps(mustHaves: MustHave[], answers: Answers): Gap[] {
  const withAnswer = (answer: Gap["answer"]) =>
    mustHaves
      .filter((mustHave) => answers[mustHave.id] === answer)
      .map((mustHave) => ({ mustHave, answer }));
  return [...withAnswer("worried"), ...withAnswer("working_on_it")];
}

export function statusOf(mustHaves: MustHave[], answers: Answers): Status {
  const [mostUrgent] = findGaps(mustHaves, answers);
  if (mostUrgent) return mostUrgent.answer;
  return mustHaves.every(({ id }) => answers[id] === "ready") ? "ready" : "not_answered";
}

/** Sorts a group of travellers by who needs help most. Leaves out empty groups. */
export function groupForHost<T extends { id: string }>(
  mustHaves: MustHave[],
  travellers: T[],
  answersByTraveller: Map<string, Answers>,
): HostGroup<T>[] {
  const people = travellers.map((traveller) => {
    const answers = answersByTraveller.get(traveller.id) ?? {};
    return {
      traveller,
      gaps: findGaps(mustHaves, answers),
      status: statusOf(mustHaves, answers),
    };
  });

  return STATUSES.map((status) => ({
    status,
    people: people
      .filter((person) => person.status === status)
      .map(({ traveller, gaps }) => ({ traveller, gaps })),
  })).filter((group) => group.people.length > 0);
}
