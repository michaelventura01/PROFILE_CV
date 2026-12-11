import type { ContextData } from '../types';

let cached: ContextData | null = null;

const CONTEXT_FILE = 'data/data_context.json';

export async function loadContext(): Promise<ContextData> {
  if (cached) return cached;

  // BASE_URL supports local development and GitHub Pages project paths.
  // The data file is loaded independently of any data-version identifier.
  const contextUrl = `${import.meta.env.BASE_URL}${CONTEXT_FILE}`;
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

  let parsed: unknown;
  try {
    parsed = JSON.parse(body);
  } catch {
    throw new Error(`The professional data file is not valid JSON: ${contextUrl}.`);
  }

  // Validate the structure required by the application, not a data-version string.
  if (
    !parsed ||
    typeof parsed !== 'object' ||
    !('schema_version' in parsed) ||
    !('settings' in parsed) ||
    !('person' in parsed) ||
    !Array.isArray((parsed as { profiles?: unknown }).profiles) ||
    !Array.isArray((parsed as { experiences?: unknown }).experiences) ||
    !Array.isArray((parsed as { projects?: unknown }).projects)
  ) {
    throw new Error(
      `The professional data file has an invalid structure: ${contextUrl}. ` +
      'Required profile data is missing.',
    );
  }

  cached = parsed as ContextData;
  return cached;
}
