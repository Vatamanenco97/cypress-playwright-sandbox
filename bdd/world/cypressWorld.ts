import type { BddWorld, ResponseLike } from "./BddWorld";
import { echoBaseUrl } from "../config";
import { maskValue } from "../log";

const bddLog = (message: string, details?: Record<string, unknown>) =>
  cy.task("bddLog", { message, details });

export const createWorld = (baseURL: string): BddWorld => {
  // Per-scenario state: the world is recreated in a `Before` hook, so a
  // stale response can never leak between scenarios.
  let lastResponse: ResponseLike | undefined;

  return {
    baseURL,
    echoBaseURL: echoBaseUrl,

    log(message, details) {
      return bddLog(message, details);
    },

    visit(path) {
      return bddLog("visit", { path }).then(() => cy.visit(path));
    },

    fill(selector, value) {
      return bddLog("fill", { selector, value: maskValue(selector, value) }).then(
        () => cy.get(selector).clear().type(value),
      );
    },

    click(selector) {
      return bddLog("click", { selector }).then(() => cy.get(selector).click());
    },

    textContains(selector, expected) {
      return bddLog("assert:textContains", { selector, expected }).then(() =>
        cy.get(selector).should("be.visible").and("contain.text", expected),
      );
    },

    urlMatches(pattern) {
      return bddLog("assert:url", { pattern: String(pattern) }).then(() =>
        cy.url().should("match", pattern),
      );
    },

    headingVisible(name) {
      return bddLog("assert:heading", { expected: name }).then(() =>
        cy.get("h2").should("contain.text", name),
      );
    },

    sendGet(path, params) {
      const url = `${echoBaseUrl}${path}`;

      return bddLog("api:request", { method: "GET", url, params: params ?? {} })
        .then(() => cy.request({ method: "GET", url, qs: params ?? {} }))
        .then((cyResponse) => {
          const response: ResponseLike = {
            status: () => cyResponse.status,
            json: async () => cyResponse.body,
          };
          lastResponse = response;

          return bddLog("api:response", { status: cyResponse.status, body: cyResponse.body }).then(
            () => response,
          );
        });
    },

    expectStatus(statusCode) {
      return cy.wrap(null).then(() => {
        const actual = lastResponse;
        if (!actual) {
          throw new Error("No API response recorded for this scenario");
        }
        const status = actual.status();
        expect(status, "response status").to.eq(statusCode);
        return bddLog("api:assert:status", { expected: statusCode, actual: status });
      });
    },

    expectArgsContains(expected) {
      return cy.wrap(null).then(() => {
        const actual = lastResponse;
        if (!actual) {
          throw new Error("No API response recorded for this scenario");
        }
        return actual
          .json()
          .then((body) => {
            const args = (body as { args?: Record<string, string> }).args;
            expect(args, "response args").to.deep.include(expected);
            return bddLog("api:assert:args", { expected, actual: args });
          });
      });
    },
  };
};
