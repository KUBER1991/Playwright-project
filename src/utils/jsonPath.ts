import get from 'lodash/get';

/**
 * Resolves a dotted/bracket path against a parsed body.
 * Supports: "data.id", "items[0].name", "Envelope.Body.GetFlightResponse.FlightNumber".
 */
export function resolvePath(body: unknown, path: string): unknown {
  if (body === null || body === undefined) {
    throw new Error(`Cannot resolve path "${path}": response body is empty`);
  }
  return get(body, path);
}

/** Coerces an expected string from a Gherkin step into number/boolean/null when it looks like one. */
export function coerce(expected: string): unknown {
  const t = expected.trim();
  if (t === 'null') return null;
  if (t === 'true') return true;
  if (t === 'false') return false;
  if (t !== '' && !isNaN(Number(t))) return Number(t);
  if ((t.startsWith('{') && t.endsWith('}')) || (t.startsWith('[') && t.endsWith(']'))) {
    try { return JSON.parse(t); } catch { /* keep as string */ }
  }
  return expected;
}
