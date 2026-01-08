import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register(){
  const { register } = useAuth();
  const nav = useNavigate();
  const [role,setRole]=useState("renter");
  const [full_name,setName]=useState("");
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [phone,setPhone]=useState("");
  const [address,setAddress]=useState("");
  const [err,setErr]=useState("");

  async function onSubmit(e){
    e.preventDefault();
    setErr("");
    try{
      await register({role, full_name, email, password, phone, address}, true);
      nav("/app/dashboard", { replace:true });
    }catch(ex){
      setErr(ex?.response?.data?.message || "Registration failed");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gray-50">
      <div className="bg-white shadow-card rounded-2xl p-6 w-full max-w-md">
        <h1 className="text-2xl font-semibold">Create account</h1>
        <p className="text-gray-600 mt-1 text-sm">Register as owner or renter.</p>
        {err ? <div className="mt-4 text-sm text-red-600">{err}</div> : null}
        <form className="mt-5 space-y-3" onSubmit={onSubmit}>
          <div>
            <label className="text-sm text-gray-600">Role</label>
            <select className="mt-1 w-full border rounded-xl px-3 py-2" value={role} onChange={e=>setRole(e.target.value)}>
              <option value="renter">Renter</option>
              <option value="owner">Owner</option>
            </select>
          </div>
          <div>
            <label className="text-sm text-gray-600">Full name</label>
            <input className="mt-1 w-full border rounded-xl px-3 py-2" value={full_name} onChange={e=>setName(e.target.value)} required />
          </div>
          <div>
            <label className="text-sm text-gray-600">Email</label>
            <input className="mt-1 w-full border rounded-xl px-3 py-2" value={email} onChange={e=>setEmail(e.target.value)} type="email" required />
          </div>
          <div>
            <label className="text-sm text-gray-600">Password</label>
            <input className="mt-1 w-full border rounded-xl px-3 py-2" value={password} onChange={e=>setPassword(e.target.value)} type="password" required />
          </div>
          <div className="grid grid-cols-1 gap-3">
            <div>
              <label className="text-sm text-gray-600">Phone</label>
              <input className="mt-1 w-full border rounded-xl px-3 py-2" value={phone} onChange={e=>setPhone(e.target.value)} />
            </div>
            <div>
              <label className="text-sm text-gray-600">Address</label>
              <input className="mt-1 w-full border rounded-xl px-3 py-2" value={address} onChange={e=>setAddress(e.target.value)} />
            </div>
          </div>
          <button className="w-full bg-blue-600 text-white rounded-xl py-2 hover:bg-blue-700 transition">Register</button>
        </form>
        <div className="mt-4 text-sm text-gray-600">
          Already have an account? <Link to="/login" className="text-blue-600 hover:underline">Login</Link>
        </div>
      </div>
    </div>
  );
}
