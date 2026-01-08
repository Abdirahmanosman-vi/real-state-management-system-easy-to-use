import React, { useEffect, useState } from "react";
import { api } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";

export default function Complaints(){
  const { user } = useAuth();
  const [rows,setRows]=useState([]);
  const [open,setOpen]=useState(false);
  const [form,setForm]=useState({owner_id:"",property_id:"",message:""});
  const [err,setErr]=useState("");

  async function load(){ const { data } = await api.get("/api/complaints"); setRows(data); }
  useEffect(()=>{ load(); }, []);

  async function submit(){
    setErr("");
    try{
      await api.post("/api/complaints", { owner_id:Number(form.owner_id), property_id: form.property_id?Number(form.property_id):undefined, message:form.message });
      setOpen(false);
      setForm({owner_id:"",property_id:"",message:""});
      load();
    }catch(ex){ setErr(ex?.response?.data?.message || "Failed"); }
  }

  async function setStatus(r, status){
    await api.put(`/api/complaints/${r.id}/status`, { status });
    load();
  }

  const columns=[
    {key:"id",label:"#"},
    {key:"status",label:"Status"},
    {key:"tenant_name",label:"Tenant"},
    {key:"owner_name",label:"Owner"},
    {key:"message",label:"Message", render:(r)=><span className="text-gray-700 line-clamp-2">{r.message}</span>},
    {key:"created_at",label:"Date", render:(r)=>String(r.created_at).slice(0,10)},
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Complaints</h2>
          <p className="text-sm text-gray-600">{user.role==="renter" ? "Send complaint and it will affect owner later." : "Manage complaints."}</p>
        </div>
        {user.role==="renter" ? <button onClick={()=>setOpen(true)} className="bg-blue-600 text-white rounded-xl px-4 py-2 hover:bg-blue-700">New Complaint</button> : null}
      </div>

      <DataTable columns={columns} rows={rows} actions={(r)=>(
        user.role==="admin" ? (
          <select className="text-xs border rounded-lg px-2 py-1" value={r.status} onChange={(e)=>setStatus(r,e.target.value)}>
            <option>Open</option>
            <option>In Progress</option>
            <option>Resolved</option>
            <option>Closed</option>
          </select>
        ) : null
      )} />

      <Modal open={open} onClose={()=>setOpen(false)} title="New Complaint">
        {err ? <div className="text-sm text-red-600 mb-3">{err}</div> : null}
        <div className="space-y-3">
          <div>
            <label className="text-sm text-gray-600">Owner ID</label>
            <input className="mt-1 w-full border rounded-xl px-3 py-2" value={form.owner_id} onChange={e=>setForm({...form,owner_id:e.target.value})} />
          </div>
          <div>
            <label className="text-sm text-gray-600">Property ID (optional)</label>
            <input className="mt-1 w-full border rounded-xl px-3 py-2" value={form.property_id} onChange={e=>setForm({...form,property_id:e.target.value})} />
          </div>
          <div>
            <label className="text-sm text-gray-600">Complaint</label>
            <textarea className="mt-1 w-full border rounded-xl px-3 py-2" rows={5} value={form.message} onChange={e=>setForm({...form,message:e.target.value})} />
          </div>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button onClick={()=>setOpen(false)} className="border rounded-xl px-4 py-2 hover:bg-gray-50">Cancel</button>
          <button onClick={submit} className="bg-blue-600 text-white rounded-xl px-4 py-2 hover:bg-blue-700">Submit</button>
        </div>
      </Modal>
    </div>
  );
}
