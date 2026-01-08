import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  CartesianGrid,
} from "recharts";

/* 🎨 Centralized status colors */
const STATUS_COLORS = {
  Available: "#22c55e", // green
  Rented: "#f59e0b",    // amber
  Sold: "#ef4444",      // red
};

/* =========================
   📈 Income Line Chart
   ========================= */
export function IncomeLine({ data }) {
  return (
    <div className="bg-white shadow-card rounded-2xl p-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Income Overview</h3>
      </div>

      <div className="h-64 mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="day" />
            <YAxis />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="total"
              stroke="#2563eb"       // 🔵 Blue
              strokeWidth={3}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/* =========================
   🥧 Property Status Pie
   ========================= */
export function StatusPie({ data }) {
  return (
    <div className="bg-white shadow-card rounded-2xl p-4">
      <h3 className="font-semibold">Property Status</h3>

      <div className="h-64 mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="count"
              nameKey="status"
              cx="50%"
              cy="50%"
              outerRadius={90}
              label
            >
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={STATUS_COLORS[entry.status] || "#9ca3af"}
                />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
