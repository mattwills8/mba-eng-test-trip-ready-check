/**
 * Prints a message for each traveller and the host, ready to send by hand.
 *
 *   npm run invites [departure-id]
 */
import "./load-env";
import { toubkal } from "@/content/toubkal";
import { DEMO_DEPARTURE_ID } from "@/integrations/bookings";
import { buildInvites } from "@/invites";
import { getServices } from "@/services";

const departureId = process.argv[2] ?? DEMO_DEPARTURE_ID;
const { bookings, links, messages } = getServices();

const departure = await bookings.getDeparture(departureId);
if (!departure) {
  console.error(`There's no departure called "${departureId}".`);
  process.exit(1);
}

const invites = buildInvites({
  tripName: toubkal.name,
  mustHaveCount: toubkal.mustHaves.length,
  departure,
  links,
  baseUrl: process.env.BASE_URL ?? "http://localhost:3000",
  today: new Date(),
});
for (const invite of invites) await messages.send(invite);
