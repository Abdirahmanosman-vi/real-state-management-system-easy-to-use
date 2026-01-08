import React, { useEffect, useState } from "react";
import { api } from "../api/axios"; // ❗ API_BASE_URL no longer needed here
import DataTable from "../components/DataTable";

export default function Reports(){
  const [rows,setRows]=useState([]);
  const [filters,setFilters]=useState({from:"",to:"",owner_id:"",property_id:""});
  const [err,setErr]=useState("");
  const [loadingExport, setLoadingExport] = useState(false);

  async function load(){
    setErr("");
    try{
      const { data } = await api.get("/api/reports", { params: filters });
      setRows(data);
    }catch(ex){
      setErr(ex?.response?.data?.message || "Failed");
    }
  }

  useEffect(()=>{ load(); }, []);

  const columns=[
    {key:"id",label:"#"},
    {key:"created_at",label:"Date", render:(r)=>String(r.created_at).slice(0,10)},
    {key:"category",label:"Category"},
    {key:"amount",label:"Amount", render:(r)=>`$${Number(r.amount).toFixed(2)}`},
    {key:"owner_name",label:"Owner"},
    {key:"property_title",label:"Property"},
  ];

  // 🔑 Keep query string logic
  const qs = new URLSearchParams(
    Object.entries(filters).filter(([,v])=>v)
  ).toString();

  // ✅ EXPORT CSV (JWT SAFE)
  async function exportCSV(){
    try{
      setLoadingExport(true);
      const res = await api.get(`/api/reports/export/csv?${qs}`, {
        responseType: "blob",
      });

      const blob = new Blob([res.data], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = "reports.csv";
      a.click();

      window.URL.revokeObjectURL(url);
    }catch(ex){
      setErr(ex?.response?.data?.message || "Export failed");
    }finally{
      setLoadingExport(false);
    }
  }

  // ✅ EXPORT PDF (JWT SAFE)
  async function exportPDF(){
    try{
      setLoadingExport(true);
      const res = await api.get(`/api/reports/export/pdf?${qs}`, {
        responseType: "blob",
      });

      const blob = new Blob([res.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = "reports.pdf";
      a.click();

      window.URL.revokeObjectURL(url);
    }catch(ex){
      setErr(ex?.response?.data?.message || "Export failed");
    }finally{
      setLoadingExport(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold">Reports</h2>
        <p className="text-sm text-gray-600">Scoped by role. Owners only see their own.</p>
      </div>

      {err ? <div className="text-sm text-red-600">{err}</div> : null}

      <div className="bg-white shadow-card rounded-2xl p-4 grid md:grid-cols-4 gap-3">
        <div>
          <label className="text-sm text-gray-600">From</label>
          <input className="mt-1 w-full border rounded-xl px-3 py-2" type="date"
            value={filters.from}
            onChange={e=>setFilters({...filters,from:e.target.value})}
          />
        </div>
        <div>
          <label className="text-sm text-gray-600">To</label>
          <input className="mt-1 w-full border rounded-xl px-3 py-2" type="date"
            value={filters.to}
            onChange={e=>setFilters({...filters,to:e.target.value})}
          />
        </div>
        <div>
          <label className="text-sm text-gray-600">Owner ID (admin only)</label>
          <input className="mt-1 w-full border rounded-xl px-3 py-2"
            value={filters.owner_id}
            onChange={e=>setFilters({...filters,owner_id:e.target.value})}
          />
        </div>
        <div>
          <label className="text-sm text-gray-600">Property ID</label>
          <input className="mt-1 w-full border rounded-xl px-3 py-2"
            value={filters.property_id}
            onChange={e=>setFilters({...filters,property_id:e.target.value})}
          />
        </div>

        <div className="md:col-span-4 flex gap-2">
          <button
            onClick={load}
            className="bg-blue-600 text-white rounded-xl px-4 py-2 hover:bg-blue-700"
          >
            Apply
          </button>

          <button
            onClick={exportCSV}
            disabled={loadingExport}
            className="border rounded-xl px-4 py-2 hover:bg-gray-50 disabled:opacity-60"
          >
            Export CSV
          </button>

          <button
            onClick={exportPDF}
            disabled={loadingExport}
            className="border rounded-xl px-4 py-2 hover:bg-gray-50 disabled:opacity-60"
          >
            Export PDF
          </button>
        </div>
      </div>

      <DataTable columns={columns} rows={rows} />
    </div>
  );
}