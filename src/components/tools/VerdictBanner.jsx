import { Info, ShieldAlert, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const TONES = {
  allowed: {
    icon: ShieldCheck,
    box: "border-success/30 bg-success/10",
    iconClass: "text-success",
    title: "Allowed",
    text: "FetchFence reported this destination as allowed.",
    caveat: "Allowed means it passed the inspection policy. It is not a guarantee that fetching it is safe.",
  },
  blocked: {
    icon: ShieldAlert,
    box: "border-destructive/40 bg-destructive/10",
    iconClass: "text-destructive",
    title: "Blocked",
    text: "FetchFence reported this destination as not allowed.",
  },
  unknown: {
    icon: Info,
    box: "border-border bg-muted/40",
    iconClass: "text-muted-foreground",
    title: "No allow/deny verdict in the response",
    text: "The API response has no allowed flag, so the details below are shown exactly as returned.",
  },
};

// The headline of a result: allowed, blocked, or unknown, plus any reasons.
export default function VerdictBanner({ verdict, reasons }) {
  const tone = TONES[verdict ? (verdict.value ? "allowed" : "blocked") : "unknown"];
  const Icon = tone.icon;

  return (
    <div role="status" className={cn("rounded-lg border p-5", tone.box)}>
      <div className="flex gap-3">
        <Icon className={cn("mt-0.5 size-5 shrink-0", tone.iconClass)} />
        <div className="min-w-0">
          <h3 className="font-medium">{tone.title}</h3>
          <p className="mt-1 text-sm text-foreground/90">{tone.text}</p>
          {reasons.length > 0 && (
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
              {reasons.map((reason, index) => (
                <li key={index} className="break-words">{reason}</li>
              ))}
            </ul>
          )}
          {tone.caveat && <p className="mt-3 text-xs text-muted-foreground">{tone.caveat}</p>}
        </div>
      </div>
    </div>
  );
}
