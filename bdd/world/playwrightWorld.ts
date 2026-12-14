import { expect, type APIResponse, type APIRequestContext, type Page } from "@playwright/test";
import type { BddWorld, ResponseLike } from "./BddWorld";

const log = (message: string, details?: Record<string, unknown>) => {
  const suffix = details === undefined ? "" : ` ${JSON.stringify(details)}`;
  console.log(`[BDD] ${message}${suffix}`);
};

const maskValue = (selector: string, value: string) =>
  /pass(word)?/i.test(selector) ? "***" : value;

const parseBody = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

export const createWorld = (
  baseURL: string,
  echoBaseURL: string,
  page: Page,
  request: APIRequestContext,
): BddWorld => ({
  baseURL,
  echoBaseURL,

  log(message, details) {
    log(message, details);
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
    const url = `${echoBaseURL}${path}`;
    log("api:request", { method: "GET", url, params: params ?? {} });

    const response = await request.get(url, { params });
    const body = parseBody(await response.text());

    log("api:response", { status: response.status(), body });
    return response as unknown as ResponseLike;
  },

  expectStatus(response, statusCode) {
    const actual = (response as APIResponse).status();
    expect(actual, "response status").toBe(statusCode);
    log("api:assert:status", { expected: statusCode, actual });
  },

  async expectArgsContains(response, expected) {
    const body = (await (response as APIResponse).json()) as {
      args?: Record<string, string>;
    };
    log("api:assert:args", { expected, actual: body.args });
    expect(body.args, "response args").toMatchObject(expected);
  },
});
