import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../state/auth";
import { Page, Card, CardHeader, CardBody, Button, Input } from "../../components/ui";

export default function Reports(){
  const { api } = useAuth();
  const [items,setItems]=useState([]);
  const [loading,setLoading]=useState(false);
  const [from,setFrom]=useState("");
  const [to,setTo]=useState("");
  const [search,setSearch]=useState("");

  const load=async()=>{
    setLoading(true);
    try{
      const r = await api.get("/reports", { params:{ from, to } });
      setItems(r.data.reports);
    }finally{ setLoading(false); }
  };
  useEffect(()=>{ load(); }, []);

  const filtered = useMemo(()=>{
    const q=(search||"").toLowerCase();
    return items.filter(r=>!q || String(r.property_title||"").toLowerCase().includes(q) || String(r.owner_name||"").toLowerCase().includes(q));
  }, [items, search]);

  const exportCsv=()=>{ window.open((import.meta.env.VITE_API_URL||"http://localhost:5000/api") + `/reports/export/csv?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`, "_blank"); };
  const exportPdf=()=>{ window.open((import.meta.env.VITE_API_URL||"http://localhost:5000/api") + `/reports/export/pdf?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`, "_blank"); };

  const total = filtered.reduce((a,b)=>a+Number(b.amount||0),0);

  return (
    <Page title="Reports" right={<div className="flex gap-2"><Button variant="soft" onClick={exportCsv}>Export CSV</Button><Button variant="soft" onClick={exportPdf}>Export PDF</Button></div>}>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
        <Input placeholder="From YYYY-MM-DD" value={from} onChange={e=>setFrom(e.target.value)} />
        <Input placeholder="To YYYY-MM-DD" value={to} onChange={e=>setTo(e.target.value)} />
        <Input placeholder="Search property/owner" value={search} onChange={e=>setSearch(e.target.value)} />
        <Button variant="soft" onClick={load}>Apply</Button>
      </div>

      <Card>
        <CardHeader title="Revenue Entries" subtitle={`Total: $${total.toFixed(2)}`} />
        <CardBody>
          {loading ? <div className="text-slate-500">Loading...</div> : (
            <div className="overflow-auto">
              <table className="min-w-full text-sm">
                <thead className="text-left text-slate-500">
                  <tr>
                    <th className="py-2 pr-4">Date</th>
                    <th className="py-2 pr-4">Type</th>
                    <th className="py-2 pr-4">Owner</th>
                    <th className="py-2 pr-4">Property</th>
                    <th className="py-2 pr-4">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(r=>(
                    <tr key={r.id} className="border-t border-slate-100">
                      <td className="py-2 pr-4">{String(r.created_at).slice(0,10)}</td>
                      <td className="py-2 pr-4">{r.type}</td>
                      <td className="py-2 pr-4">{r.owner_name}</td>
                      <td className="py-2 pr-4">{r.property_title}</td>
                      <td className="py-2 pr-4 font-semibold">${Number(r.amount).toFixed(2)}</td>
                    </tr>
                  ))}
                  {filtered.length===0 && <tr><td className="py-4 text-slate-500" colSpan="5">No data</td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>
    </Page>
  );
}
