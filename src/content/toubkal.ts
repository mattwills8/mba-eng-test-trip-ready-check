import type { MustHave } from "@/domain/readiness";

type Trip = { name: string; mustHaves: MustHave[] };

/**
 * What the Toubkal weekend depends on.
 *
 * DRAFT: the must-haves come from the public trip page. The advice is a first
 * draft, and the host needs to approve it before any traveller sees it.
 *
 * Saved answers refer to each `id`, so change the wording but keep the ids.
 */
export const toubkal: Trip = {
  name: "Mount Toubkal",
  mustHaves: [
    {
      id: "long-days",
      title: "Walking for up to 10 hours in a day",
      detail: "With steep climbs, at high altitude.",
      advice:
        "Do one long, hilly walk a week and add about an hour each time. Aim for a day of seven or eight hours at least two weeks before you leave.",
    },
    {
      id: "loose-ground",
      title: "Walking on steep, loose ground",
      detail: "Parts of the path are loose stones, both going up and coming down.",
      advice:
        "Practise on rough, stony paths, especially downhill. Take short steps and go slowly. Walking poles help a lot, so try some before you leave.",
    },
    {
      id: "boots",
      title: "Broken-in hiking boots",
      detail: "Boots you've already walked in, not a new pair or trainers.",
      advice:
        "Get your boots now and wear them on every walk until you leave. If they still rub after a few walks, there's time to change them.",
    },
  ],
};
