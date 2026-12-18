"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";

export function FlashSaleTimer({
  initialHours = 11,
}: {
  initialHours?: number;
}) {
  const [secondsLeft, setSecondsLeft] = useState(initialHours * 3600 + 42 * 60);

  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : initialHours * 3600));
    }, 1000);
    return () => clearInterval(id);
  }, [initialHours]);

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, "0");
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="inline-flex items-center gap-2.5 rounded-2xl border border-amber-400/40 bg-slate-950/70 px-4 py-2 text-xs font-bold text-white backdrop-blur-xs sm:text-sm">
      <Clock className="h-4 w-4 text-amber-400" />
      <span className="text-slate-200">অফার শেষ হতে বাকি:</span>
      <span className="font-mono text-sm font-extrabold text-amber-300 sm:text-base">
        {hrs}:{mins}:{secs}
      </span>
    </div>
  );
}
