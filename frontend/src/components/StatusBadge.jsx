import React from "react";

const STATUS_STYLES = {
  Available: {
    bg: "bg-green-100",
    text: "text-green-700",
    ring: "ring-green-200",
  },
  Rented: {
    bg: "bg-amber-100",
    text: "text-amber-700",
    ring: "ring-amber-200",
  },
  Sold: {
    bg: "bg-red-100",
    text: "text-red-700",
    ring: "ring-red-200",
  },
};

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || {
    bg: "bg-gray-100",
    text: "text-gray-700",
    ring: "ring-gray-200",
  };

  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium
      ${style.bg} ${style.text} ring-1 ${style.ring}`}
    >
      {status}
    </span>
  );
}
