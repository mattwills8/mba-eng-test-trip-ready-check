# Trip-ready check

Travellers on one trip (Mount Toubkal) say whether they meet its must-haves. Their host sees who needs help. This is a pilot, and the README says what it leaves out and why. Raise anything beyond that scope with a person before building it.

## Product rules

These protect people, so a change to one needs a person's agreement.

- **The check only offers help.** Every answer leaves the traveller's place on the trip safe, and the page says so.
- **Must-haves and advice are safety content.** The host approves the wording in `src/content/`. Mark new wording as a draft.
- **Collect fixed answers only.** A free-text box would attract medical details, which we have no basis to hold.
- **Show doubt as doubt.** A traveller with any must-have unanswered counts as "not answered", even when the rest are "ready".
- **Tell travellers who sees their answers.** If that changes, the page changes in the same commit.

## Code rules

- **Answers are append-only.** The pilot measures how many gaps close, which needs the earlier answers. Work out the latest answer when reading.
- **Every page and server action checks the signed link itself.** Server actions can be called directly, so the page having checked is not enough.
- **Rules live in `src/domain/` as pure functions.** They take today's date as an argument, so tests can set it.
- **Outside services sit behind an interface in `src/integrations/`,** next to their mock.
- **Pages work without JavaScript.** Use forms and server actions.

## Finishing a change

1. A new or changed rule has a test that fails without it.
2. `npm run check` passes.
3. If a page or link changed, `npm run test:e2e` passes, and you have looked at the page at phone width.
4. Commit one step at a time, and say why in the message.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
