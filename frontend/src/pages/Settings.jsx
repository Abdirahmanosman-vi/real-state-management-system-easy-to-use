import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../api/axios";

export default function Settings(){
  const { user, updateProfile, changePassword } = useAuth();
  const [profile,setProfile]=useState({full_name:user.full_name, phone:"", address:""});
  const [pwd,setPwd]=useState({current_password:"", new_password:""});
  const [msg,setMsg]=useState("");
  const [err,setErr]=useState("");

  async function saveProfile(){
    setErr(""); setMsg("");
    try{ await updateProfile(profile); setMsg("Profile updated."); }
    catch(ex){ setErr(ex?.response?.data?.message || "Failed"); }
  }
  async function savePwd(){
    setErr(""); setMsg("");
    try{ await changePassword(pwd); setMsg("Password updated."); setPwd({current_password:"",new_password:""}); }
    catch(ex){ setErr(ex?.response?.data?.message || "Failed"); }
  }
  async function upload(e){
    const file=e.target.files?.[0]; if(!file) return;
    const fd=new FormData(); fd.append("image", file);
    await api.post("/api/auth/profile-image", fd, { headers:{ "Content-Type":"multipart/form-data" }});
    setMsg("Profile image uploaded. Refresh to see everywhere.");
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-xl font-semibold">Settings</h2>
        <p className="text-sm text-gray-600">Change credentials and profile.</p>
      </div>

      {err ? <div className="text-sm text-red-600">{err}</div> : null}
      {msg ? <div className="text-sm text-green-700">{msg}</div> : null}

      <div className="bg-white shadow-card rounded-2xl p-5 space-y-3">
        <h3 className="font-semibold">Profile</h3>
        <div className="grid md:grid-cols-2 gap-3">
          <div>
            <label className="text-sm text-gray-600">Full name</label>
            <input className="mt-1 w-full border rounded-xl px-3 py-2" value={profile.full_name} onChange={e=>setProfile({...profile,full_name:e.target.value})} />
          </div>
          <div>
            <label className="text-sm text-gray-600">Phone</label>
            <input className="mt-1 w-full border rounded-xl px-3 py-2" value={profile.phone} onChange={e=>setProfile({...profile,phone:e.target.value})} />
          </div>
          <div className="md:col-span-2">
            <label className="text-sm text-gray-600">Address</label>
            <input className="mt-1 w-full border rounded-xl px-3 py-2" value={profile.address} onChange={e=>setProfile({...profile,address:e.target.value})} />
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={saveProfile} className="bg-blue-600 text-white rounded-xl px-4 py-2 hover:bg-blue-700">Save Profile</button>
          <label className="border rounded-xl px-4 py-2 hover:bg-gray-50 cursor-pointer">
            Upload Profile Image
            <input type="file" className="hidden" accept="image/*" onChange={upload} />
          </label>
        </div>
      </div>

      <div className="bg-white shadow-card rounded-2xl p-5 space-y-3">
        <h3 className="font-semibold">Change password</h3>
        <div className="grid md:grid-cols-2 gap-3">
          <div>
            <label className="text-sm text-gray-600">Current password</label>
            <input className="mt-1 w-full border rounded-xl px-3 py-2" type="password" value={pwd.current_password} onChange={e=>setPwd({...pwd,current_password:e.target.value})} />
          </div>
          <div>
            <label className="text-sm text-gray-600">New password</label>
            <input className="mt-1 w-full border rounded-xl px-3 py-2" type="password" value={pwd.new_password} onChange={e=>setPwd({...pwd,new_password:e.target.value})} />
          </div>
        </div>
        <button onClick={savePwd} className="bg-blue-600 text-white rounded-xl px-4 py-2 hover:bg-blue-700">Update Password</button>
      </div>
    </div>
  );
}
