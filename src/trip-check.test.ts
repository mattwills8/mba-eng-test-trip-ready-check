import { beforeEach, describe, expect, it } from "vitest";
import { openAnswers, type AnswerStore } from "@/db/answers";
import type { Departure } from "@/domain/departure";
import { createLinks, type HostLink, type TravellerLink } from "@/links";
import { createTripCheck } from "./trip-check";

const departure: Departure = {
  id: "may-6",
  startDate: "2027-05-06",
  host: { name: "Youssef", email: "youssef@example.com" },
  travellers: [
    { id: "sam", name: "Sam", email: "sam@example.com" },
    { id: "leo", name: "Leo", email: "leo@example.com" },
  ],
};
const mustHaves = [
  { id: "walking", title: "Walking", detail: "", advice: "" },
  { id: "boots", title: "Boots", detail: "", advice: "" },
];
const links = createLinks("test-secret");

function travellerLink(travellerId: string): TravellerLink {
  const signature = links.travellerPath(departure.id, travellerId).split("/").at(-1)!;
  return { departureId: departure.id, travellerId, signature };
}
const hostLink: HostLink = {
  departureId: departure.id,
  signature: links.hostPath(departure.id).split("/").at(-1)!,
};

let answers: AnswerStore;
let now: Date;
let tripCheck: ReturnType<typeof createTripCheck>;

beforeEach(() => {
  answers = openAnswers(":memory:");
  now = new Date("2027-02-25T09:00:00Z");
  tripCheck = createTripCheck({
    mustHaves,
    bookings: { getDeparture: async (id) => (id === departure.id ? departure : null) },
    answers,
    links,
    now: () => now,
  });
});

describe("answering the check", () => {
  it("shows a traveller their latest answers", async () => {
    await tripCheck.save(travellerLink("sam"), { walking: "ready", boots: "worried" });
    await tripCheck.save(travellerLink("sam"), { walking: "ready", boots: "ready" });

    const view = await tripCheck.forTraveller(travellerLink("sam"));
    expect(view?.answers).toEqual({ walking: "ready", boots: "ready" });
  });

  it("doesn't call someone ready if a question was added after they answered", async () => {
    await answers.save(departure.id, "sam", { walking: "ready" }, now);

    const view = await tripCheck.forTraveller(travellerLink("sam"));
    expect(view?.status).toBe("not_answered");
  });

  it("saves nothing when a question is missed", async () => {
    expect(await tripCheck.save(travellerLink("sam"), { walking: "ready" })).toBe("incomplete");
    expect(await answers.history(departure.id)).toEqual([]);
  });

  it("doesn't say it saved when the database fails", async () => {
    answers.save = async () => {
      throw new Error("The database is down");
    };
    const allReady = { walking: "ready", boots: "ready" };
    await expect(tripCheck.save(travellerLink("sam"), allReady)).rejects.toThrow("down");
  });

  it("closes on the day the trip starts", async () => {
    now = new Date("2027-05-06T05:00:00Z");
    const allReady = { walking: "ready", boots: "ready" };

    expect(await tripCheck.save(travellerLink("sam"), allReady)).toBe("trip_started");
    expect(await answers.history(departure.id)).toEqual([]);
    expect((await tripCheck.forTraveller(travellerLink("sam")))?.closed).toBe(true);
  });
});

describe("the host's view", () => {
  it("moves someone down the list when they close their gap", async () => {
    const statuses = async () =>
      (await tripCheck.forHost(hostLink))?.groups.map((group) => [
        group.status,
        group.people.map((person) => person.traveller.name),
      ]);

    await tripCheck.save(travellerLink("leo"), { walking: "ready", boots: "worried" });
    expect(await statuses()).toEqual([
      ["worried", ["Leo"]],
      ["not_answered", ["Sam"]],
    ]);

    await tripCheck.save(travellerLink("leo"), { walking: "ready", boots: "ready" });
    expect(await statuses()).toEqual([
      ["not_answered", ["Sam"]],
      ["ready", ["Leo"]],
    ]);
  });
});

describe("links", () => {
  const allReady = { walking: "ready", boots: "ready" };

  it.each<[string, TravellerLink]>([
    ["a changed signature", { ...travellerLink("sam"), signature: "x".repeat(43) }],
    ["an empty signature", { ...travellerLink("sam"), signature: "" }],
    ["someone else's signature", { ...travellerLink("sam"), travellerId: "leo" }],
    ["a traveller who isn't on the trip", travellerLink("zoe")],
  ])("refuses to show or save answers with %s", async (_name, link) => {
    expect(await tripCheck.forTraveller(link)).toBeNull();
    expect(await tripCheck.save(link, allReady)).toBe("bad_link");
    expect(await answers.history(departure.id)).toEqual([]);
  });

  it("doesn't let a traveller's link open the host's page", async () => {
    const { signature } = travellerLink("sam");
    expect(await tripCheck.forHost({ departureId: departure.id, signature })).toBeNull();
  });

  it("stops working if the secret changes", () => {
    expect(createLinks("another-secret").isTravellerLink(travellerLink("sam"))).toBe(false);
  });
});
