// Next.js reads .env by itself. Scripts import this so they use the same settings.
import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";

if (existsSync(".env")) loadEnvFile(".env");
