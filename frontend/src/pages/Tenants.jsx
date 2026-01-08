import React, { useEffect, useState } from "react";
import { api } from "../api/axios";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";

export default function Tenants(){
  const [rows,setRows]=useState([]);
  const [open,setOpen]=useState(false);
  const [assignOpen,setAssignOpen]=useState(false);
  const [editing,setEditing]=useState(null);
  const [form,setForm]=useState({full_name:"",email:"",phone:"",address:"",status:"active"});
  const [assign,setAssign]=useState({property_id:"",start_date:new Date().toISOString().slice(0,10),end_date:""});
  const [err,setErr]=useState("");

  async function load(){ const { data } = await api.get("/api/tenants"); setRows(data); }
  useEffect(()=>{ load(); }, []);

  function startCreate(){ setEditing(null); setForm({full_name:"",email:"",phone:"",address:"",status:"active"}); setErr(""); setOpen(true); }
  function startEdit(r){ setEditing(r); setForm({full_name:r.full_name,email:r.email,phone:r.phone||"",address:r.address||"",status:r.status||"active"}); setErr(""); setOpen(true); }

  async function save(){
    setErr("");
    try{
      if(editing) await api.put(`/api/tenants/${editing.id}`, form);
      else await api.post("/api/tenants", form);
      setOpen(false); load();
    }catch(ex){ setErr(ex?.response?.data?.message || "Failed"); }
  }
  async function del(r){ if(!confirm("Delete tenant?")) return; await api.delete(`/api/tenants/${r.id}`); load(); }

  async function openAssign(r){
    setEditing(r);
    setAssign({property_id:"",start_date:new Date().toISOString().slice(0,10),end_date:""});
    setAssignOpen(true);
  }
  async function doAssign(){
    setErr("");
    try{
      await api.post(`/api/tenants/${editing.id}/assign`, { property_id:Number(assign.property_id), start_date:assign.start_date, end_date:assign.end_date||undefined });
      setAssignOpen(false);
      load();
    }catch(ex){ setErr(ex?.response?.data?.message || "Failed"); }
  }

  const columns=[
    {key:"id",label:"#"},
    {key:"full_name",label:"Name"},
    {key:"email",label:"Email"},
    {key:"status",label:"Status"},
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Tenants</h2>
          <p className="text-sm text-gray-600">Admin management only.</p>
        </div>
        <button onClick={startCreate} className="bg-blue-600 text-white rounded-xl px-4 py-2 hover:bg-blue-700">Add Tenant</button>
      </div>

      <DataTable columns={columns} rows={rows} onRowClick={startEdit} actions={(r)=>(
        <div className="flex gap-2">
          <button onClick={()=>openAssign(r)} className="text-xs border rounded-lg px-2 py-1 hover:bg-gray-50">Assign</button>
          <button onClick={()=>del(r)} className="text-xs border rounded-lg px-2 py-1 hover:bg-gray-50">Delete</button>
        </div>
      )} />

      <Modal open={open} onClose={()=>setOpen(false)} title={editing ? `Edit Tenant #${editing.id}` : "Add Tenant"}>
        {err ? <div className="text-sm text-red-600 mb-3">{err}</div> : null}
        <div className="grid md:grid-cols-2 gap-3">
          <div>
            <label className="text-sm text-gray-600">Full name</label>
            <input className="mt-1 w-full border rounded-xl px-3 py-2" value={form.full_name} onChange={e=>setForm({...form,full_name:e.target.value})} />
          </div>
          <div>
            <label className="text-sm text-gray-600">Email</label>
            <input className="mt-1 w-full border rounded-xl px-3 py-2" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} />
          </div>
          <div>
            <label className="text-sm text-gray-600">Phone</label>
            <input className="mt-1 w-full border rounded-xl px-3 py-2" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} />
          </div>
          <div>
            <label className="text-sm text-gray-600">Status</label>
            <select className="mt-1 w-full border rounded-xl px-3 py-2" value={form.status} onChange={e=>setForm({...form,status:e.target.value})}>
              <option value="active">active</option>
              <option value="inactive">inactive</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="text-sm text-gray-600">Address</label>
            <input className="mt-1 w-full border rounded-xl px-3 py-2" value={form.address} onChange={e=>setForm({...form,address:e.target.value})} />
          </div>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button onClick={()=>setOpen(false)} className="border rounded-xl px-4 py-2 hover:bg-gray-50">Cancel</button>
          <button onClick={save} className="bg-blue-600 text-white rounded-xl px-4 py-2 hover:bg-blue-700">Save</button>
        </div>
      </Modal>

      <Modal open={assignOpen} onClose={()=>setAssignOpen(false)} title={editing ? `Assign Property to ${editing.full_name}` : "Assign"}>
        {err ? <div className="text-sm text-red-600 mb-3">{err}</div> : null}
        <div className="grid md:grid-cols-3 gap-3">
          <div className="md:col-span-3">
            <label className="text-sm text-gray-600">Property ID</label>
            <input className="mt-1 w-full border rounded-xl px-3 py-2" value={assign.property_id} onChange={e=>setAssign({...assign,property_id:e.target.value})} placeholder="Property ID" />
          </div>
          <div>
            <label className="text-sm text-gray-600">Start</label>
            <input className="mt-1 w-full border rounded-xl px-3 py-2" type="date" value={assign.start_date} onChange={e=>setAssign({...assign,start_date:e.target.value})} />
          </div>
          <div>
            <label className="text-sm text-gray-600">End (optional)</label>
            <input className="mt-1 w-full border rounded-xl px-3 py-2" type="date" value={assign.end_date} onChange={e=>setAssign({...assign,end_date:e.target.value})} />
          </div>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button onClick={()=>setAssignOpen(false)} className="border rounded-xl px-4 py-2 hover:bg-gray-50">Cancel</button>
          <button onClick={doAssign} className="bg-blue-600 text-white rounded-xl px-4 py-2 hover:bg-blue-700">Assign</button>
        </div>
      </Modal>
    </div>
  );
}
