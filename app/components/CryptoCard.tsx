import type { CryptoRate } from "~/types/crypto";
import { formatBtc, formatUsd } from "~/utils/format";

interface CryptoCardProps {
  rate: CryptoRate;
  isDragging: boolean;
  isDragOver: boolean;
  onDragStart: () => void;
  onDragEnter: () => void;
  onDragEnd: () => void;
  onDrop: () => void;
}

export function CryptoCard({
  rate,
  isDragging,
  isDragOver,
  onDragStart,
  onDragEnter,
  onDragEnd,
  onDrop,
}: CryptoCardProps) {
  const className = [
    "card",
    isDragging ? "dragging" : "",
    isDragOver ? "drag-over" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <article
      className={className}
      draggable
      onDragStart={onDragStart}
      onDragEnter={onDragEnter}
      onDragEnd={onDragEnd}
      onDragOver={(event) => event.preventDefault()}
      onDrop={onDrop}
      aria-label={`${rate.name} (${rate.symbol})`}
    >
      <div className="card-top">
        <span className="card-name">{rate.name}</span>
        <span className="card-symbol">{rate.symbol}</span>
      </div>

      <div className="card-rate">
        <span className="label">USD</span>
        <span className="value usd">{formatUsd(rate.usd)}</span>
      </div>

      <div className="card-rate">
        <span className="label">BTC</span>
        <span className="value">{formatBtc(rate.btc)}</span>
      </div>
    </article>
  );
}
