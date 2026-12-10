import type { ContextData } from '../types';

let cached: ContextData | null = null;

const CONTEXT_FILE = 'data/data_context.json';
const EXPECTED_DATA_VERSION = '1.1.13';

export async function loadContext(): Promise<ContextData> {
  if (cached) return cached;

  // BASE_URL supports local development and GitHub Pages project paths.
  // A unique query prevents a previously deployed JSON response from being reused by a CDN/browser cache.
  const contextUrl = `${import.meta.env.BASE_URL}${CONTEXT_FILE}?v=${EXPECTED_DATA_VERSION}&t=${Date.now()}`;
  const response = await fetch(contextUrl, {
    cache: 'no-store',
    headers: { Accept: 'application/json', 'Cache-Control': 'no-cache' },
  });

  if (!response.ok) {
    throw new Error(
      `Could not load professional data (${response.status}). ` +
      `Verify that public/${CONTEXT_FILE} exists.`,
    );
  }

  const contentType = response.headers.get('content-type') ?? '';
  const body = await response.text();

  if (contentType.includes('text/html') || /^\s*<!doctype\s+html|^\s*<html/i.test(body)) {
    throw new Error(
      `The context URL returned HTML instead of JSON: ${contextUrl}. ` +
      `Make sure data_context.json is located in public/data/.`,
    );
  }

  let parsed: ContextData;
  try {
    parsed = JSON.parse(body) as ContextData;
  } catch {
    throw new Error(`The professional data file is not valid JSON: ${contextUrl}.`);
  }

  if (parsed.data_version !== EXPECTED_DATA_VERSION) {
    throw new Error(
      `Stale professional data loaded (expected ${EXPECTED_DATA_VERSION}, received ${parsed.data_version || 'unknown'}). ` +
      `Redeploy the complete application including public/${CONTEXT_FILE}.`,
    );
  }
  cached = parsed;

  return cached;
}
