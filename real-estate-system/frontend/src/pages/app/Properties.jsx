import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../state/auth";
import { Page, Card, CardHeader, CardBody, Button, Input, Select, Modal, Textarea, Pill } from "../../components/ui";

const BACKEND = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

function StatusPill({ status }){
  const tone = status==="Available" ? "green" : status==="Rented" ? "amber" : status==="Sold" ? "rose" : "slate";
  return <Pill tone={tone}>{status}</Pill>;
}

export default function Properties(){
  const { user, api } = useAuth();
  const [items,setItems]=useState([]);
  const [loading,setLoading]=useState(false);
  const [err,setErr]=useState("");
  const [search,setSearch]=useState("");
  const [type,setType]=useState("");
  const [location,setLocation]=useState("");
  const [modal,setModal]=useState({ open:false, mode:"create", item:null });

  const canManage = user.role==="admin" || user.role==="owner";

  const load=async()=>{
    setLoading(true); setErr("");
    try{
      if(user.role==="renter"){
        const r=await api.get("/properties/public", { params:{ search, type, location } });
        setItems(r.data.properties);
      } else {
        const r=await api.get("/properties");
        setItems(r.data.properties);
      }
    }catch(ex){
      setErr(ex?.response?.data?.message || "Failed to load properties");
    }finally{ setLoading(false); }
  };

  useEffect(()=>{ load(); }, [user.role]);

  const filtered = useMemo(()=>{
    if(user.role==="renter") return items; // already server filtered
    return items.filter(p=>{
      const q = (search||"").toLowerCase();
      return !q || (p.title||"").toLowerCase().includes(q) || (p.location||"").toLowerCase().includes(q);
    });
  }, [items, search, user.role]);

  const openCreate=()=>setModal({open:true, mode:"create", item:{ title:"", type:"House", location:"", price:0, status:"Available", description:"" }});
  const openEdit=(p)=>setModal({open:true, mode:"edit", item:{...p}});
  const close=()=>setModal({open:false, mode:"create", item:null});

  const save=async()=>{
    const p=modal.item;
    try{
      if(modal.mode==="create"){
        await api.post("/properties", { title:p.title, type:p.type, location:p.location, price:Number(p.price), status:p.status, description:p.description });
      } else {
        await api.put(`/properties/${p.id}`, { title:p.title, type:p.type, location:p.location, price:Number(p.price), status:p.status, description:p.description });
      }
      close(); load();
    }catch(ex){
      alert(ex?.response?.data?.message || "Save failed");
    }
  };

  const remove=async(id)=>{
    if(!confirm("Delete property?")) return;
    try{ await api.delete(`/properties/${id}`); load(); }catch(ex){ alert(ex?.response?.data?.message || "Delete failed"); }
  };

  const uploadImage=async(id, file)=>{
    const fd=new FormData();
    fd.append("image", file);
    try{
      await api.post(`/properties/${id}/image`, fd, { headers:{ "Content-Type":"multipart/form-data" } });
      load();
    }catch(ex){
      alert(ex?.response?.data?.message || "Upload failed");
    }
  };

  const renterAction=async(p, action)=>{
    try{
      if(action==="rent") await api.post("/transactions/rent", { property_id: p.id });
      if(action==="buy") await api.post("/transactions/buy", { property_id: p.id });
      load();
      alert("Done.");
    }catch(ex){
      alert(ex?.response?.data?.message || "Action failed");
    }
  };

  return (
    <Page
      title={user.role==="renter" ? "Available Properties" : "Properties"}
      right={
        <div className="flex gap-2">
          {user.role==="renter" && <Button variant="soft" onClick={load}>Refresh</Button>}
          {canManage && <Button onClick={openCreate}>Add Property</Button>}
        </div>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
        <Input placeholder="Search title/location" value={search} onChange={e=>setSearch(e.target.value)} />
        <Input placeholder="Location filter" value={location} onChange={e=>setLocation(e.target.value)} />
        <Select value={type} onChange={e=>setType(e.target.value)}>
          <option value="">All types</option>
          <option value="House">House</option>
          <option value="Apartment">Apartment</option>
        </Select>
        <Button variant="soft" onClick={load}>Apply</Button>
      </div>

      {err && <div className="text-rose-600 mb-3">{err}</div>}
      {loading && <div className="text-slate-500 mb-3">Loading...</div>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map(p=>(
          <Card key={p.id}>
            <CardHeader
              title={p.title}
              subtitle={`${p.type} • ${p.location} • $${Number(p.price).toFixed(2)}`}
              right={<StatusPill status={p.status} />}
            />
            <CardBody>
              <div className="flex gap-4">
                <div className="h-24 w-32 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                  {p.image_path ? <img src={BACKEND + p.image_path} className="h-full w-full object-cover" /> : null}
                </div>
                <div className="flex-1">
                  <div className="text-sm text-slate-700 line-clamp-3">{p.description || "—"}</div>
                  <div className="text-xs text-slate-500 mt-2">Owner: {p.owner_name || "—"}</div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {user.role==="renter" && (
                  <>
                    <Button onClick={()=>renterAction(p,"rent")} disabled={p.status!=="Available"}>Rent</Button>
                    <Button variant="outline" onClick={()=>renterAction(p,"buy")} disabled={p.status!=="Available"}>Buy</Button>
                  </>
                )}
                {canManage && (
                  <>
                    <Button variant="soft" onClick={()=>openEdit(p)}>Edit</Button>
                    <Button variant="danger" onClick={()=>remove(p.id)}>Delete</Button>
                    <label className="inline-flex items-center gap-2 text-sm cursor-pointer px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50">
                      Upload image
                      <input type="file" accept="image/*" className="hidden" onChange={e=>{ const f=e.target.files?.[0]; if(f) uploadImage(p.id, f); }} />
                    </label>
                  </>
                )}
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      <Modal open={modal.open} title={modal.mode==="create" ? "Add Property" : "Edit Property"} onClose={close}>
        {modal.item && (
          <div className="space-y-3">
            <div>
              <div className="text-xs text-slate-500 mb-1">Title</div>
              <Input value={modal.item.title} onChange={e=>setModal(m=>({...m, item:{...m.item, title:e.target.value}}))} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-xs text-slate-500 mb-1">Type</div>
                <Select value={modal.item.type} onChange={e=>setModal(m=>({...m, item:{...m.item, type:e.target.value}}))}>
                  <option value="House">House</option>
                  <option value="Apartment">Apartment</option>
                </Select>
              </div>
              <div>
                <div className="text-xs text-slate-500 mb-1">Status</div>
                <Select value={modal.item.status} onChange={e=>setModal(m=>({...m, item:{...m.item, status:e.target.value}}))}>
                  <option>Available</option>
                  <option>Pending</option>
                  <option>Rented</option>
                  <option>Sold</option>
                  <option>Maintenance</option>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-xs text-slate-500 mb-1">Location</div>
                <Input value={modal.item.location} onChange={e=>setModal(m=>({...m, item:{...m.item, location:e.target.value}}))} />
              </div>
              <div>
                <div className="text-xs text-slate-500 mb-1">Price</div>
                <Input type="number" value={modal.item.price} onChange={e=>setModal(m=>({...m, item:{...m.item, price:e.target.value}}))} />
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Description</div>
              <Textarea rows={4} value={modal.item.description||""} onChange={e=>setModal(m=>({...m, item:{...m.item, description:e.target.value}}))} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="soft" onClick={close}>Cancel</Button>
              <Button onClick={save}>Save</Button>
            </div>
          </div>
        )}
      </Modal>
    </Page>
  );
}
