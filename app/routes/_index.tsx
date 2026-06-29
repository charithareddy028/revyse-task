import type { LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import { useLoaderData, useRevalidator } from "@remix-run/react";
import { useEffect, useMemo, useState } from "react";

import { CryptoCard } from "~/components/CryptoCard";
import { useLocalStorage } from "~/hooks/useLocalStorage";
import { useTheme } from "~/hooks/useTheme";
import { fetchCryptoRates } from "~/services/coinbase.server";
import type { CryptoRate } from "~/types/crypto";
import { moveSymbol, reconcileOrder } from "~/utils/rates";

const ORDER_STORAGE_KEY = "crypto-dashboard:order";
const AUTO_REFRESH_MS = 30_000;

export const meta: MetaFunction = () => [
  { title: "Crypto Dashboard" },
  {
    name: "description",
    content: "Live cryptocurrency exchange rates from Coinbase.",
  },
];

export async function loader({ request }: LoaderFunctionArgs) {
  try {
    const rates = await fetchCryptoRates(request.signal);
    return { rates, error: null as string | null, fetchedAt: Date.now() };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load exchange rates.";
    return { rates: [] as CryptoRate[], error: message, fetchedAt: Date.now() };
  }
}

export default function Index() {
  const { rates, error, fetchedAt } = useLoaderData<typeof loader>();
  const revalidator = useRevalidator();
  const [theme, toggleTheme] = useTheme();

  // User-controlled card order (by symbol), persisted to localStorage.
  const [order, setOrder] = useLocalStorage<string[]>(
    ORDER_STORAGE_KEY,
    rates.map((rate) => rate.symbol)
  );
  const [filter, setFilter] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [draggedSymbol, setDraggedSymbol] = useState<string | null>(null);
  const [dragOverSymbol, setDragOverSymbol] = useState<string | null>(null);

  // Reconcile the saved order with the latest data whenever rates change.
  useEffect(() => {
    const incoming = rates.map((rate) => rate.symbol);
    setOrder((prev) => reconcileOrder(prev, incoming));
  }, [rates, setOrder]);

  // Auto-refresh on an interval when enabled.
  useEffect(() => {
    if (!autoRefresh) return;
    const id = window.setInterval(() => {
      if (revalidator.state === "idle") revalidator.revalidate();
    }, AUTO_REFRESH_MS);
    return () => window.clearInterval(id);
  }, [autoRefresh, revalidator]);

  const bySymbol = useMemo(() => {
    const map = new Map<string, CryptoRate>();
    for (const rate of rates) map.set(rate.symbol, rate);
    return map;
  }, [rates]);

  const orderedRates = useMemo(
    () =>
      order
        .map((symbol) => bySymbol.get(symbol))
        .filter((rate): rate is CryptoRate => Boolean(rate)),
    [order, bySymbol]
  );

  const visibleRates = useMemo(() => {
    const query = filter.trim().toLowerCase();
    if (!query) return orderedRates;
    return orderedRates.filter(
      (rate) =>
        rate.name.toLowerCase().includes(query) ||
        rate.symbol.toLowerCase().includes(query)
    );
  }, [orderedRates, filter]);

  function handleDrop(targetSymbol: string) {
    const source = draggedSymbol;
    setDraggedSymbol(null);
    setDragOverSymbol(null);
    if (!source) return;
    setOrder((prev) => moveSymbol(prev, source, targetSymbol));
  }

  const isRefreshing = revalidator.state !== "idle";
  const hasData = rates.length > 0;

  return (
    <main className="page">
      <header className="header">
        <div>
          <h1>Crypto Dashboard</h1>
          <p>Live exchange rates from Coinbase</p>
        </div>
        <button
          className="icon-button"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
        >
          {theme === "dark" ? "☀️" : "🌙"}
        </button>
      </header>

      <div className="toolbar">
        <input
          className="filter-input"
          type="text"
          placeholder="Filter by name or symbol (e.g. eth)"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          aria-label="Filter cryptocurrencies"
        />
        <label className="auto-refresh">
          <input
            type="checkbox"
            checked={autoRefresh}
            onChange={(event) => setAutoRefresh(event.target.checked)}
          />
          Auto-refresh
        </label>
        <button
          className="refresh-button"
          onClick={() => revalidator.revalidate()}
          disabled={isRefreshing}
        >
          {isRefreshing ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      <div className="status-row" aria-live="polite">
        {isRefreshing ? (
          <>
            <span className="spinner" aria-hidden="true" />
            <span>Updating rates…</span>
          </>
        ) : hasData ? (
          <span>
            Last updated{" "}
            {new Date(fetchedAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            })}
          </span>
        ) : null}
      </div>

      {error ? (
        <div className="error-banner" role="alert">
          Could not load live rates: {error}
        </div>
      ) : null}

      {!hasData && isRefreshing ? (
        <div className="grid">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="skeleton-card" aria-hidden="true" />
          ))}
        </div>
      ) : visibleRates.length === 0 ? (
        <p className="empty">
          {orderedRates.length === 0
            ? "No exchange rates available."
            : `No coins match "${filter}".`}
        </p>
      ) : (
        <div className="grid">
          {visibleRates.map((rate) => (
            <CryptoCard
              key={rate.symbol}
              rate={rate}
              isDragging={draggedSymbol === rate.symbol}
              isDragOver={dragOverSymbol === rate.symbol}
              onDragStart={() => setDraggedSymbol(rate.symbol)}
              onDragEnter={() => setDragOverSymbol(rate.symbol)}
              onDragEnd={() => {
                setDraggedSymbol(null);
                setDragOverSymbol(null);
              }}
              onDrop={() => handleDrop(rate.symbol)}
            />
          ))}
        </div>
      )}
    </main>
  );
}
