import { expect, test, type Page } from "@playwright/test";
import { DEMO_DEPARTURE_ID } from "../src/integrations/bookings";
import { createLinks } from "../src/links";
import { LINK_SECRET } from "./settings";

const links = createLinks(LINK_SECRET);
const samsCheck = links.travellerPath(DEMO_DEPARTURE_ID, "sam");
const hostPage = links.hostPath(DEMO_DEPARTURE_ID);

async function answer(page: Page, question: string, option: string) {
  await page.getByRole("group", { name: question }).getByLabel(option).check();
}

/** The part of the host's page under one heading, like "Worried". */
function hostGroup(page: Page, heading: string) {
  return page.getByRole("region", { name: heading });
}

test("a traveller goes from worried to ready, and the host sees both", async ({ page }) => {
  await page.goto(samsCheck);
  await expect(page.getByText("No answer can cost you your place.")).toBeVisible();

  await test.step("Sam is worried about boots", async () => {
    await answer(page, "Walking for up to 10 hours in a day", "Ready");
    await answer(page, "Walking on steep, loose ground", "Ready");
    await answer(page, "Broken-in hiking boots", "Worried about this");
    await page.getByRole("button", { name: "Save my answers" }).click();

    await expect(page.getByText("Your answers are saved.")).toBeInViewport();
    await expect(page.getByText("wear them on every walk until you leave")).toBeVisible();
  });

  await test.step("the host sees what Sam needs help with", async () => {
    await page.goto(hostPage);
    await expect(page.getByText("1 of 8 people have answered.")).toBeVisible();
    await expect(hostGroup(page, "Worried")).toContainText("Sam");
    await expect(hostGroup(page, "Worried")).toContainText("Broken-in hiking boots");
  });

  await test.step("Sam comes back with broken-in boots", async () => {
    await page.goto(samsCheck);
    await answer(page, "Broken-in hiking boots", "Ready");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByRole("heading", { name: "You're ready" })).toBeInViewport();
  });

  await test.step("the host sees that Sam is ready", async () => {
    await page.goto(hostPage);
    await expect(hostGroup(page, "Ready")).toContainText("Sam");
    await expect(hostGroup(page, "Worried")).toBeHidden();
  });
});

test("saving twice in a row takes people back to their next steps", async ({ page }) => {
  await page.goto(links.travellerPath(DEMO_DEPARTURE_ID, "leo"));
  await answer(page, "Walking for up to 10 hours in a day", "Worried about this");
  await answer(page, "Walking on steep, loose ground", "Worried about this");
  await answer(page, "Broken-in hiking boots", "Worried about this");
  await page.getByRole("button", { name: "Save my answers" }).click();
  await expect(page.getByRole("heading", { name: "What to do next" })).toBeInViewport();

  await answer(page, "Broken-in hiking boots", "Working on it");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("heading", { name: "What to do next" })).toBeInViewport();
});

test("a traveller's link can't open the host's page", async ({ page }) => {
  const signature = samsCheck.split("/").at(-1);
  const response = await page.goto(`/host/${DEMO_DEPARTURE_ID}/${signature}`);

  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "This link doesn't work" })).toBeVisible();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("a traveller can still answer", async ({ page }) => {
    await page.goto(links.travellerPath(DEMO_DEPARTURE_ID, "priya"));
    await answer(page, "Walking for up to 10 hours in a day", "Ready");
    await answer(page, "Walking on steep, loose ground", "Working on it");
    await answer(page, "Broken-in hiking boots", "Ready");
    await page.getByRole("button", { name: "Save my answers" }).click();

    await expect(page.getByText("Your answers are saved.")).toBeVisible();
  });
});
