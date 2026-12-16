import { Network } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import PageHeader from "@/components/common/PageHeader";
import StatusBadge from "@/components/common/StatusBadge";
import UrlForm from "@/components/common/UrlForm";
import EmptyState from "@/components/common/EmptyState";
import ErrorPanel from "@/components/common/ErrorPanel";
import FetchFenceResults from "@/components/tools/FetchFenceResults";
import ResultsSkeleton from "@/components/tools/ResultsSkeleton";
import { useFetchFence } from "@/hooks/useFetchFence";
import { describeFetchFenceError } from "@/utils/fetchfence";
import { API_BASE_URL } from "@/services/api";
import { LIBRARIES } from "@/config/ecosystem";

// Plain hostname resolution: same hook, results view and error handling as the
// Inspect page, but it always runs the "resolve" operation.
export default function FetchFenceResolver() {
  const library = LIBRARIES.find((l) => l.id === "fetchfence");
  const { status, operation, url, target, raw, error, run } = useFetchFence();

  const errorInfo = error
    ? describeFetchFenceError(error, operation, {
        apiBaseUrl: API_BASE_URL,
        origin: window.location.origin,
      })
    : null;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Resolve"
        description="Resolve a hostname to the IP addresses it points to. Enter a URL and its host is looked up on the backend."
      >
        <StatusBadge status={library.status} />
      </PageHeader>

      <Card>
        <CardContent className="p-4 sm:p-6">
          <UrlForm
            onSubmit={(target) => run(target, { operation: "resolve" })}
            loading={status === "loading"}
            buttonLabel="Resolve"
            loadingLabel="Resolving…"
          />
        </CardContent>
      </Card>

      <div aria-live="polite">
        {status === "idle" && (
          <EmptyState
            icon={Network}
            title="Nothing resolved yet"
            description="Enter a URL above to see the addresses its host resolves to."
          />
        )}
        {status === "loading" && <ResultsSkeleton label="Resolving hostname" />}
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
