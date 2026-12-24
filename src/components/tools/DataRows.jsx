import { Badge } from "@/components/ui/badge";
import CopyButton from "@/components/common/CopyButton";
import { isVerdictKey } from "@/utils/fetchfence";
import { cn } from "@/lib/utils";

const isPlainObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

// One value: text, number, boolean or null. Keys are shown exactly as the API
// names them, so what you see is what the backend sent.
function Scalar({ fieldKey, value }) {
  if (value === null || value === undefined) {
    return <span className="text-sm italic text-muted-foreground">null</span>;
  }
  if (value === "") {
    return <span className="text-sm italic text-muted-foreground">(empty)</span>;
  }
  if (typeof value === "boolean") {
    // An allow/deny flag gets a colour; any other boolean stays neutral.
    const tone = isVerdictKey(fieldKey)
      ? value
        ? "border-success/30 bg-success/10 text-success"
        : "border-destructive/40 bg-destructive/10 text-destructive"
      : "border-border bg-muted text-muted-foreground";
    return (
      <Badge variant="outline" className={cn("font-mono", tone)}>
        {String(value)}
      </Badge>
    );
  }
  const text = String(value);
  if (typeof value === "string" && /^https?:\/\/\S+$/i.test(text)) {
    return (
      <a
        href={text}
        target="_blank"
        rel="noopener noreferrer"
        className="break-all font-mono text-sm text-primary hover:underline"
      >
        {text}
      </a>
    );
  }
  return <span className="break-all font-mono text-sm">{text}</span>;
}

function List({ items, nested }) {
  if (items.length === 0) {
    return (
      <p className={cn("text-sm italic text-muted-foreground", !nested && "p-4")}>None</p>
    );
  }
  if (items.every((item) => item === null || typeof item !== "object")) {
    return (
      <div className={cn("flex flex-wrap gap-1.5", !nested && "p-4")}>
        {items.map((item, index) => (
          <span
            key={index}
            className="break-all rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-xs"
          >
            {String(item)}
          </span>
        ))}
      </div>
    );
  }
  return (
    <ol className={cn("space-y-2", !nested && "p-4")}>
      {items.map((item, index) => (
        <li key={index} className="overflow-hidden rounded-md border border-border bg-background/40">
          <div className="border-b border-border px-3 py-1.5 font-mono text-xs text-muted-foreground">
            #{index + 1}
          </div>
          <DataRows value={item} nested />
        </li>
      ))}
    </ol>
  );
}

function Fields({ value, nested }) {
  const entries = Object.entries(value);
  if (entries.length === 0) {
    return (
      <p className={cn("text-sm italic text-muted-foreground", !nested && "p-4")}>No fields</p>
    );
  }
  return (
    <dl className="divide-y divide-border">
      {entries.map(([key, item]) => {
        const complex = item !== null && typeof item === "object";
        const copyable = !complex && item !== null && item !== "";
        return (
          <div
            key={key}
            className={cn(
              "grid gap-1 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-4",
              nested ? "px-3 py-2" : "px-4 py-3"
            )}
          >
            <dt className="break-all font-mono text-xs text-muted-foreground sm:pt-1">{key}</dt>
            <dd className="flex min-w-0 items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                {complex ? (
                  <div className="overflow-hidden rounded-md border border-border bg-background/40">
                    <DataRows value={item} nested />
                  </div>
                ) : (
                  <Scalar fieldKey={key} value={item} />
                )}
              </div>
              {copyable && <CopyButton value={String(item)} ariaLabel={`Copy ${key}`} />}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

// Renders any JSON value: objects as key/value rows, lists as chips or numbered
// blocks, everything nested to any depth. It knows nothing about FetchFence's
// field names, which is why it can show whatever the API returns.
export default function DataRows({ value, nested = false }) {
  if (Array.isArray(value)) return <List items={value} nested={nested} />;
  if (isPlainObject(value)) return <Fields value={value} nested={nested} />;
  return (
    <div className={cn(!nested && "p-4")}>
      <Scalar fieldKey="" value={value} />
    </div>
  );
}
