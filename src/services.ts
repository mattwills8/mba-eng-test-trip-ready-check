import { toubkal } from "@/content/toubkal";
import { openAnswers } from "@/db/answers";
import { mockBookings } from "@/integrations/bookings";
import { printedMessages } from "@/integrations/messages";
import { createLinks } from "@/links";
import { createTripCheck } from "@/trip-check";

export const LOCAL_URL = "http://localhost:3000";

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
  const { LINK_SECRET, NODE_ENV, BASE_URL = LOCAL_URL } = process.env;
  if (LINK_SECRET) return LINK_SECRET;
  // Scripts don't run in production mode, so check where their links will point too.
  if (NODE_ENV === "production" || !BASE_URL.startsWith("http://localhost")) {
    throw new Error("Set LINK_SECRET. Without the right one, links are unsafe or won't work.");
  }
  return "development-only";
}

let services: ReturnType<typeof createServices> | undefined;

/** Created on first use, so building the app needs no secret or database. */
export function getServices() {
  return (services ??= createServices());
}
