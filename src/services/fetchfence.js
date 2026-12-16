import { ApiError, request } from "@/services/api";
import { FETCHFENCE_ENDPOINTS } from "@/config/endpoints";

// FetchFence's two backend operations. The browser never contacts the submitted
// destination itself: the API does the inspection and the redirect handling.
// Both functions return the JSON exactly as the API sent it; utils/fetchfence.js
// turns it into something readable.

function expectJson(raw) {
  if (raw === null || typeof raw !== "object") {
    throw new ApiError("The API returned an unexpected response (expected a JSON object).", {
      kind: "invalid",
    });
  }
  return raw;
}

// Operation A: resolve a hostname and inspect the addresses it resolves to.
export async function inspectHostname({ hostname, port }, { signal } = {}) {
  const { path, method } = FETCHFENCE_ENDPOINTS.inspect;
  const raw = await request(path, { method, query: { hostname, port }, signal });
  return expectJson(raw);
}

// Operation B: the backend follows the URL's redirects and inspects each hop.
export async function traceRedirects(url, { signal } = {}) {
  const { path, method } = FETCHFENCE_ENDPOINTS.redirect;
  const raw = await request(path, { method, query: { url }, signal });
  return expectJson(raw);
}

// Resolver page: just resolve a hostname to its addresses. The hostname is part
// of the route path, so it is URL-encoded.
export async function resolveHostname({ hostname, port }, { signal } = {}) {
  const { path, method } = FETCHFENCE_ENDPOINTS.resolver;
  const raw = await request(`${path}/${encodeURIComponent(hostname)}`, {
    method,
    query: { port },
    signal,
  });
  return expectJson(raw);
}

// Evaluate page: check one IP address against FetchFence's policy. The address
// is part of the route path (IPv6 colons are URL-encoded).
export async function evaluateAddress(address, { signal } = {}) {
  const { path, method } = FETCHFENCE_ENDPOINTS.evaluate;
  const raw = await request(`${path}/${encodeURIComponent(address)}`, { method, signal });
  return expectJson(raw);
}
