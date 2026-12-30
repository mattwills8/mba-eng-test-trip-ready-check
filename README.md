# Trip-ready check

Some travellers arrive under-prepared, and it affects their whole group. This app asks them, ten weeks before they leave, whether they're ready for the few things their trip depends on. That leaves time to fix a "no".

This is the first slice of the proposal, for one trip: Mount Toubkal in a weekend.

- **Travellers** open a personal link, answer three questions, and get one piece of advice for each thing they aren't ready for. They can come back and update their answers.
- **Hosts** open their own link and see who needs help, and with what. Anyone who's worried comes first.

The pilot has three targets, and all three are guesses until we've run it: 70% of people answer, half the gaps close before departure, and hosts score those groups a point higher.

**Left out on purpose:**

- **Automatic emails.** The pilot sends fewer than 100 links, so a person can do it.
- **Other trips.** We should learn whether this works on one trip before every host has to set up their own.
- **Medical questions.** They need a proper privacy review first.

## Run it

You need Node 22 or later. There are no accounts or keys to set up.

```bash
npm install
npm run dev
```

In a second terminal, add some example answers and print the links:

```bash
npm run examples
npm run invites
```

Open Sam's link to answer as a traveller. Open Youssef's, the last one, to see the host's page. All the people are made up.

There's no home page, because everyone arrives by their own link. If port 3000 is busy, Next.js picks another one. Put that port in front of the command, like `BASE_URL=http://localhost:3001 npm run invites`.

| Command            | What it does                                                          |
| ------------------ | --------------------------------------------------------------------- |
| `npm run check`    | Checks formatting, linting and types, and runs the unit tests         |
| `npm run test:e2e` | Runs the browser tests. First run `npx playwright install chromium`   |
| `npm run invites`  | Prints a message for each traveller and the host, to send by hand     |
| `npm run report`   | Prints how many people answered and how many gaps closed              |
| `npm run examples` | Adds example answers. To start again, stop the app and delete `data/` |

GitHub runs the checks and the browser tests on every push to `main` and every pull request.

## How it's organised

```
src/domain/        The rules: what counts as a gap, who needs help, when the check closes
src/content/       Toubkal's must-haves and advice
src/trip-check.ts  Everything the pages can do. It checks every link
src/links.ts       Makes and checks the signed links
src/integrations/  Bookings and messages, both mocked
src/db/            Saved answers, in SQLite
src/services.ts    The one place that chooses real services or mocks
src/app/           The two pages
scripts/           The commands above
e2e/               Browser tests
```

To change the wording of a question or its advice, edit `src/content/toubkal.ts`.

### Choices worth knowing about

- **Answers are never overwritten.** One of our targets is for half the gaps to close before departure. We can only measure that if we keep the earlier answers.
- **Links are signed, so there's no login.** Changing any part of a link stops it working, and a traveller's link can't open the host's page.
- **There's no free-text box.** People would use it for medical details, and health data needs its own privacy work.
- **A missing answer never counts as ready.** Hosts see "haven't answered", so they don't get false comfort.
- **The pages work without JavaScript.** They're forms and links, so there was no need for more.

### Where real services connect

| Service  | Now                                                 | To connect the real one                              |
| -------- | --------------------------------------------------- | ---------------------------------------------------- |
| Bookings | One made-up trip, always ten weeks away             | Write a `Bookings` in `src/integrations/bookings.ts` |
| Email    | Messages are printed, and someone sends them        | Write a `Messages` in `src/integrations/messages.ts` |
| Database | A SQLite file, which is enough for under 100 people | Write an `AnswerStore` in `src/db/answers.ts`        |

Then swap it in `src/services.ts`. Settings are explained in `.env.example`.

## Assumed answers

The proposal ended with questions for the team. These are the made-up answers I built on.

| Question                                          | Assumed answer                                                                          |
| ------------------------------------------------- | --------------------------------------------------------------------------------------- |
| What's behind the average score of 7?             | Most trips score 8 or 9, and about a third score 4 or 5. So we need to find individuals |
| What can we offer someone who isn't ready?        | A free swap until the final balance is due. The customer team arranges it by hand       |
| How do we make it feel safe to say "I'm worried"? | Say who sees the answers, and that nobody loses their place. Hosts have agreed          |
| Where should we ask?                              | A personal link by email, sent by hand for the pilot                                    |
| Can we read bookings?                             | Yes, departures and their travellers                                                    |
| Can we add questions to the passenger form?       | Yes, but it's slower to change, so the pilot has its own page                           |
| Can we link host scores to a trip?                | Yes, each score is stored against its departure                                         |

I also assumed the host will approve the must-haves and advice before anyone sees them. The must-haves come from the public trip page. The advice is a draft.

## Before real travellers use it

These don't matter for a demo, but they would for real people.

- **Approve the advice.** The host needs to sign off `src/content/toubkal.ts`.
- **Decide how long to keep answers.** Nothing deletes them yet.
- **Decide what happens if a link is shared.** Links don't expire, and the only way to cancel one is to change the secret, which cancels all of them.
- **Host it somewhere with a permanent disk,** or move to the team's own database.
- **Add error monitoring,** so we hear about a broken link before a traveller tells us.

## What I'd do next

First, run the pilot: send the check to one of each Thursday and Friday pair, and compare host scores. What we build next depends on what we see.

- **If it works,** build slice 2: automatic sending, with reminders.
- **If few people answer,** move the questions into the passenger form.
- **If people say "ready" but hosts disagree,** ask for facts, such as their longest recent walk.
- **If gaps don't close,** improve the help before anything else.

## How I worked with AI

I used Claude Code for the proposal and the build.

**Planning.** It drafted the proposal using real trip and review data. That changed the plan: the obvious pilot was Tour du Mont Blanc, but Toubkal has more people finding it harder than expected, and four times as many departures in May and June. I asked whether the numbers were made up. Most weren't, but the success targets were guesses, so the proposal now says so. I asked for a written plan before any code, then settled the decisions it raised.

**Guidance.** [AGENTS.md](AGENTS.md) has the rules an agent couldn't work out from the code, such as never blocking a traveller and never overwriting an answer. It also says what counts as finished.

**Checks.** The agent wrote tests for the rules alongside the code. It also had to pass the automatic checks and look at each page at phone size. Two bugs only showed up in a browser:

- After a second save, the page stayed scrolled to the bottom, so people would have missed their next steps.
- A privacy setting stopped the form working without JavaScript.

Then a second agent, which hadn't seen any of the earlier work, reviewed a fresh copy using only the README. It also broke the code on purpose to see what the tests missed. It found three bugs, all now fixed:

- Going back after an update brought up the old answers, and saving those undid the update.
- If we added a question part-way through, someone could be told "You're ready" without answering it.
- Swapping in a real database, as this README describes, could have hidden a failed save.

The tests now cover the other gaps it found, except the page people see once their trip has started. The rule for when that happens has a unit test, but the page itself doesn't.

**Where a person needs to stay involved:**

- **Safety wording.** Bad advice about a mountain can hurt someone, and an agent will write it confidently. The host has to approve it.
- **Promises to people.** "No answer can cost you your place" is only true if the team and hosts keep to it.
- **Privacy.** What we collect, who sees it and how long we keep it are decisions someone has to answer for.
- **What the results mean.** With only seven pairs of trips, the numbers need judgement as well as arithmetic.

## Time spent

- Proposal: about 1 hour
- Build: **to add before submitting**. The commits are close together because Claude Code wrote the code in one sitting.
