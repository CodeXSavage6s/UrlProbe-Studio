# URLProbe Studio (frontend)

React + Vite + Tailwind CSS v3 + shadcn/ui. Talks to the separate UrlProbe FastAPI backend.

## Setup

Requires Node 20.19+ (or 22+).

```bash
npm install
npm run ui:install        # downloads the shadcn components into src/components/ui
cp .env.example .env      # set VITE_API_BASE_URL if the backend isn't on :8000
npm run dev
```

## Connecting MetaProbe

All backend route details live in `src/config/endpoints.js`. Verify the path,
HTTP method and parameter name against your FastAPI route. The response is
grouped in `src/utils/metadata.js`.

Your backend must allow this origin with CORS (default dev origin: http://localhost:5173).

## Where things live

- `config/`: navigation tree, library list and links, endpoints
- `services/`: all fetch calls
- `hooks/`: state logic (`useMetaProbe`, `useApiStatus`, `useActivity`)
- `components/ui/`: shadcn components (generated)
- `components/layout|common|tools|ecosystem/`: our own components
- `pages/`: one file per route

## Connecting FetchFence

FetchFence has two backend operations, both on one page (`/fetchfence`). The
"Follow redirects" switch picks which one runs; only one request is made per submit.

| Switch | Backend call |
| --- | --- |
| Off | `GET /fetchfence/inspect?hostname=...&port=...` (hostname and port come from the URL) |
| On  | `GET /fetchfence/redirect?url=...` (`max_hop` and `timeout` use the backend defaults) |

- Routes: `src/config/endpoints.js` (`FETCHFENCE_ENDPOINTS`)
- Requests: `src/services/fetchfence.js`, request lifecycle: `src/hooks/useFetchFence.js`
- Reading the response: `src/utils/fetchfence.js`. It promotes a few well-known fields
  (allow flag, reasons, headline values) and shows every other field as returned, so
  nothing is dropped. The raw JSON is always one click away.

The browser never contacts the submitted URL. The backend does all inspection and
redirect handling.

## Deploying safely

The FetchFence endpoints take user-supplied destinations. FetchFence is experimental
and says so: it does not yet pin connections to the address it inspected, and DNS
rebinding is not fully addressed. Before exposing the API publicly, see the
"Deployment safeguards" section of the backend README.
