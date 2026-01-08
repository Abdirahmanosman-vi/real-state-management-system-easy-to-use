import React, { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login(){
  const { login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [remember,setRemember]=useState(true);
  const [err,setErr]=useState("");

  async function onSubmit(e){
    e.preventDefault();
    setErr("");
    try{
      await login({email,password,remember});
      const back = loc.state?.from || "/app/dashboard";
      nav(back, { replace:true });
    }catch(ex){
      setErr(ex?.response?.data?.message || "Login failed");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gray-50">
      <div className="bg-white shadow-card rounded-2xl p-6 w-full max-w-md">
        <h1 className="text-2xl font-semibold">Welcome back</h1>
        <p className="text-gray-600 mt-1 text-sm">Login to continue.</p>
        {err ? <div className="mt-4 text-sm text-red-600">{err}</div> : null}
        <form className="mt-5 space-y-3" onSubmit={onSubmit}>
          <div>
            <label className="text-sm text-gray-600">Email</label>
            <input className="mt-1 w-full border rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-blue-200"
              value={email} onChange={e=>setEmail(e.target.value)} type="email" required />
          </div>
          <div>
            <label className="text-sm text-gray-600">Password</label>
            <input className="mt-1 w-full border rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-blue-200"
              value={password} onChange={e=>setPassword(e.target.value)} type="password" required />
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-600">
            <input type="checkbox" checked={remember} onChange={e=>setRemember(e.target.checked)} />
            Remember me
          </label>
          <button className="w-full bg-blue-600 text-white rounded-xl py-2 hover:bg-blue-700 transition">Login</button>
        </form>
        <div className="mt-4 text-sm text-gray-600">
          No account? <Link to="/register" className="text-blue-600 hover:underline">Register</Link>
        </div>
        <div className="mt-2 text-sm text-gray-600">
          Or browse publicly: <Link to="/" className="text-blue-600 hover:underline">Properties</Link>
        </div>
      </div>
    </div>
  );
}
