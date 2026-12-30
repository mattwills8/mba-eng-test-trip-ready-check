/**
 * Adds example answers to the made-up departure, so there's something to look at.
 *
 *   npm run examples
 */
import "./load-env";
import type { Answer } from "@/domain/readiness";
import { DEMO_DEPARTURE_ID } from "@/integrations/bookings";
import { getServices } from "@/services";

const { answers } = getServices();

if ((await answers.history(DEMO_DEPARTURE_ID)).length > 0) {
  console.log("There are already some answers, so nothing was added.");
  process.exit();
}

async function save(travellerId: string, longDays: Answer, looseGround: Answer, boots: Answer) {
  const given = { "long-days": longDays, "loose-ground": looseGround, boots };
  await answers.save(DEMO_DEPARTURE_ID, travellerId, given, new Date());
}

await save("priya", "ready", "worried", "ready");
await save("leo", "worried", "ready", "working_on_it");
await save("ana", "ready", "ready", "working_on_it");
await save("tom", "ready", "ready", "ready");
// Grace wasn't ready at first, then closed her gap.
await save("grace", "ready", "ready", "working_on_it");
await save("grace", "ready", "ready", "ready");

console.log("Added example answers. Run `npm run invites` for the links.");
