"use client";

import { useState } from "react";

export function CopyUrlButton() {
  const [done, setDone] = useState(false);

  return (
    <button
      onClick={async () => {
        await navigator.clipboard.writeText(window.location.href);
        setDone(true);
        setTimeout(() => setDone(false), 1200);
      }}
      className="rounded border px-3 py-1 text-sm"
      type="button"
    >
      {done ? "コピー済み" : "共有URLをコピー"}
    </button>
  );
}
