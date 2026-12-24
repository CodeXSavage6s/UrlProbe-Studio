import { useMemo, useState } from "react";
import { FileJson } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import CopyButton from "@/components/common/CopyButton";
import DataRows from "@/components/tools/DataRows";
import VerdictBanner from "@/components/tools/VerdictBanner";
import { summarizeResult } from "@/utils/fetchfence";

function Section({ title, subtitle, children }) {
  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="text-base">{title}</CardTitle>
        {subtitle && <p className="font-mono text-xs text-muted-foreground">{subtitle}</p>}
      </CardHeader>
      <div className="border-t border-border">{children}</div>
    </Card>
  );
}

// Presents one FetchFence response: verdict first, then headline values, then
// every list and remaining field, with the raw JSON one click away.
export default function FetchFenceResults({ operation, url, target, raw }) {
  const [showRaw, setShowRaw] = useState(false);
  const view = useMemo(() => summarizeResult(raw, operation), [raw, operation]);
  const json = JSON.stringify(raw, null, 2);

  const heading = {
    inspect: "Inspection",
    redirect: "Redirect trace",
    resolve: "Resolution",
    evaluate: "Evaluation",
  }[operation];
  const subject =
    operation === "evaluate" && target
      ? target.address
      : operation !== "redirect" && target
        ? `${target.hostname}:${target.port}`
        : url;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold tracking-tight">{heading}</h2>
          <p className="truncate font-mono text-sm text-muted-foreground">{subject}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowRaw((v) => !v)} aria-pressed={showRaw}>
            <FileJson className="size-4" />
            {showRaw ? "Hide raw response" : "Raw response"}
          </Button>
          <CopyButton value={json} variant="outline" size="sm" ariaLabel="Copy all as JSON">
            Copy JSON
          </CopyButton>
        </div>
      </div>

      {showRaw && (
        <pre className="max-h-96 overflow-auto rounded-lg border border-border bg-card p-4 font-mono text-xs">
          {json}
        </pre>
      )}

      {/* A plain resolution has no allow/deny decision, so show a banner only if one exists. */}
      {(operation !== "resolve" || view.verdict || view.reasons.length > 0) && (
        <VerdictBanner verdict={view.verdict} reasons={view.reasons} />
      )}

      {view.facts.length > 0 && (
        <Section title="Summary">
          <DataRows value={Object.fromEntries(view.facts)} />
        </Section>
      )}

      {view.sections.map((section) => (
        <Section
          key={section.key}
          title={section.title}
          subtitle={section.title !== section.key ? section.key : undefined}
        >
          <DataRows value={section.value} />
        </Section>
      ))}

      {view.rest.length > 0 && (
        <Section title="Other fields">
          <DataRows value={Object.fromEntries(view.rest)} />
        </Section>
      )}
    </div>
  );
}
