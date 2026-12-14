export interface ResponseLike {
  status(): number;
  json(): Promise<unknown>;
}

/**
 * Minimal thenable contract shared by native promises and Cypress chains.
 */
export interface ChainLike<T> {
  then<TResult = T>(
    onFulfilled: (value: any) => TResult | ChainLike<TResult>,
  ): ChainLike<TResult>;
}

export type StepResult<T = void> = T | Promise<T> | ChainLike<T>;
export type StepOperation<T = void> = () => StepResult<T>;

/**
 * Runner-agnostic world shared by Cypress and Playwright step definitions.
 * Implementations live per runner; the step logic lives in `bdd/steps`.
 */
export interface BddWorld {
  baseURL: string;
  echoBaseURL: string;

  log(message: string, details?: Record<string, unknown>): StepResult;
  visit(path: string): StepResult;
  fill(selector: string, value: string): StepResult;
  click(selector: string): StepResult;
  textContains(selector: string, expected: string): StepResult;
  urlMatches(pattern: RegExp): StepResult;
  headingVisible(name: string): StepResult;

  sendGet(path: string, params?: Record<string, string>): StepResult<ResponseLike>;

  /**
   * Assertions read the response recorded by `sendGet` within this scenario.
   * They must fail loudly when no request was made, never fall back to a
   * stale response.
   */
  expectStatus(statusCode: number): StepResult;
  expectArgsContains(expected: Record<string, string>): StepResult;
}
