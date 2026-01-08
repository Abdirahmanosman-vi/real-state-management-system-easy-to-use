import React, { useEffect, useState } from "react";
import { useAuth } from "../../state/auth";
import { Page, Card, CardHeader, CardBody, Button, Input, Textarea, Select, Modal, Pill } from "../../components/ui";

export default function Complaints(){
  const { user, api } = useAuth();
  const [items,setItems]=useState([]);
  const [loading,setLoading]=useState(false);
  const [modal,setModal]=useState({open:false, item:null});

  const load=async()=>{
    setLoading(true);
    try{
      const r=await api.get("/complaints");
      setItems(r.data.complaints);
    }finally{ setLoading(false); }
  };
  useEffect(()=>{ load(); }, []);

  const openCreate=()=>setModal({open:true, item:{ owner_id:"", property_id:"", subject:"", message:"" }});
  const close=()=>setModal({open:false, item:null});

  const create=async()=>{
    const c=modal.item;
    try{
      await api.post("/complaints", { owner_id:Number(c.owner_id), property_id:c.property_id?Number(c.property_id):undefined, subject:c.subject, message:c.message });
      close(); load();
    }catch(ex){ alert(ex?.response?.data?.message || "Create failed"); }
  };

  const setStatus=async(id, status)=>{
    try{ await api.put(`/complaints/${id}/status`, { status }); load(); }catch(ex){ alert(ex?.response?.data?.message || "Update failed"); }
  };

  return (
    <Page title="Complaints" right={user.role==="renter" ? <Button onClick={openCreate}>New Complaint</Button> : <Button variant="soft" onClick={load}>Refresh</Button>}>
      {loading && <div className="text-slate-500 mb-3">Loading...</div>}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {items.map(c=>(
          <Card key={c.id}>
            <CardHeader title={c.subject} subtitle={`${c.tenant_name || "Tenant"} → ${c.owner_name || "Owner"}`} right={<Pill tone={c.status==="Resolved"||c.status==="Closed"?"green":"blue"}>{c.status}</Pill>} />
            <CardBody>
              <div className="text-sm text-slate-700">{c.message}</div>
              <div className="text-xs text-slate-500 mt-2">Property: {c.property_title || "—"}</div>
              {(user.role==="admin" || user.role==="owner") && (
                <div className="mt-4 flex gap-2">
                  <Select defaultValue={c.status} onChange={e=>setStatus(c.id, e.target.value)}>
                    <option>Open</option>
                    <option>In Progress</option>
                    <option>Resolved</option>
                    <option>Closed</option>
                  </Select>
                </div>
              )}
            </CardBody>
          </Card>
        ))}
      </div>

      <Modal open={modal.open} title="Submit Complaint" onClose={close}>
        {modal.item && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-xs text-slate-500 mb-1">Owner ID</div>
                <Input value={modal.item.owner_id} onChange={e=>setModal(m=>({...m, item:{...m.item, owner_id:e.target.value}}))} placeholder="e.g. 1" />
              </div>
              <div>
                <div className="text-xs text-slate-500 mb-1">Property ID (optional)</div>
                <Input value={modal.item.property_id} onChange={e=>setModal(m=>({...m, item:{...m.item, property_id:e.target.value}}))} placeholder="e.g. 3" />
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Subject</div>
              <Input value={modal.item.subject} onChange={e=>setModal(m=>({...m, item:{...m.item, subject:e.target.value}}))} />
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Message</div>
              <Textarea rows={4} value={modal.item.message} onChange={e=>setModal(m=>({...m, item:{...m.item, message:e.target.value}}))} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="soft" onClick={close}>Cancel</Button>
              <Button onClick={create}>Submit</Button>
            </div>
          </div>
        )}
      </Modal>
    </Page>
  );
}
