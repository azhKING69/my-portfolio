"use client";

import { useSyncExternalStore } from "react";
import { formatDate, formatRelativeDate } from "@/lib/utils";

const emptySubscribe = () => () => {};

export function RelativeTime({ date }: { date: Date | string | number }) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const label = mounted ? formatRelativeDate(date) : formatDate(date);

  return (
    <time title={formatDate(date)} className="tabular-nums">
      {label}
    </time>
  );
}
