import type { AnswerStore, SavedAnswers } from "@/db/answers";
import { hasStarted, type Departure, type Traveller } from "@/domain/departure";
import {
  findGaps,
  groupForHost,
  parseAnswers,
  statusOf,
  type Answers,
  type MustHave,
} from "@/domain/readiness";
import type { Bookings } from "@/integrations/bookings";
import type { HostLink, Links, TravellerLink } from "@/links";

type Dependencies = {
  mustHaves: MustHave[];
  bookings: Bookings;
  answers: AnswerStore;
  links: Links;
  now: () => Date;
};

export type SaveResult = "saved" | "incomplete" | "trip_started" | "bad_link";

function latestAnswers(history: SavedAnswers[]): Map<string, Answers> {
  // History is oldest first, so later answers replace earlier ones.
  return new Map(history.map((saved) => [saved.travellerId, saved.answers]));
}

/**
 * Everything the pages can do. Each method checks the link itself, so nothing
 * can read or save answers without a valid one.
 */
export function createTripCheck({ mustHaves, bookings, answers, links, now }: Dependencies) {
  async function find(
    link: TravellerLink,
  ): Promise<{ departure: Departure; traveller: Traveller } | null> {
    if (!links.isTravellerLink(link)) return null;
    const departure = await bookings.getDeparture(link.departureId);
    // A valid link can outlive a booking, for example if someone cancels.
    const traveller = departure?.travellers.find(({ id }) => id === link.travellerId);
    return departure && traveller ? { departure, traveller } : null;
  }

  return {
    async forTraveller(link: TravellerLink) {
      const found = await find(link);
      if (!found) return null;
      const latest = latestAnswers(await answers.history(link.departureId)).get(link.travellerId);
      return {
        ...found,
        closed: hasStarted(found.departure.startDate, now()),
        answers: latest ?? null,
        status: statusOf(mustHaves, latest ?? {}),
        gaps: findGaps(mustHaves, latest ?? {}),
      };
    },

    async save(link: TravellerLink, input: Record<string, unknown>): Promise<SaveResult> {
      const found = await find(link);
      if (!found) return "bad_link";
      if (hasStarted(found.departure.startDate, now())) return "trip_started";
      const parsed = parseAnswers(mustHaves, input);
      if (!parsed) return "incomplete";
      await answers.save(link.departureId, link.travellerId, parsed, now());
      return "saved";
    },

    async forHost(link: HostLink) {
      if (!links.isHostLink(link)) return null;
      const departure = await bookings.getDeparture(link.departureId);
      if (!departure) return null;
      const latest = latestAnswers(await answers.history(departure.id));
      return { departure, groups: groupForHost(mustHaves, departure.travellers, latest) };
    },
  };
}
