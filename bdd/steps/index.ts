import type { BddWorld, ResponseLike, StepOperation } from "../world/BddWorld";

export const loginSteps = {
  givenOnLoginPage: (world: BddWorld): StepOperation[] => [() => world.visit("/login")],

  whenLoginWith: (
    world: BddWorld,
    username: string,
    password: string,
  ): StepOperation[] => [
    () => world.fill("#username", username),
    () => world.fill("#password", password),
    () => world.click('button[type="submit"]'),
  ],

  thenSuccessMessage: (world: BddWorld, message: string): StepOperation[] => [
    () => world.textContains("#flash", message),
  ],

  thenSecureArea: (world: BddWorld): StepOperation[] => [
    () => world.urlMatches(/\/secure$/),
    () => world.headingVisible("Secure Area"),
  ],
};

export const echoSteps = {
  givenApiAvailable: (): StepOperation[] => [],

  whenSendGet: (
    world: BddWorld,
    path: string,
    key: string,
    value: string,
  ): StepOperation<ResponseLike>[] => [() => world.sendGet(path, { [key]: value })],

  thenStatus: (
    world: BddWorld,
    response: ResponseLike,
    statusCode: number,
  ): StepOperation[] => [() => world.expectStatus(response, statusCode)],

  thenEchoParam: (
    world: BddWorld,
    response: ResponseLike,
    key: string,
    value: string,
  ): StepOperation[] => [() => world.expectArgsContains(response, { [key]: value })],
};
