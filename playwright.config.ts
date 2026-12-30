import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { defineConfig, devices } from "@playwright/test";
import { LINK_SECRET, PORT } from "./e2e/settings";

export default defineConfig({
  testDir: "e2e",
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: `http://localhost:${PORT}`, trace: "retain-on-failure" },
  // Most people will open the link on a phone.
  projects: [{ name: "phone", use: devices["Pixel 7"] }],
  webServer: {
    command: `npm run build && npm run start -- --port ${PORT}`,
    // There is no home page to wait for, so wait for the port.
    port: PORT,
    env: {
      LINK_SECRET,
      // A new database each time, so tests never see old answers.
      DATABASE_PATH: path.join(mkdtempSync(path.join(tmpdir(), "trip-ready-")), "answers.db"),
    },
  },
});
