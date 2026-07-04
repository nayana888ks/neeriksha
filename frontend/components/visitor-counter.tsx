"use client";

import { useEffect, useState } from "react";

export function VisitorCounter() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    async function loadVisitors() {
      try {
        // increment count first (fire-and-forget)
        await fetch("/api/visitors/increment", { method: "POST" });

        // get updated count
        const res = await fetch("/api/visitors/count");
        if (!res.ok) {
          console.error("Failed to fetch visitor count", res.status);
          setCount(0);
          return;
        }
        const data = await res.json();
        setCount(typeof data.count === "number" ? data.count : 0);
      } catch (error) {
        console.error("Visitor counter error", error);
        setCount(0);
      }
    }

    loadVisitors();
  }, []);

  return (
    <span className="text-sm font-medium text-gray-700 bg-blue-100 px-3 py-1 rounded-full border border-blue-400">
      👁 Visitors: {count !== null ? count : "..."}
    </span>
  );
}
