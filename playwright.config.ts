import "./src/install";
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false, // Tests share state via module-level arrays
  workers: 1,
  reporter: "list",
  use: {
    trace: "off",
  },
});
