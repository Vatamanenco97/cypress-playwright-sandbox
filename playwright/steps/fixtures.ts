import { test as base, createBdd } from "playwright-bdd";
import { createWorld } from "../../bdd/world/playwrightWorld";

export const test = base.extend<{ world: ReturnType<typeof createWorld> }>({
  world: async ({ baseURL, page, request }, use) => {
    await use(
      createWorld(
        baseURL ?? "https://the-internet.herokuapp.com",
        "https://postman-echo.com",
        page,
        request,
      ),
    );
  },
});

export const { Given, When, Then } = createBdd(test, { worldFixture: "world" });
