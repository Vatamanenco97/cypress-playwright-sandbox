import { expect, type APIResponse, type APIRequestContext, type Page } from "@playwright/test";
import type { BddWorld, ResponseLike } from "./BddWorld";
import { echoBaseUrl } from "../config";
import { formatLog, maskValue } from "../log";

const log = (message: string, details?: Record<string, unknown>) => {
  console.log(formatLog(message, details));
};

const parseBody = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

export const createWorld = (
  baseURL: string,
  page: Page,
  request: APIRequestContext,
): BddWorld => {
  // Per-test state: the world fixture is recreated for each test, so a
  // stale response can never leak between tests.
  let lastResponse: ResponseLike | undefined;

  return {
    baseURL,
    echoBaseURL: echoBaseUrl,

    log(message, details) {
      log(message, details);
      return Promise.resolve();
    },

    async visit(path) {
      log("visit", { path });
      await page.goto(path);
    },

    async fill(selector, value) {
      log("fill", { selector, value: maskValue(selector, value) });
      await page.locator(selector).fill(value);
    },

    async click(selector) {
      log("click", { selector });
      await page.locator(selector).click();
    },

    async textContains(selector, expected) {
      log("assert:textContains", { selector, expected });
      await expect(page.locator(selector)).toContainText(expected);
    },

    async urlMatches(pattern) {
      log("assert:url", { pattern: String(pattern) });
      await expect(page).toHaveURL(pattern);
    },

    async headingVisible(name) {
      log("assert:heading", { expected: name });
      await expect(page.locator("h2")).toContainText(name);
    },

    async sendGet(path, params) {
      const url = `${this.echoBaseURL}${path}`;
      log("api:request", { method: "GET", url, params: params ?? {} });

      const response = await request.get(url, { params });
      const body = parseBody(await response.text());

      lastResponse = response as unknown as ResponseLike;
      log("api:response", { status: response.status(), body });
      return response as unknown as ResponseLike;
    },

    expectStatus(statusCode) {
      const actual = lastResponse;
      if (!actual) {
        throw new Error("No API response recorded for this scenario");
      }
      const status = (actual as APIResponse).status();
      log("api:assert:status", { expected: statusCode, actual: status });
      expect(status, "response status").toBe(statusCode);
    },

    async expectArgsContains(expected) {
      const actual = lastResponse;
      if (!actual) {
        throw new Error("No API response recorded for this scenario");
      }
      const body = (await actual.json()) as { args?: Record<string, string> };
      log("api:assert:args", { expected, actual: body.args });
      expect(body.args, "response args").toMatchObject(expected);
    },
  };
};
