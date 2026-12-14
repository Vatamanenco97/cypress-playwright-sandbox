const MAX_LINE_LENGTH = 1200;

/**
 * Single log format for both runners: ISO timestamp, tag, message, details.
 * Oversized lines (e.g. large API bodies) are truncated.
 */
export const formatLog = (message: string, details?: Record<string, unknown>): string => {
  const suffix = details === undefined ? "" : ` ${JSON.stringify(details)}`;
  const line = `[${new Date().toISOString()}] [BDD] ${message}${suffix}`;
  return line.length > MAX_LINE_LENGTH ? `${line.slice(0, MAX_LINE_LENGTH - 1)}…` : line;
};

/** Masks obviously sensitive values before they reach the log. */
export const maskValue = (selector: string, value: string) =>
  /pass(word)?/i.test(selector) ? "***" : value;
