/**
 * Attorney Search API Configuration
 *
 * The real endpoint is not built yet. While `USE_MOCK_ATTORNEY_API` is true the
 * search layer resolves against a local mock dataset. When the real service is
 * ready, point `ATTORNEY_SEARCH_URL` at it and flip the flag to false — no
 * component changes required.
 */

// TODO: point at the real attorney search service when available.
export const ATTORNEY_SEARCH_URL =
  'https://noetherip-d-doc-filling.azurewebsites.net/api/DocProcessing/attorneys';

// While true, searchAttorneys() uses the in-file mock instead of the network.
export const USE_MOCK_ATTORNEY_API = true;

// Request timeout for the real endpoint, in milliseconds.
export const ATTORNEY_REQUEST_TIMEOUT = 15000;
