import { useEffect, useId, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { parseIpAddress } from "@/utils/fetchfence";
import { cn } from "@/lib/utils";

// The IP-address twin of UrlForm: validates, then hands a clean address to
// `onSubmit`. It never talks to the backend.
export default function AddressForm({
  initialValue = "",
  onSubmit,
  loading = false,
  buttonLabel = "Evaluate",
  loadingLabel = "Evaluating…",
}) {
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState(null);
  const inputId = useId();

  useEffect(() => {
    setValue(initialValue);
    setError(null);
  }, [initialValue]);

  function handleSubmit(event) {
    event.preventDefault();
    const result = parseIpAddress(value);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError(null);
    onSubmit(result.address);
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label htmlFor={inputId} className="sr-only">IP address to evaluate</label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          id={inputId}
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            if (error) setError(null);
          }}
          placeholder="8.8.8.8 or 2001:4860:4860::8888"
          inputMode="text"
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={Boolean(error)}
          aria-describedby={`${inputId}-note`}
          className={cn(
            "h-11 font-mono text-sm",
            error && "border-destructive focus-visible:ring-destructive"
          )}
        />
        <Button type="submit" disabled={loading} className="h-11 sm:px-6">
          {loading ? (
            <>
              <LoaderCircle className="size-4 animate-spin" />
              {loadingLabel}
            </>
          ) : (
            buttonLabel
          )}
        </Button>
      </div>
      {error ? (
        <p id={`${inputId}-note`} role="alert" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      ) : (
        <p id={`${inputId}-note`} className="mt-2 text-xs text-muted-foreground">
          Enter an IPv4 or IPv6 address.
        </p>
      )}
    </form>
  );
}
