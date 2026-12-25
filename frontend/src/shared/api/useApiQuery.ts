import { useEffect, useState } from "react";

type Fetcher<T> = (signal: AbortSignal) => Promise<T>;

/**
 * Loads data and tracks loading and errors. Wrap `fetcher` in useCallback:
 * a new function means a new request, and the old one is aborted.
 */
export function useApiQuery<T>(fetcher: Fetcher<T>) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ fetcher: Fetcher<T>; data?: T; error?: Error }>();

  useEffect(() => {
    const controller = new AbortController();
    fetcher(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult({ fetcher, data });
      })
      .catch((error: Error) => {
        if (!controller.signal.aborted) setResult({ fetcher, error });
      });
    return () => controller.abort();
  }, [fetcher, attempt]);

  // A result belonging to an earlier request doesn't count.
  const current = result?.fetcher === fetcher ? result : undefined;

  return {
    data: current?.data,
    error: current?.error,
    isLoading: !current,
    reload: () => setAttempt((n) => n + 1),
  };
}
