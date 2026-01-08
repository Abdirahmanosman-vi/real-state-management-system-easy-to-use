import React from "react";

export default function DataTable({ columns, rows, onRowClick, actions }) {
  return (
    <div className="bg-white shadow-card rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 sticky top-0">
            <tr>
              {columns.map(c => (
                <th key={c.key} className="text-left px-4 py-3 font-semibold text-gray-700">{c.label}</th>
              ))}
              {actions ? <th className="px-4 py-3" /> : null}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={columns.length + (actions?1:0)} className="px-4 py-8 text-center text-gray-500">No results. Try adjusting filters.</td></tr>
            ) : rows.map(r => (
              <tr key={r.id} className="border-t hover:bg-gray-50 cursor-pointer" onClick={() => onRowClick?.(r)}>
                {columns.map(c => (
                  <td key={c.key} className="px-4 py-3">{c.render ? c.render(r) : r[c.key]}</td>
                ))}
                {actions ? <td className="px-4 py-3" onClick={(e)=>e.stopPropagation()}>{actions(r)}</td> : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
