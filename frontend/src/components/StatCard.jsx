import React from "react";

export default function StatCard({ label, value, icon:Icon }) {
  return (
    <div className="bg-white shadow-card rounded-2xl p-4 flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-semibold mt-1">{value}</p>
      </div>
      {Icon ? (
        <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
          <Icon className="w-5 h-5 text-blue-600" />
        </div>
      ) : null}
    </div>
  );
}
