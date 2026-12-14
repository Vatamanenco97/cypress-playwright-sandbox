import { Before, Given, Then, When } from "@badeball/cypress-cucumber-preprocessor";
import { echoSteps, loginSteps } from "../../bdd/steps/stepDefinitions";
import type { BddWorld, StepOperation } from "../../bdd/world/BddWorld";
import { createWorld } from "../../bdd/world/cypressWorld";
import { uiBaseUrl } from "../../bdd/config";

let world: BddWorld;

const run = <T>(operations: StepOperation<T>[]): Cypress.Chainable<T | undefined> => {
  const chain = operations.reduce<Cypress.Chainable<unknown>>(
    (current, operation) => current.then(() => operation() as unknown as T),
    cy.wrap(null as unknown),
  );
  return chain as Cypress.Chainable<T | undefined>;
};

Before(() => {
  // The world is recreated per scenario, so no state can leak between them.
  world = createWorld(Cypress.config("baseUrl") ?? uiBaseUrl);
});

Given("I am on the login page", () => run(loginSteps.givenOnLoginPage(world)));

When(
  "I log in with username {string} and password {string}",
  (username: string, password: string) =>
    run(loginSteps.whenLoginWith(world, username, password)),
);

Then("I should see a success message containing {string}", (message: string) =>
  run(loginSteps.thenSuccessMessage(world, message)),
);

Then("I should be on the secure area page", () =>
  run(loginSteps.thenSecureArea(world)),
);

When(
  "I send a GET request to {string} with query parameter {string} set to {string}",
  (path: string, key: string, value: string) =>
    run(echoSteps.whenSendGet(world, path, key, value)),
);

Then("the response status should be {int}", (statusCode: number) =>
  run(echoSteps.thenStatus(world, statusCode)),
);

Then(
  "the response should echo query parameter {string} with value {string}",
  (key: string, value: string) =>
    run(echoSteps.thenEchoParam(world, key, value)),
);
