import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { toubkal } from "@/content/toubkal";
import { formatDate, timeUntil } from "@/domain/departure";
import { ANSWERS, type Answer, type Gap, type MustHave, type Status } from "@/domain/readiness";
import type { TravellerLink } from "@/links";
import { getServices } from "@/services";
import { saveAnswers } from "./actions";

const ANSWER_LABELS: Record<Answer, string> = {
  ready: "Ready",
  working_on_it: "Working on it",
  worried: "Worried about this",
};

type Props = {
  params: Promise<TravellerLink>;
  searchParams: Promise<{ saved?: string; incomplete?: string }>;
};

export const metadata: Metadata = { title: `Are you ready for ${toubkal.name}?` };

export default async function CheckPage({ params, searchParams }: Props) {
  const link = await params;
  const { saved, incomplete } = await searchParams;

  const view = await getServices().tripCheck.forTraveller(link);
  if (!view) notFound();
  const { departure, traveller, answers, status, gaps, closed } = view;

  if (closed) {
    return (
      <>
        <h1>This check has closed</h1>
        <p>
          Hi {traveller.name}. Your trip has started, so you can&apos;t change your answers here. If
          you need help, please talk to your guide.
        </p>
      </>
    );
  }

  return (
    <>
      <h1>Are you ready for {toubkal.name}?</h1>
      <p>
        Hi {traveller.name}. You leave on {formatDate(departure.startDate)},{" "}
        {timeUntil(departure.startDate, new Date())}.
      </p>

      {incomplete && (
        <p className="notice problem" role="alert">
          Please answer every question. Nothing has been saved yet.
        </p>
      )}
      {saved && answers && (
        <p className="notice" role="alert">
          Your answers are saved.
        </p>
      )}
      {answers && <NextSteps status={status} gaps={gaps} />}

      <h2>{answers ? "Change your answers" : "Tell us where you are"}</h2>
      <p>
        Your host {departure.host.name}, their guides and our trip team will see your answers, so
        they can help you. <strong>No answer can cost you your place.</strong>
      </p>
      <form action={saveAnswers.bind(null, link)}>
        {toubkal.mustHaves.map((mustHave) => (
          <Question key={mustHave.id} mustHave={mustHave} answer={answers?.[mustHave.id]} />
        ))}
        <button type="submit">{answers ? "Save changes" : "Save my answers"}</button>
      </form>
    </>
  );
}

function NextSteps({ status, gaps }: { status: Status; gaps: Gap[] }) {
  if (status === "not_answered") {
    return (
      <section>
        <h2>There&apos;s a new question</h2>
        <p>We&apos;ve added something since you last answered. Please answer it below.</p>
      </section>
    );
  }
  if (status === "ready") {
    return (
      <section>
        <h2>You&apos;re ready</h2>
        <p>There&apos;s nothing else to do. If something changes, come back and tell us.</p>
      </section>
    );
  }

  return (
    <section>
      <h2>What to do next</h2>
      {status === "worried" && (
        <p>Your host can see what you&apos;re worried about, so they can help before you leave.</p>
      )}
      <ul className="cards">
        {gaps.map(({ mustHave, answer }) => (
          <li key={mustHave.id} className="card">
            <h3>{mustHave.title}</h3>
            <p className={`tag ${answer}`}>{ANSWER_LABELS[answer]}</p>
            <p>{mustHave.advice}</p>
          </li>
        ))}
      </ul>
      <p>Come back to this link when something changes, and update your answers.</p>
    </section>
  );
}

function Question({ mustHave, answer }: { mustHave: MustHave; answer: Answer | undefined }) {
  const detailId = `${mustHave.id}-detail`;
  return (
    <fieldset className="card" aria-describedby={detailId}>
      <legend>{mustHave.title}</legend>
      <p id={detailId}>{mustHave.detail}</p>
      <div className="options">
        {ANSWERS.map((option) => (
          <label key={option}>
            <input
              type="radio"
              name={mustHave.id}
              value={option}
              defaultChecked={option === answer}
              required
            />
            {ANSWER_LABELS[option]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
