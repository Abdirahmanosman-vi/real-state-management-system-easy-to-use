import React, { useEffect, useState } from "react";
import { api } from "../api/axios";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import { useAuth } from "../context/AuthContext";

export default function Deals(){
  const { user } = useAuth();
  const [rows,setRows]=useState([]);
  const [open,setOpen]=useState(false);
  const [editing,setEditing]=useState(null);
  const [form,setForm]=useState({property_id:"",original_price:"",deal_price:"",deal_type:"Rent",start_date:new Date().toISOString().slice(0,10),end_date:""});
  const [err,setErr]=useState("");

  async function load(){ const { data } = await api.get("/api/deals"); setRows(data); }
  useEffect(()=>{ load(); }, []);

  function startCreate(){ setEditing(null); setForm({property_id:"",original_price:"",deal_price:"",deal_type:"Rent",start_date:new Date().toISOString().slice(0,10),end_date:""}); setErr(""); setOpen(true); }
  function startEdit(r){ setEditing(r); setForm({property_id:r.property_id,original_price:r.original_price,deal_price:r.deal_price,deal_type:r.deal_type,start_date:String(r.start_date).slice(0,10),end_date:r.end_date?String(r.end_date).slice(0,10):""}); setErr(""); setOpen(true); }

  async function save(){
    setErr("");
    try{
      const payload={property_id:Number(form.property_id), original_price:Number(form.original_price), deal_price:Number(form.deal_price), deal_type:form.deal_type, start_date:form.start_date, end_date:form.end_date||undefined};
      if(editing) await api.put(`/api/deals/${editing.id}`, { deal_price: payload.deal_price, end_date: payload.end_date });
      else await api.post("/api/deals", payload);
      setOpen(false); load();
    }catch(ex){ setErr(ex?.response?.data?.message || "Failed"); }
  }

  async function del(r){ if(!confirm("Delete deal?")) return; await api.delete(`/api/deals/${r.id}`); load(); }
  async function complete(r){ await api.post(`/api/deals/${r.id}/complete`); load(); }

  const columns=[
    {key:"id",label:"#"},
    {key:"title",label:"Property"},
    {key:"deal_type",label:"Type"},
    {key:"status",label:"Status"},
    {key:"deal_price",label:"Deal Price", render:(r)=>`$${Number(r.deal_price).toFixed(2)}`},
    {key:"original_price",label:"Original", render:(r)=>`$${Number(r.original_price).toFixed(2)}`},
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Deals</h2>
          <p className="text-sm text-gray-600">Owners see only their own deals.</p>
        </div>
        <button onClick={startCreate} className="bg-blue-600 text-white rounded-xl px-4 py-2 hover:bg-blue-700">Add Deal</button>
      </div>

      <DataTable columns={columns} rows={rows} onRowClick={startEdit} actions={(r)=>(
        <div className="flex gap-2">
          <button onClick={()=>complete(r)} className="text-xs border rounded-lg px-2 py-1 hover:bg-gray-50">Complete</button>
          <button onClick={()=>del(r)} className="text-xs border rounded-lg px-2 py-1 hover:bg-gray-50">Delete</button>
        </div>
      )} />

      <Modal open={open} onClose={()=>setOpen(false)} title={editing ? `Edit Deal #${editing.id}` : "Add Deal"}>
        {err ? <div className="text-sm text-red-600 mb-3">{err}</div> : null}
        <div className="grid md:grid-cols-2 gap-3">
          <div>
            <label className="text-sm text-gray-600">Property ID</label>
            <input className="mt-1 w-full border rounded-xl px-3 py-2" value={form.property_id} onChange={e=>setForm({...form,property_id:e.target.value})} />
          </div>
          <div>
            <label className="text-sm text-gray-600">Deal Type</label>
            <select className="mt-1 w-full border rounded-xl px-3 py-2" value={form.deal_type} onChange={e=>setForm({...form,deal_type:e.target.value})}>
              <option value="Rent">Rent</option>
              <option value="Sell">Sell</option>
            </select>
          </div>
          {!editing ? (
            <>
              <div>
                <label className="text-sm text-gray-600">Original Price</label>
                <input className="mt-1 w-full border rounded-xl px-3 py-2" type="number" value={form.original_price} onChange={e=>setForm({...form,original_price:e.target.value})} />
              </div>
              <div>
                <label className="text-sm text-gray-600">Deal Price</label>
                <input className="mt-1 w-full border rounded-xl px-3 py-2" type="number" value={form.deal_price} onChange={e=>setForm({...form,deal_price:e.target.value})} />
              </div>
              <div>
                <label className="text-sm text-gray-600">Start</label>
                <input className="mt-1 w-full border rounded-xl px-3 py-2" type="date" value={form.start_date} onChange={e=>setForm({...form,start_date:e.target.value})} />
              </div>
              <div>
                <label className="text-sm text-gray-600">End (optional)</label>
                <input className="mt-1 w-full border rounded-xl px-3 py-2" type="date" value={form.end_date} onChange={e=>setForm({...form,end_date:e.target.value})} />
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="text-sm text-gray-600">Deal Price</label>
                <input className="mt-1 w-full border rounded-xl px-3 py-2" type="number" value={form.deal_price} onChange={e=>setForm({...form,deal_price:e.target.value})} />
              </div>
              <div>
                <label className="text-sm text-gray-600">End (optional)</label>
                <input className="mt-1 w-full border rounded-xl px-3 py-2" type="date" value={form.end_date} onChange={e=>setForm({...form,end_date:e.target.value})} />
              </div>
            </>
          )}
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button onClick={()=>setOpen(false)} className="border rounded-xl px-4 py-2 hover:bg-gray-50">Cancel</button>
          <button onClick={save} className="bg-blue-600 text-white rounded-xl px-4 py-2 hover:bg-blue-700">Save</button>
        </div>
      </Modal>
    </div>
  );
}
