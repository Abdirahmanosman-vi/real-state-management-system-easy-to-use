import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../state/auth";
import { Page, Card, CardHeader, CardBody, Button, Input, Select, Modal, Pill } from "../../components/ui";

function StatusPill({ status }){
  const tone = status==="Active" ? "green" : status==="Completed" ? "blue" : status==="Expired" ? "slate" : "amber";
  return <Pill tone={tone}>{status}</Pill>;
}

export default function Deals(){
  const { user, api } = useAuth();
  const [items,setItems]=useState([]);
  const [loading,setLoading]=useState(false);
  const [search,setSearch]=useState("");
  const [type,setType]=useState("");
  const [modal,setModal]=useState({open:false, mode:"create", item:null});

  const canManage = user.role==="admin" || user.role==="owner";

  const load=async()=>{
    setLoading(true);
    try{
      if(user.role==="renter"){
        const r=await api.get("/deals/public", { params:{ search, type } });
        setItems(r.data.deals);
      } else {
        const r=await api.get("/deals");
        setItems(r.data.deals);
      }
    }finally{ setLoading(false); }
  };

  useEffect(()=>{ load(); }, [user.role]);

  const filtered = useMemo(()=>{
    if(user.role==="renter") return items;
    const q=(search||"").toLowerCase();
    return items.filter(d=>!q || (d.property_title||"").toLowerCase().includes(q) || (d.owner_name||"").toLowerCase().includes(q));
  }, [items, search, user.role]);

  const openCreate=()=>setModal({open:true, mode:"create", item:{ property_id:"", original_price:0, deal_price:0, deal_type:"Rent" }});
  const close=()=>setModal({open:false, mode:"create", item:null});

  const save=async()=>{
    const d=modal.item;
    try{
      await api.post("/deals", { property_id:Number(d.property_id), original_price:Number(d.original_price), deal_price:Number(d.deal_price), deal_type:d.deal_type });
      close(); load();
    }catch(ex){ alert(ex?.response?.data?.message || "Create failed"); }
  };

  const updateStatus=async(id, status)=>{
    try{ await api.put(`/deals/${id}`, { status }); load(); }catch(ex){ alert(ex?.response?.data?.message || "Update failed"); }
  };
  const remove=async(id)=>{
    if(!confirm("Delete deal?")) return;
    try{ await api.delete(`/deals/${id}`); load(); }catch(ex){ alert(ex?.response?.data?.message || "Delete failed"); }
  };

  const accept=async(id)=>{ try{ await api.post(`/deals/${id}/accept`); load(); }catch(ex){ alert(ex?.response?.data?.message || "Accept failed"); } };
  const decline=async(id)=>{ try{ await api.post(`/deals/${id}/decline`); alert("Declined"); }catch(ex){ alert(ex?.response?.data?.message || "Decline failed"); } };

  return (
    <Page
      title="Deals"
      right={
        <div className="flex gap-2">
          <Button variant="soft" onClick={load}>Refresh</Button>
          {canManage && <Button onClick={openCreate}>Create Deal</Button>}
        </div>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
        <Input placeholder={user.role==="renter" ? "Search deals" : "Search by property/owner"} value={search} onChange={e=>setSearch(e.target.value)} />
        <Select value={type} onChange={e=>setType(e.target.value)}>
          <option value="">All types</option>
          <option value="Rent">Rent</option>
          <option value="Sell">Sell</option>
        </Select>
        <div />
        <Button variant="soft" onClick={load}>Apply</Button>
      </div>

      {loading && <div className="text-slate-500 mb-3">Loading...</div>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map(d=>(
          <Card key={d.id}>
            <CardHeader
              title={d.property_title || d.property_title || `Deal #${d.id}`}
              subtitle={`${d.deal_type} • ${d.property_location || ""}`}
              right={<StatusPill status={d.status} />}
            />
            <CardBody>
              <div className="text-sm text-slate-700">
                Deal Price: <span className="font-semibold">${Number(d.deal_price).toFixed(2)}</span>{" "}
                <span className="text-slate-400">/ Original ${Number(d.original_price).toFixed(2)}</span>
              </div>
              <div className="text-xs text-slate-500 mt-1">Owner: {d.owner_name || "—"}</div>

              <div className="mt-4 flex flex-wrap gap-2">
                {user.role==="renter" && d.status==="Active" && (
                  <>
                    <Button onClick={()=>accept(d.id)}>Accept</Button>
                    <Button variant="soft" onClick={()=>decline(d.id)}>Decline</Button>
                  </>
                )}
                {canManage && (
                  <>
                    <Button variant="soft" onClick={()=>updateStatus(d.id, d.status==="Active" ? "Expired" : "Active")}>
                      {d.status==="Active" ? "Mark Expired" : "Mark Active"}
                    </Button>
                    <Button variant="danger" onClick={()=>remove(d.id)}>Delete</Button>
                  </>
                )}
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      <Modal open={modal.open} title="Create Deal" onClose={close}>
        {modal.item && (
          <div className="space-y-3">
            <div>
              <div className="text-xs text-slate-500 mb-1">Property ID</div>
              <Input value={modal.item.property_id} onChange={e=>setModal(m=>({...m, item:{...m.item, property_id:e.target.value}}))} placeholder="e.g. 1" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-xs text-slate-500 mb-1">Deal Type</div>
                <Select value={modal.item.deal_type} onChange={e=>setModal(m=>({...m, item:{...m.item, deal_type:e.target.value}}))}>
                  <option value="Rent">Rent</option>
                  <option value="Sell">Sell</option>
                </Select>
              </div>
              <div>
                <div className="text-xs text-slate-500 mb-1">Original Price</div>
                <Input type="number" value={modal.item.original_price} onChange={e=>setModal(m=>({...m, item:{...m.item, original_price:e.target.value}}))} />
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Deal Price</div>
              <Input type="number" value={modal.item.deal_price} onChange={e=>setModal(m=>({...m, item:{...m.item, deal_price:e.target.value}}))} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="soft" onClick={close}>Cancel</Button>
              <Button onClick={save}>Create</Button>
            </div>
          </div>
        )}
      </Modal>
    </Page>
  );
}
