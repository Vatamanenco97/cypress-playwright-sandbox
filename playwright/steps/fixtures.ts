import { test as base, createBdd } from "playwright-bdd";
import { createWorld } from "../../bdd/world/playwrightWorld";
import { uiBaseUrl } from "../../bdd/config";

export const test = base.extend<{ world: ReturnType<typeof createWorld> }>({
  world: async ({ baseURL, page, request }, use) => {
    await use(createWorld(baseURL ?? uiBaseUrl, page, request));
  },
});

export const { Given, When, Then } = createBdd(test, { worldFixture: "world" });
