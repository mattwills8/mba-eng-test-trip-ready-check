/**
 * Prints the two pilot targets we can measure here: how many people answered,
 * and how many gaps closed. Host scores are kept elsewhere.
 *
 *   npm run report [departure-id]
 */
import "./load-env";
import { measurePilot } from "@/domain/pilot";
import { DEMO_DEPARTURE_ID } from "@/integrations/bookings";
import { getServices } from "@/services";

const departureId = process.argv[2] ?? DEMO_DEPARTURE_ID;
const { bookings, answers } = getServices();

const departure = await bookings.getDeparture(departureId);
if (!departure) {
  console.error(`There's no departure called "${departureId}".`);
  process.exit(1);
}

const travellerIds = departure.travellers.map(({ id }) => id);
const result = measurePilot(travellerIds, await answers.history(departureId));

const share = (part: number, whole: number) =>
  whole === 0 ? "none yet" : `${part} of ${whole} (${Math.round((part / whole) * 100)}%)`;

console.log(`${departureId}, leaving ${departure.startDate}`);
console.log(`People who answered: ${share(result.answered, result.invited)}, target 70%`);
console.log(`Gaps closed:         ${share(result.gapsClosed, result.gapsFound)}, target 50%`);
