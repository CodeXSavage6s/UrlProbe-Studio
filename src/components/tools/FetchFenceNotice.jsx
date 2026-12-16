import { ShieldAlert } from "lucide-react";

// A standing reminder of what FetchFence does and does not promise. The wording
// follows the library's own "Security limitations" section.
export default function FetchFenceNotice() {
  return (
    <div className="flex gap-3 rounded-lg border border-border bg-muted/30 p-4 text-sm">
      <ShieldAlert className="mt-0.5 size-4 shrink-0 text-warning" />
      <p className="text-muted-foreground">
        <span className="font-medium text-foreground">FetchFence is experimental.</span> A result
        describes the destination at the moment it was checked. Connections are not yet guaranteed
        to use the address that was inspected, and DNS rebinding is not fully addressed, so don't
        treat an "allowed" result as your only protection.
      </p>
    </div>
  );
}
