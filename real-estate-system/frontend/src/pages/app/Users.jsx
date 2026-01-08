import React, { useEffect, useState } from "react";
import { useAuth } from "../../state/auth";
import { Page, Card, CardHeader, CardBody, Button, Input, Select, Modal } from "../../components/ui";

export default function Users(){
  const { api } = useAuth();
  const [items,setItems]=useState([]);
  const [modal,setModal]=useState({open:false, mode:"create", item:null});

  const load=async()=>{ const r=await api.get("/admin/users"); setItems(r.data.users); };
  useEffect(()=>{ load(); }, []);

  const openCreate=()=>setModal({open:true, mode:"create", item:{ role:"owner", full_name:"", email:"", password:"", phone:"", address:"", username:"" }});
  const openEdit=(u)=>setModal({open:true, mode:"edit", item:{...u}});
  const close=()=>setModal({open:false, mode:"create", item:null});

  const save=async()=>{
    const u=modal.item;
    try{
      if(modal.mode==="create"){
        await api.post("/admin/users", u);
      }else{
        await api.put(`/admin/users/${u.id}`, { full_name:u.full_name, email:u.email, phone:u.phone, role:u.role, username:u.username, address:u.address });
      }
      close(); load();
    }catch(ex){ alert(ex?.response?.data?.message || "Save failed"); }
  };

  const del=async(id)=>{ if(!confirm("Delete user?")) return; await api.delete(`/admin/users/${id}`); load(); };

  return (
    <Page title="Users" right={<Button onClick={openCreate}>New User</Button>}>
      <Card>
        <CardHeader title="All Users" subtitle="Admin can manage all accounts" />
        <CardBody>
          <div className="overflow-auto">
            <table className="min-w-full text-sm">
              <thead className="text-left text-slate-500">
                <tr><th className="py-2 pr-4">Name</th><th className="py-2 pr-4">Email</th><th className="py-2 pr-4">Role</th><th className="py-2 pr-4">Actions</th></tr>
              </thead>
              <tbody>
                {items.map(u=>(
                  <tr key={u.id} className="border-t border-slate-100">
                    <td className="py-2 pr-4">{u.full_name}</td>
                    <td className="py-2 pr-4">{u.email}</td>
                    <td className="py-2 pr-4">{u.role}</td>
                    <td className="py-2 pr-4">
                      <div className="flex gap-2">
                        <Button variant="soft" onClick={()=>openEdit(u)}>Edit</Button>
                        <Button variant="danger" onClick={()=>del(u.id)}>Delete</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>

      <Modal open={modal.open} title={modal.mode==="create"?"Create User":"Edit User"} onClose={close}>
        {modal.item && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-xs text-slate-500 mb-1">Role</div>
                <Select value={modal.item.role} onChange={e=>setModal(m=>({...m, item:{...m.item, role:e.target.value}}))}>
                  <option value="admin">admin</option>
                  <option value="owner">owner</option>
                  <option value="renter">renter</option>
                </Select>
              </div>
              <div>
                <div className="text-xs text-slate-500 mb-1">Username</div>
                <Input value={modal.item.username||""} onChange={e=>setModal(m=>({...m, item:{...m.item, username:e.target.value}}))} />
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Full name</div>
              <Input value={modal.item.full_name||""} onChange={e=>setModal(m=>({...m, item:{...m.item, full_name:e.target.value}}))} />
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Email</div>
              <Input value={modal.item.email||""} onChange={e=>setModal(m=>({...m, item:{...m.item, email:e.target.value}}))} />
            </div>
            {modal.mode==="create" && (
              <div>
                <div className="text-xs text-slate-500 mb-1">Password</div>
                <Input type="password" value={modal.item.password||""} onChange={e=>setModal(m=>({...m, item:{...m.item, password:e.target.value}}))} />
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-xs text-slate-500 mb-1">Phone</div>
                <Input value={modal.item.phone||""} onChange={e=>setModal(m=>({...m, item:{...m.item, phone:e.target.value}}))} />
              </div>
              <div>
                <div className="text-xs text-slate-500 mb-1">Address</div>
                <Input value={modal.item.address||""} onChange={e=>setModal(m=>({...m, item:{...m.item, address:e.target.value}}))} />
              </div>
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
