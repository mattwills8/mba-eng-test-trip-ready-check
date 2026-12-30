import { expect, it } from "vitest";
import { buildInvites } from "./invites";
import { createLinks } from "./links";

const links = createLinks("test-secret");
const invites = buildInvites({
  tripName: "Mount Toubkal",
  mustHaveCount: 3,
  departure: {
    id: "may-6",
    startDate: "2027-05-06",
    host: { name: "Youssef", email: "youssef@example.com" },
    travellers: [
      { id: "sam", name: "Sam", email: "sam@example.com" },
      { id: "leo", name: "Leo", email: "leo@example.com" },
    ],
  },
  links,
  baseUrl: "https://example.com",
  today: new Date("2027-02-25"),
});

it("sends each person only their own link", () => {
  const linkSentTo = invites.map(({ to, body }) => [to, body.match(/https:\S+/g)]);

  expect(linkSentTo).toEqual([
    ["sam@example.com", [`https://example.com${links.travellerPath("may-6", "sam")}`]],
    ["leo@example.com", [`https://example.com${links.travellerPath("may-6", "leo")}`]],
    ["youssef@example.com", [`https://example.com${links.hostPath("may-6")}`]],
  ]);
});

it("tells travellers when they leave and that their place is safe", () => {
  expect(invites[0]?.body).toContain("You leave for Mount Toubkal in 10 weeks.");
  expect(invites[0]?.body).toContain("no answer can cost you your place");
});
