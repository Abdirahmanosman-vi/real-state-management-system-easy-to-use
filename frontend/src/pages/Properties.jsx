import React, { useEffect, useState } from "react";
import { api, API_BASE_URL } from "../api/axios";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import { useAuth } from "../context/AuthContext";

export default function Properties(){
  const { user } = useAuth();
  const [rows,setRows]=useState([]);
  const [open,setOpen]=useState(false);
  const [editing,setEditing]=useState(null);
  const [form,setForm]=useState({title:"",type:"House",location:"",price:0,status:"Available",description:"",owner_id:""});
  const [err,setErr]=useState("");

  async function load(){
    const { data } = await api.get("/api/properties");
    setRows(data);
  }
  useEffect(()=>{ load(); }, []);

  function startCreate(){
    setEditing(null);
    setForm({title:"",type:"House",location:"",price:0,status:"Available",description:"",owner_id:""});
    setErr("");
    setOpen(true);
  }
  function startEdit(r){
    setEditing(r);
    setForm({title:r.title,type:r.type,location:r.location,price:Number(r.price),status:r.status,description:r.description||"",owner_id:r.owner_id});
    setErr("");
    setOpen(true);
  }

  async function save(){
    setErr("");
    try{
      const payload={...form, price:Number(form.price), owner_id: form.owner_id?Number(form.owner_id):undefined};
      if(editing) await api.put(`/api/properties/${editing.id}`, payload);
      else await api.post("/api/properties", payload);
      setOpen(false);
      await load();
    }catch(ex){ setErr(ex?.response?.data?.message || "Failed"); }
  }

  async function del(r){
    if(!confirm("Delete this property?")) return;
    await api.delete(`/api/properties/${r.id}`);
    load();
  }

  async function uploadImage(r, file){
    const fd=new FormData();
    fd.append("image", file);
    await api.post(`/api/properties/${r.id}/image`, fd, { headers:{ "Content-Type":"multipart/form-data" }});
    load();
  }

  const columns=[
    {key:"id",label:"#"},
    {key:"title",label:"Title", render:(r)=>(
      <div className="flex items-center gap-3">
        <div className="w-12 h-10 rounded-xl bg-gray-100 overflow-hidden">
          {r.image_path ? <img src={`${API_BASE_URL}${r.image_path}`} className="w-full h-full object-cover" /> : null}
        </div>
        <div>
          <div className="font-medium">{r.title}</div>
          <div className="text-xs text-gray-500">{r.location}</div>
        </div>
      </div>
    )},
    {key:"type",label:"Type"},
    {key:"status",label:"Status"},
    {key:"price",label:"Price", render:(r)=>`$${Number(r.price).toFixed(2)}`},
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Properties</h2>
          <p className="text-sm text-gray-600">Create and manage properties. Owners only manage their own.</p>
        </div>
        <button onClick={startCreate} className="bg-blue-600 text-white rounded-xl px-4 py-2 hover:bg-blue-700">Add Property</button>
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        onRowClick={startEdit}
        actions={(r)=>(
          <div className="flex gap-2">
            <label className="text-xs border rounded-lg px-2 py-1 hover:bg-gray-50 cursor-pointer">
              Upload
              <input type="file" className="hidden" accept="image/*" onChange={(e)=>{ const f=e.target.files?.[0]; if(f) uploadImage(r,f); }} />
            </label>
            <button onClick={()=>del(r)} className="text-xs border rounded-lg px-2 py-1 hover:bg-gray-50">Delete</button>
          </div>
        )}
      />

      <Modal open={open} onClose={()=>setOpen(false)} title={editing ? `Edit Property #${editing.id}` : "Add Property"}>
        {err ? <div className="text-sm text-red-600 mb-3">{err}</div> : null}
        <div className="grid md:grid-cols-2 gap-3">
          <div>
            <label className="text-sm text-gray-600">Title</label>
            <input className="mt-1 w-full border rounded-xl px-3 py-2" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} />
          </div>
          <div>
            <label className="text-sm text-gray-600">Type</label>
            <select className="mt-1 w-full border rounded-xl px-3 py-2" value={form.type} onChange={e=>setForm({...form,type:e.target.value})}>
              <option value="House">House</option>
              <option value="Apartment">Apartment</option>
            </select>
          </div>
          <div>
            <label className="text-sm text-gray-600">Location</label>
            <input className="mt-1 w-full border rounded-xl px-3 py-2" value={form.location} onChange={e=>setForm({...form,location:e.target.value})} />
          </div>
          <div>
            <label className="text-sm text-gray-600">Price</label>
            <input className="mt-1 w-full border rounded-xl px-3 py-2" type="number" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} />
          </div>
          <div>
            <label className="text-sm text-gray-600">Status</label>
            <select className="mt-1 w-full border rounded-xl px-3 py-2" value={form.status} onChange={e=>setForm({...form,status:e.target.value})}>
              <option value="Available">Available</option>
              <option value="Pending">Pending</option>
              <option value="Rented">Rented</option>
              <option value="Sold">Sold</option>
              <option value="Maintenance">Maintenance</option>
            </select>
          </div>
          {user.role==="admin" ? (
            <div>
              <label className="text-sm text-gray-600">Owner ID</label>
              <input className="mt-1 w-full border rounded-xl px-3 py-2" value={form.owner_id} onChange={e=>setForm({...form,owner_id:e.target.value})} placeholder="Required for admin" />
            </div>
          ) : null}
          <div className="md:col-span-2">
            <label className="text-sm text-gray-600">Description</label>
            <textarea className="mt-1 w-full border rounded-xl px-3 py-2" rows={4} value={form.description} onChange={e=>setForm({...form,description:e.target.value})} />
          </div>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button onClick={()=>setOpen(false)} className="border rounded-xl px-4 py-2 hover:bg-gray-50">Cancel</button>
          <button onClick={save} className="bg-blue-600 text-white rounded-xl px-4 py-2 hover:bg-blue-700">Save</button>
        </div>
      </Modal>
    </div>
  );
}
