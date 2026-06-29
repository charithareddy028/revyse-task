import { useCallback, useEffect, useState } from "react";

/**
 * A `useState`-like hook backed by `localStorage`.
 *
 * SSR-safe: the initial render always uses `initialValue` (so server and
 * client markup match), then we hydrate from storage in an effect after mount.
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState<T>(initialValue);

  // Load the persisted value after mount to avoid hydration mismatches.
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(key);
      if (stored !== null) {
        setValue(JSON.parse(stored) as T);
      }
    } catch {
      // Ignore unavailable/corrupt storage and keep the initial value.
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const setAndStore = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved =
          typeof next === "function" ? (next as (p: T) => T)(prev) : next;
        try {
          window.localStorage.setItem(key, JSON.stringify(resolved));
        } catch {
          // Ignore write failures (e.g. storage disabled / quota exceeded).
        }
        return resolved;
      });
    },
    [key]
  );

  return [value, setAndStore];
}
