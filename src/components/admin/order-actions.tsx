"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, Loader2 } from "lucide-react";

export function AdminOrderActions({ orderId }: { orderId: string }) {
  const [loading, setLoading] = useState(false);
  const [ref, setRef] = useState("");
  const [showInput, setShowInput] = useState(false);
  const router = useRouter();

  const handleFulfill = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/fulfillment/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, fulfillmentRef: ref || null }),
      });

      if (res.ok) {
        router.refresh();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to fulfill order");
      }
    } catch {
      alert("Network error");
    } finally {
      setLoading(false);
    }
  };

  if (!showInput) {
    return (
      <button
        onClick={() => setShowInput(true)}
        className="flex items-center gap-1 rounded-lg bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700 transition-colors"
      >
        <CheckCircle className="h-3.5 w-3.5" />
        Fulfill
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <input
        type="text"
        value={ref}
        onChange={(e) => setRef(e.target.value)}
        placeholder="Ref (optional)"
        className="w-28 rounded border border-input bg-background px-2 py-1 text-xs"
      />
      <button
        onClick={handleFulfill}
        disabled={loading}
        className="flex items-center gap-1 rounded-lg bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-50 transition-colors"
      >
        {loading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <CheckCircle className="h-3.5 w-3.5" />
        )}
        Confirm
      </button>
    </div>
  );
}
