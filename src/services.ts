import { toubkal } from "@/content/toubkal";
import { openAnswers } from "@/db/answers";
import { mockBookings } from "@/integrations/bookings";
import { printedMessages } from "@/integrations/messages";
import { createLinks } from "@/links";
import { createTripCheck } from "@/trip-check";

/** The one place that chooses real services or mocks. */
function createServices() {
  const now = () => new Date();
  const bookings = mockBookings(now());
  const answers = openAnswers(process.env.DATABASE_PATH ?? "data/answers.db");
  const links = createLinks(linkSecret());

  return {
    bookings,
    answers,
    links,
    messages: printedMessages,
    tripCheck: createTripCheck({ mustHaves: toubkal.mustHaves, bookings, answers, links, now }),
  };
}

function linkSecret(): string {
  if (process.env.LINK_SECRET) return process.env.LINK_SECRET;
  if (process.env.NODE_ENV === "production") {
    throw new Error("Set LINK_SECRET. Without it, anyone could make a working link.");
  }
  return "development-only";
}

let services: ReturnType<typeof createServices> | undefined;

/** Created on first use, so building the app needs no secret or database. */
export function getServices() {
  return (services ??= createServices());
}
