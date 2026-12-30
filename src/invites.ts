import { timeUntil, type Departure } from "@/domain/departure";
import type { Message } from "@/integrations/messages";
import type { Links } from "@/links";

type InviteOptions = {
  tripName: string;
  mustHaveCount: number;
  departure: Departure;
  links: Links;
  /** Where the app is running, like "https://example.com". */
  baseUrl: string;
  today: Date;
};

/** One message for each traveller, then one for the host. */
export function buildInvites(options: InviteOptions): Message[] {
  const { tripName, mustHaveCount, departure, links, baseUrl, today } = options;
  const { host } = departure;

  const toTravellers = departure.travellers.map((traveller) => ({
    to: traveller.email,
    subject: `Are you ready for ${tripName}?`,
    body: `Hi ${traveller.name},

You leave for ${tripName} ${timeUntil(departure.startDate, today)}. Please tell us whether you're ready for the ${mustHaveCount} things this trip depends on. It takes about two minutes.

${baseUrl}${links.travellerPath(departure.id, traveller.id)}

If something worries you, please say so. There's still time to work on it, and no answer can cost you your place.

This link is just for you, so please don't forward it.`,
  }));

  const toHost = {
    to: host.email,
    subject: `Who's ready for ${tripName}?`,
    body: `Hi ${host.name},

We've asked your next group whether they're ready. This page shows who needs help, and with what. It updates as people answer.

${baseUrl}${links.hostPath(departure.id)}

It shows everyone's answers, so please only share it with your guides.`,
  };

  return [...toTravellers, toHost];
}
