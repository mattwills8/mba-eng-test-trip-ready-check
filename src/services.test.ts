import { beforeEach, expect, it, vi } from "vitest";
import { getServices } from "./services";

beforeEach(() => {
  vi.unstubAllEnvs();
  vi.stubEnv("DATABASE_PATH", ":memory:");
  vi.stubEnv("LINK_SECRET", "");
});

it("won't run in production without a secret for signing links", () => {
  vi.stubEnv("NODE_ENV", "production");
  expect(() => getServices()).toThrow("Set LINK_SECRET");
});

it("won't make links to a real site without that site's secret", () => {
  vi.stubEnv("BASE_URL", "https://example.com");
  expect(() => getServices()).toThrow("Set LINK_SECRET");
});
