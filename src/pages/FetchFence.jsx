import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import PageHeader from "@/components/common/PageHeader";
import StatusBadge from "@/components/common/StatusBadge";
import UrlForm from "@/components/common/UrlForm";
import EmptyState from "@/components/common/EmptyState";
import ErrorPanel from "@/components/common/ErrorPanel";
import FetchFenceNotice from "@/components/tools/FetchFenceNotice";
import FetchFenceResults from "@/components/tools/FetchFenceResults";
import ResultsSkeleton from "@/components/tools/ResultsSkeleton";
import { useFetchFence } from "@/hooks/useFetchFence";
import { describeFetchFenceError } from "@/utils/fetchfence";
import { API_BASE_URL } from "@/services/api";
import { LIBRARIES } from "@/config/ecosystem";

const MODES = {
  inspect: {
    explain: "Checks the host only: it is resolved and each address is inspected. The site itself is not requested.",
    button: "Inspect",
    loading: "Inspecting…",
  },
  redirect: {
    explain: "The API requests the URL and inspects every redirect it returns, up to the backend's hop limit.",
    button: "Trace redirects",
    loading: "Tracing…",
  },
};

// The switch decides which backend operation runs. The page only keeps UI state
// (the switch) and renders; useFetchFence owns the request, services/ owns fetch.
export default function FetchFence() {
  const library = LIBRARIES.find((l) => l.id === "fetchfence");
  const [followRedirects, setFollowRedirects] = useState(false);
  const { status, operation, url, target, raw, error, run } = useFetchFence();

  const mode = MODES[followRedirects ? "redirect" : "inspect"];
  const errorInfo = error
    ? describeFetchFenceError(error, operation, {
        apiBaseUrl: API_BASE_URL,
        origin: window.location.origin,
      })
    : null;

  return (
    <div className="space-y-8">
      <PageHeader
        title="FetchFence"
        description="Inspect where a URL leads before an application connects to it: the addresses it resolves to, whether they are allowed, and where its redirects go."
      >
        <StatusBadge status={library.status} />
      </PageHeader>

      <Card>
        <CardContent className="space-y-5 p-4 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <label htmlFor="follow-redirects" className="text-sm font-medium">
                Follow redirects
              </label>
              <p className="mt-1 text-sm text-muted-foreground">{mode.explain}</p>
            </div>
            <Switch
              id="follow-redirects"
              checked={followRedirects}
              onCheckedChange={setFollowRedirects}
              disabled={status === "loading"}
            />
          </div>

          <UrlForm
            onSubmit={(target) => run(target, { operation: followRedirects ? "redirect" : "inspect" })}
            loading={status === "loading"}
            buttonLabel={mode.button}
            loadingLabel={mode.loading}
          />
        </CardContent>
      </Card>

      <FetchFenceNotice />

      <div aria-live="polite">
        {status === "idle" && (
          <EmptyState
            icon={ShieldCheck}
            title="Nothing inspected yet"
            description="Enter a URL above. With Follow redirects off, FetchFence inspects the host and its addresses. Turn it on to trace the redirect chain."
          />
        )}
        {status === "loading" && <ResultsSkeleton label="Running FetchFence" />}
        {status === "error" && (
          <ErrorPanel
            title={errorInfo.title}
            message={error.message}
            hint={errorInfo.hint}
            onRetry={() => run(url, { operation })}
          />
        )}
        {status === "success" && (
          <FetchFenceResults operation={operation} url={url} target={target} raw={raw} />
        )}
      </div>
    </div>
  );
}
