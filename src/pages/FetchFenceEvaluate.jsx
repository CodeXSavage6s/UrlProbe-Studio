import { ShieldCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import PageHeader from "@/components/common/PageHeader";
import StatusBadge from "@/components/common/StatusBadge";
import AddressForm from "@/components/common/AddressForm";
import EmptyState from "@/components/common/EmptyState";
import ErrorPanel from "@/components/common/ErrorPanel";
import FetchFenceNotice from "@/components/tools/FetchFenceNotice";
import FetchFenceResults from "@/components/tools/FetchFenceResults";
import ResultsSkeleton from "@/components/tools/ResultsSkeleton";
import { useFetchFence } from "@/hooks/useFetchFence";
import { describeFetchFenceError } from "@/utils/fetchfence";
import { API_BASE_URL } from "@/services/api";
import { LIBRARIES } from "@/config/ecosystem";

// Evaluate one IP address against FetchFence's policy. Same hook, results view
// and error handling as the other FetchFence pages; it always runs "evaluate".
export default function FetchFenceEvaluate() {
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
        title="Evaluate"
        description="Check a single IP address against FetchFence's policy to see whether it is allowed as a destination."
      >
        <StatusBadge status={library.status} />
      </PageHeader>

      <Card>
        <CardContent className="p-4 sm:p-6">
          <AddressForm
            onSubmit={(address) => run(address, { operation: "evaluate" })}
            loading={status === "loading"}
          />
        </CardContent>
      </Card>

      <FetchFenceNotice />

      <div aria-live="polite">
        {status === "idle" && (
          <EmptyState
            icon={ShieldCheck}
            title="No address evaluated yet"
            description="Enter an IPv4 or IPv6 address above. FetchFence reports whether its policy allows it, and why."
          />
        )}
        {status === "loading" && <ResultsSkeleton label="Evaluating address" />}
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
