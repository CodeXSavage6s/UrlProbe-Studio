import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "@/services/api";
import {
  evaluateAddress,
  inspectHostname,
  resolveHostname,
  traceRedirects,
} from "@/services/fetchfence";
import { getInspectTarget } from "@/utils/fetchfence";

const IDLE = { status: "idle", operation: null, url: null, target: null, raw: null, error: null };

// Owns one FetchFence request: it runs the chosen operation and tracks
// loading / success / error. Only ONE backend call is made per run:
//   "inspect"  -> hostname + port
//   "redirect" -> full URL
//   "resolve"  -> hostname + port (Resolve page)
//   "evaluate" -> a single IP address (Evaluate page; the input is the address itself)
export function useFetchFence() {
  const [state, setState] = useState(IDLE);
  const controllerRef = useRef(null);

  // Resolves true (success), false (error) or undefined (cancelled by a newer request).
  const run = useCallback(async (url, { operation }) => {
    controllerRef.current?.abort(); // a newer request replaces any running one
    const controller = new AbortController();
    controllerRef.current = controller;

    const target =
      operation === "redirect"
        ? null
        : operation === "evaluate"
          ? { address: url }
          : getInspectTarget(url);
    setState({ ...IDLE, status: "loading", operation, url, target });

    try {
      if (operation !== "redirect" && !target) {
        throw new ApiError("Couldn't read a hostname from this URL.", { kind: "input" });
      }
      const { signal } = controller;
      const raw =
        operation === "redirect"
          ? await traceRedirects(url, { signal })
          : operation === "resolve"
            ? await resolveHostname(target, { signal })
            : operation === "evaluate"
              ? await evaluateAddress(target.address, { signal })
              : await inspectHostname(target, { signal });
      setState({ status: "success", operation, url, target, raw, error: null });
      return true;
    } catch (error) {
      if (error.name === "AbortError") return undefined;
      setState({
        ...IDLE,
        status: "error",
        operation,
        url,
        target,
        error: {
          message: error.message || "Something went wrong.",
          kind: error.kind ?? "unknown",
          status: error.status,
        },
      });
      return false;
    }
  }, []);

  const reset = useCallback(() => {
    controllerRef.current?.abort();
    setState(IDLE);
  }, []);

  useEffect(() => () => controllerRef.current?.abort(), []);

  return { ...state, run, reset };
}
