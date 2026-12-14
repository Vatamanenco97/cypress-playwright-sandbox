import type { BddState, BddWorld, ResponseLike } from "./BddWorld";

const bddLog = (message: string, details?: Record<string, unknown>) =>
  cy.task("bddLog", { message, details });

const maskValue = (selector: string, value: string) =>
  /pass(word)?/i.test(selector) ? "***" : value;

export const createWorld = (baseURL: string, state: BddState): BddWorld => ({
  baseURL,
  echoBaseURL: "https://postman-echo.com",

  log(message, details) {
    return bddLog(message, details);
  },

  visit(path) {
    return bddLog("visit", { path }).then(() => cy.visit(path));
  },

  fill(selector, value) {
    return bddLog("fill", {
      selector,
      value: maskValue(selector, value),
    }).then(() => cy.get(selector).clear().type(value));
  },

  click(selector) {
    return bddLog("click", { selector }).then(() => cy.get(selector).click());
  },

  textContains(selector, expected) {
    return cy
      .get(selector)
      .should("be.visible")
      .and("contain.text", expected)
      .then(() => bddLog("assert:textContains", { selector, expected }));
  },

  urlMatches(pattern) {
    return cy
      .url()
      .should("match", pattern)
      .then(() => bddLog("assert:url", { pattern: String(pattern) }));
  },

  headingVisible(name) {
    return cy
      .get("h2")
      .should("contain.text", name)
      .then(() => bddLog("assert:heading", { expected: name }));
  },

  sendGet(path, params) {
    const url = `${this.echoBaseURL}${path}`;

    return bddLog("api:request", { method: "GET", url, params: params ?? {} })
      .then(() => cy.request({ method: "GET", url, qs: params ?? {} }))
      .then((cyResponse) => {
        const response: ResponseLike = {
          status: () => cyResponse.status,
          json: async () => cyResponse.body,
        };
        state.response = response;

        return bddLog("api:response", {
          status: cyResponse.status,
          body: cyResponse.body,
        }).then(() => response);
      });
  },

  expectStatus(response, statusCode) {
    return cy
      .wrap(null)
      .then(() => {
        const actual = state.response ?? response;
        const actualStatus = actual.status();
        expect(actualStatus, "response status").to.eq(statusCode);
        return actualStatus;
      })
      .then((actualStatus) =>
        bddLog("api:assert:status", {
          expected: statusCode,
          actual: actualStatus,
        }),
      );
  },

  expectArgsContains(response, expected) {
    const actual = state.response ?? response;

    return cy
      .wrap(actual.json())
      .then((body) => {
        const args = (body as { args?: Record<string, string> }).args;
        expect(args, "response args").to.deep.include(expected);
        return args;
      })
      .then((args) =>
        bddLog("api:assert:args", { expected, actual: args }),
      );
  },
});
