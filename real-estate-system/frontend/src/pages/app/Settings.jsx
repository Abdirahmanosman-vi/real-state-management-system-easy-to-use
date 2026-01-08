import React, { useState } from "react";
import { useAuth } from "../../state/auth";
import { Page, Card, CardHeader, CardBody, Button, Input } from "../../components/ui";

export default function Settings(){
  const { user, api, setUser } = useAuth();
  const [full_name,setFullName]=useState(user.full_name||"");
  const [username,setUsername]=useState(user.username||"");
  const [phone,setPhone]=useState(user.phone||"");
  const [address,setAddress]=useState(user.address||"");
  const [dob,setDob]=useState(user.dob||"");
  const [email,setEmail]=useState(user.email||"");
  const [current_password,setCur]=useState("");
  const [new_password,setNew]=useState("");

  const saveProfile=async()=>{
    try{
      const r=await api.put("/auth/profile", { full_name, username, phone, address, dob, email });
      setUser(r.data.user);
      alert("Profile updated");
    }catch(ex){ alert(ex?.response?.data?.message || "Update failed"); }
  };

  const changePass=async()=>{
    try{
      await api.put("/auth/change-password", { current_password, new_password });
      setCur(""); setNew("");
      alert("Password changed");
    }catch(ex){ alert(ex?.response?.data?.message || "Password change failed"); }
  };

  const uploadImage=async(file)=>{
    const fd=new FormData();
    fd.append("image", file);
    try{
      const r=await api.post("/auth/profile-image", fd, { headers:{ "Content-Type":"multipart/form-data" } });
      setUser(r.data.user);
      alert("Profile image updated");
    }catch(ex){ alert(ex?.response?.data?.message || "Upload failed"); }
  };

  return (
    <Page title="Settings">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader title="Profile" subtitle="Update your credentials" />
          <CardBody className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-xs text-slate-500 mb-1">Full name</div>
                <Input value={full_name} onChange={e=>setFullName(e.target.value)} />
              </div>
              <div>
                <div className="text-xs text-slate-500 mb-1">Username</div>
                <Input value={username} onChange={e=>setUsername(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-xs text-slate-500 mb-1">Email</div>
                <Input value={email} onChange={e=>setEmail(e.target.value)} />
              </div>
              <div>
                <div className="text-xs text-slate-500 mb-1">DOB</div>
                <Input placeholder="YYYY-MM-DD" value={dob} onChange={e=>setDob(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-xs text-slate-500 mb-1">Phone</div>
                <Input value={phone} onChange={e=>setPhone(e.target.value)} />
              </div>
              <div>
                <div className="text-xs text-slate-500 mb-1">Address</div>
                <Input value={address} onChange={e=>setAddress(e.target.value)} />
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 pt-1">
              <label className="inline-flex items-center gap-2 text-sm cursor-pointer px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50">
                Upload profile image
                <input type="file" accept="image/*" className="hidden" onChange={e=>{ const f=e.target.files?.[0]; if(f) uploadImage(f); }} />
              </label>
              <Button onClick={saveProfile}>Save</Button>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Security" subtitle="Change password" />
          <CardBody className="space-y-3">
            <div>
              <div className="text-xs text-slate-500 mb-1">Current password</div>
              <Input type="password" value={current_password} onChange={e=>setCur(e.target.value)} />
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">New password</div>
              <Input type="password" value={new_password} onChange={e=>setNew(e.target.value)} />
            </div>
            <div className="flex justify-end">
              <Button onClick={changePass}>Update Password</Button>
            </div>
          </CardBody>
        </Card>
      </div>
    </Page>
  );
}
