import React, { useEffect, useState } from "react";
import { useAuth } from "../../state/auth";
import { Page, Card, CardHeader, CardBody, Button, Input, Textarea, Select, Modal, Pill } from "../../components/ui";

export default function Reviews(){
  const { user, api } = useAuth();
  const [items,setItems]=useState([]);
  const [modal,setModal]=useState({open:false, item:null});

  const load=async()=>{
    const r=await api.get("/reviews");
    setItems(r.data.reviews);
  };
  useEffect(()=>{ load(); }, []);

  const openCreate=()=>setModal({open:true, item:{ owner_id:"", rating:5, comment:"" }});
  const close=()=>setModal({open:false, item:null});

  const create=async()=>{
    const x=modal.item;
    try{
      await api.post("/reviews", { owner_id:Number(x.owner_id), rating:Number(x.rating), comment:x.comment });
      close(); load();
    }catch(ex){ alert(ex?.response?.data?.message || "Create failed"); }
  };

  return (
    <Page title="Ratings & Reviews" right={user.role==="renter" ? <Button onClick={openCreate}>Rate Owner</Button> : <Button variant="soft" onClick={load}>Refresh</Button>}>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {items.map(r=>(
          <Card key={r.id}>
            <CardHeader title={`${r.owner_name || "Owner"} • ${r.rating}/5`} subtitle={`By ${r.tenant_name || "Tenant"}`} right={<Pill tone="amber">Review</Pill>} />
            <CardBody>
              <div className="text-sm text-slate-700">{r.comment || "—"}</div>
            </CardBody>
          </Card>
        ))}
      </div>

      <Modal open={modal.open} title="Rate Owner" onClose={close}>
        {modal.item && (
          <div className="space-y-3">
            <div>
              <div className="text-xs text-slate-500 mb-1">Owner ID</div>
              <Input value={modal.item.owner_id} onChange={e=>setModal(m=>({...m, item:{...m.item, owner_id:e.target.value}}))} placeholder="e.g. 1" />
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Rating</div>
              <Select value={modal.item.rating} onChange={e=>setModal(m=>({...m, item:{...m.item, rating:e.target.value}}))}>
                {[5,4,3,2,1].map(n=><option key={n} value={n}>{n}</option>)}
              </Select>
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Comment</div>
              <Textarea rows={4} value={modal.item.comment} onChange={e=>setModal(m=>({...m, item:{...m.item, comment:e.target.value}}))} />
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
