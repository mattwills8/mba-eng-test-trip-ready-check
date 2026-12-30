import type { Departure } from "@/domain/departure";

/**
 * Where the real booking system connects.
 *
 * To go live, write a `Bookings` that reads a departure and its travellers from
 * the booking API, and use it in `src/services.ts` in place of the mock.
 */
export type Bookings = {
  getDeparture(id: string): Promise<Departure | null>;
};

export const DEMO_DEPARTURE_ID = "toubkal-demo";

/** One made-up departure that's always ten weeks away, which is when we'd send the check. */
export function mockBookings(today: Date): Bookings {
  const start = new Date(today);
  start.setUTCDate(start.getUTCDate() + 10 * 7);

  const departure: Departure = {
    id: DEMO_DEPARTURE_ID,
    startDate: start.toISOString().slice(0, 10),
    host: { name: "Youssef", email: "youssef@example.com" },
    travellers: ["Sam", "Priya", "Leo", "Ana", "Tom", "Grace", "Omar", "Beth"].map((name) => ({
      id: name.toLowerCase(),
      name,
      email: `${name.toLowerCase()}@example.com`,
    })),
  };

  return {
    async getDeparture(id) {
      return id === departure.id ? departure : null;
    },
  };
}
