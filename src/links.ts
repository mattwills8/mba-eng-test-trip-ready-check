import { createHmac, timingSafeEqual } from "node:crypto";

export type TravellerLink = { departureId: string; travellerId: string; signature: string };
export type HostLink = { departureId: string; signature: string };

/**
 * Personal links that work without a login. Each one carries a signature, so
 * changing any part of the link stops it working.
 */
export function createLinks(secret: string) {
  // "traveller" and "host" are part of what's signed, so neither can pass as the other.
  const sign = (...parts: string[]) =>
    createHmac("sha256", secret).update(JSON.stringify(parts)).digest("base64url");

  const matches = (signature: string, expected: string) => {
    const [a, b] = [Buffer.from(signature), Buffer.from(expected)];
    return a.length === b.length && timingSafeEqual(a, b);
  };

  return {
    travellerPath: (departureId: string, travellerId: string) =>
      `/check/${departureId}/${travellerId}/${sign("traveller", departureId, travellerId)}`,
    hostPath: (departureId: string) => `/host/${departureId}/${sign("host", departureId)}`,
    isTravellerLink: (link: TravellerLink) =>
      matches(link.signature, sign("traveller", link.departureId, link.travellerId)),
    isHostLink: (link: HostLink) => matches(link.signature, sign("host", link.departureId)),
  };
}

export type Links = ReturnType<typeof createLinks>;
