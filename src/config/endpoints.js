// Where each tool lives on the FastAPI backend. This is the ONLY place that
// knows backend route details; the rest of the app calls services/*.js.
//
// VERIFY against your backend: "/metaprobe" is the namespace from the project
// brief. The HTTP method and the parameter name are assumptions until they are
// checked against the real route.
export const METAPROBE_ENDPOINT = {
  path: "/metaprobe/extract",
  method: "GET", // "GET" sends ?url=..., anything else sends a JSON body
  urlParam: "url",
};

// FetchFence: two operations, both exposed by the backend as GET routes.
//   inspect  -> GET /fetchfence/inspect?hostname=...&port=...
//   redirect -> GET /fetchfence/redirect?url=...         (max_hop and timeout are
//               optional; the backend defaults them to 5 and 5)
export const FETCHFENCE_ENDPOINTS = {
  inspect: { path: "/fetchfence/inspect", method: "GET" },
  redirect: { path: "/fetchfence/redirect", method: "GET" },
  // resolver -> GET /fetchfence/resolver/<hostname>?port=...
  resolver: { path: "/fetchfence/resolver", method: "GET" },
  // evaluate -> GET /fetchfence/evaluate/<ip-address>
  evaluate: { path: "/fetchfence/evaluate", method: "GET" },
};
