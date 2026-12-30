export type Traveller = { id: string; name: string; email: string };

export type Departure = {
  id: string;
  /** Like "2027-05-06". Dates have no time, because trips start on a day, not a minute. */
  startDate: string;
  host: { name: string; email: string };
  travellers: Traveller[];
};

const DAY_MS = 24 * 60 * 60 * 1000;

function daysUntil(startDate: string, today: Date): number {
  const todayDate = today.toISOString().slice(0, 10);
  return Math.round((Date.parse(startDate) - Date.parse(todayDate)) / DAY_MS);
}

/** The check closes on the day the trip starts, when it's too late to fix anything. */
export function hasStarted(startDate: string, today: Date): boolean {
  return daysUntil(startDate, today) <= 0;
}

/** "in 10 weeks", "in 9 days" or "tomorrow". */
export function timeUntil(startDate: string, today: Date): string {
  const days = daysUntil(startDate, today);
  const format = new Intl.RelativeTimeFormat("en-GB", { numeric: "auto" });
  return days >= 14 ? format.format(Math.floor(days / 7), "week") : format.format(days, "day");
}

/** "Thursday 6 May" */
export function formatDate(startDate: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  })
    .format(new Date(startDate))
    .replace(",", "");
}
