import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { toubkal } from "@/content/toubkal";
import { formatDate } from "@/domain/departure";
import type { Status } from "@/domain/readiness";
import type { HostLink } from "@/links";
import { getServices } from "@/services";

const GROUPS: Record<Status, { heading: string; advice: string }> = {
  worried: {
    heading: "Worried",
    advice: "Talk to these people first. They're worried about something this trip depends on.",
  },
  working_on_it: {
    heading: "Working on it",
    advice: "They aren't ready yet, but they're on it. Check in with them nearer the time.",
  },
  not_answered: {
    heading: "Haven't answered",
    advice: "We don't know if they're ready yet. Please ask them to use the link we sent.",
  },
  ready: { heading: "Ready", advice: "They're ready for everything on the list." },
};

export const metadata: Metadata = { title: `Who's ready for ${toubkal.name}?` };

export default async function HostPage({ params }: { params: Promise<HostLink> }) {
  const view = await getServices().tripCheck.forHost(await params);
  if (!view) notFound();
  const { departure, groups } = view;

  const total = departure.travellers.length;
  const waiting = groups.find((group) => group.status === "not_answered")?.people.length ?? 0;

  return (
    <>
      <h1>Who&apos;s ready for {toubkal.name}?</h1>
      <p>
        Leaving on {formatDate(departure.startDate)}. {total - waiting} of {total} people have
        answered.
      </p>

      {groups.map(({ status, people }) => (
        <section key={status} aria-labelledby={status}>
          <h2 id={status}>
            {GROUPS[status].heading} ({people.length})
          </h2>
          <p>{GROUPS[status].advice}</p>
          <ul className="cards">
            {people.map(({ traveller, gaps }) => (
              <li key={traveller.id} className="card">
                <h3>{traveller.name}</h3>
                {gaps.length > 0 && (
                  <ul className="gaps">
                    {gaps.map(({ mustHave, answer }) => (
                      <li key={mustHave.id}>
                        {mustHave.title}:{" "}
                        <strong className={answer}>{GROUPS[answer].heading.toLowerCase()}</strong>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}

      <h2>Please keep our promise</h2>
      <p>
        We&apos;ve told everyone that no answer can cost them their place, and that only you, your
        guides and our trip team will see this page.
      </p>
    </>
  );
}
