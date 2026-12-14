import { Given, Then, When } from "./fixtures";
import { echoSteps, loginSteps } from "../../bdd/steps/StepDefinitions";
import type { StepOperation } from "../../bdd/world/BddWorld";

const run = async <T>(operations: StepOperation<T>[]): Promise<T | undefined> => {
  let result: T | undefined;
  for (const operation of operations) {
    result = await operation();
  }
  return result;
};

Given("I am on the login page", async function () {
  await run(loginSteps.givenOnLoginPage(this));
});

When(
  "I log in with username {string} and password {string}",
  async function (username: string, password: string) {
    await run(loginSteps.whenLoginWith(this, username, password));
  },
);

Then(
  "I should see a success message containing {string}",
  async function (message: string) {
    await run(loginSteps.thenSuccessMessage(this, message));
  },
);

Then("I should be on the secure area page", async function () {
  await run(loginSteps.thenSecureArea(this));
});

When(
  "I send a GET request to {string} with query parameter {string} set to {string}",
  async function (path: string, key: string, value: string) {
    await run(echoSteps.whenSendGet(this, path, key, value));
  },
);

Then("the response status should be {int}", async function (statusCode: number) {
  await run(echoSteps.thenStatus(this, statusCode));
});

Then(
  "the response should echo query parameter {string} with value {string}",
  async function (key: string, value: string) {
    await run(echoSteps.thenEchoParam(this, key, value));
  },
);
