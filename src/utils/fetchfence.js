// Helpers for FetchFence: building the request input and reading the response.
//
// The response is NOT forced into a fixed schema. summarizeResult() looks for a
// few well-known fields by name (an allow/deny flag, reasons, headline values,
// lists) to present them nicely, and then shows EVERY other field generically,
// so nothing the API returns is dropped. If a field is promoted wrongly or not
// at all, adjust the alias sets below; the raw response is always available in
// the UI.

const isPlainObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const normKey = (key) => String(key).toLowerCase().replace(/[^a-z0-9]/g, "");

// ---------- Input ----------

// Operation A needs a hostname and a port, not a URL.
// "https://example.com/a?b=1" -> { hostname: "example.com", port: 443 }
// "http://example.com"        -> { hostname: "example.com", port: 80 }
export function getInspectTarget(url) {
  try {
    const parsed = new URL(url);
    const hostname = parsed.hostname.replace(/^\[|\]$/g, ""); // strip IPv6 brackets
    if (!hostname) return null;
    const port = parsed.port || (parsed.protocol === "http:" ? "80" : "443");
    return { hostname, port: Number(port) };
  } catch {
    return null;
  }
}

// Validates what the user typed on the Evaluate page: one IPv4 or IPv6 address.
// Returns { ok: true, address } or { ok: false, error }.
export function parseIpAddress(input) {
  const value = (input ?? "").trim().replace(/^\[|\]$/g, ""); // allow [::1]
  if (!value) return { ok: false, error: "Enter an IP address to continue." };

  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(value)) {
    const valid = value.split(".").every((part) => String(Number(part)) === part && Number(part) <= 255);
    return valid
      ? { ok: true, address: value }
      : { ok: false, error: "Each part of an IPv4 address must be 0-255, without leading zeros." };
  }

  if (value.includes(":")) {
    try {
      new URL(`http://[${value}]`); // the URL parser validates IPv6 literals
      return { ok: true, address: value };
    } catch {
      return { ok: false, error: "That isn't a valid IPv6 address." };
    }
  }

  return {
    ok: false,
    error: "This page evaluates IP addresses, such as 8.8.8.8 or 2001:4860:4860::8888. To look up a hostname, use Resolve.",
  };
}

// ---------- Reading the response ----------

const VERDICT_KEYS = new Set(["allowed", "isallowed", "permitted", "ispermitted", "ok", "safe", "issafe"]);
const REASON_KEYS = new Set([
  "reasons", "reason", "blockreason", "blockreasons", "blockedreason", "blockedreasons",
  "error", "errors", "message", "detail", "details",
]);
const FACT_KEYS = new Set([
  "hostname", "host", "port", "scheme", "url", "requesturl", "finalurl", "finallocation",
  "statuscode", "status", "httpstatus",
]);
const SECTION_TITLES = {
  inspect: [
    ["Resolved addresses", ["addresses", "resolvedaddresses", "ipaddresses", "ips", "resolved", "results"]],
  ],
  resolve: [
    ["Resolved addresses", ["addresses", "resolvedaddresses", "ipaddresses", "ips", "resolved", "results"]],
  ],
  redirect: [
    ["Redirect history", ["history", "redirects", "redirectchain", "chain", "hops", "trace"]],
  ],
};

export function isVerdictKey(key) {
  return VERDICT_KEYS.has(normKey(key));
}

function sectionTitle(key, operation) {
  const k = normKey(key);
  const match = (SECTION_TITLES[operation] ?? []).find(([, aliases]) => aliases.includes(k));
  return match ? match[0] : key;
}

const isScalar = (v) => v === null || ["string", "number", "boolean"].includes(typeof v);

// Splits a response into the parts the results view presents:
//   verdict  { key, value } for a boolean allow/deny field, or null
//   reasons  strings explaining the verdict (or an error message)
//   facts    scalar headline fields (hostname, port, final URL, status code...)
//   sections lists and nested objects, each shown in its own card
//   rest     any remaining scalar fields
// Every top-level key lands in exactly one of these.
export function summarizeResult(raw, operation) {
  if (Array.isArray(raw)) {
    return {
      verdict: null,
      reasons: [],
      facts: [],
      sections: [
        { key: "results", title: operation === "resolve" ? "Resolved addresses" : "Results", value: raw },
      ],
      rest: [],
    };
  }

  const entries = Object.entries(isPlainObject(raw) ? raw : {});
  const used = new Set();

  let verdict = null;
  entries.forEach(([key, value], i) => {
    if (!verdict && typeof value === "boolean" && VERDICT_KEYS.has(normKey(key))) {
      verdict = { key, value };
      used.add(i);
    }
  });

  const reasons = [];
  entries.forEach(([key, value], i) => {
    if (used.has(i) || !REASON_KEYS.has(normKey(key))) return;
    if (value === null || value === "" || (Array.isArray(value) && value.length === 0)) {
      used.add(i); // nothing to show
    } else if (typeof value === "string") {
      reasons.push(value);
      used.add(i);
    } else if (Array.isArray(value) && value.every((v) => typeof v === "string")) {
      reasons.push(...value);
      used.add(i);
    }
    // anything else (objects, mixed lists) stays visible in the sections below
  });

  const facts = [];
  entries.forEach(([key, value], i) => {
    if (!used.has(i) && FACT_KEYS.has(normKey(key)) && isScalar(value) && value !== null) {
      facts.push([key, value]);
      used.add(i);
    }
  });

  const sections = [];
  const rest = [];
  entries.forEach(([key, value], i) => {
    if (used.has(i)) return;
    if (value !== null && typeof value === "object") {
      sections.push({ key, title: sectionTitle(key, operation), value });
    } else {
      rest.push([key, value]);
    }
  });

  return { verdict, reasons, facts, sections, rest };
}

// ---------- Errors ----------

// Turns an ApiError into a title plus a hint that says what to check.
export function describeFetchFenceError(error, operation, { apiBaseUrl, origin }) {
  const route = {
    redirect: "GET /fetchfence/redirect",
    resolve: "GET /fetchfence/resolver/{hostname}",
    evaluate: "GET /fetchfence/evaluate/{address}",
  }[operation] ?? "GET /fetchfence/inspect";
  switch (error.kind) {
    case "input":
      return { title: "Can't use this URL", hint: "Enter a URL with a valid host, like example.com." };
    case "network":
      return {
        title: "Can't reach the API",
        hint: `Check that the backend is running at ${apiBaseUrl} and that its CORS settings allow ${origin}.`,
      };
    case "http":
      if (error.status === 404 || error.status === 405) {
        return {
          title: "The API doesn't recognise this request",
          hint: `${route} was not found. If the backend path changed, update src/config/endpoints.js.`,
        };
      }
      if (error.status === 400) {
        return { title: "The API couldn't use this input", hint: null };
      }
      if (error.status === 422) {
        return {
          title: "The API rejected the request",
          hint: "A parameter was missing or out of range. Check src/config/endpoints.js and the route in the backend.",
        };
      }
      if (error.status === 502) {
        return {
          title: "The check couldn't be completed",
          hint: "The backend could not resolve or reach the destination. That is not the same as the destination being blocked.",
        };
      }
      if (error.status >= 500) {
        return {
          title: "The API hit an error",
          hint: "The backend failed while running FetchFence. Its logs will show why.",
        };
      }
      return { title: "The API returned an error", hint: null };
    case "invalid":
      return {
        title: "Unexpected response",
        hint: "The response wasn't JSON this page can display. The raw API output is in the backend logs.",
      };
    default:
      return { title: "Something went wrong", hint: null };
  }
}
