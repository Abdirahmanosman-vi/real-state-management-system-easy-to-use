import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, API_BASE_URL } from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function PublicDeals(){
  const { user } = useAuth();
  const nav = useNavigate();
  const [rows,setRows]=useState([]);
  const [q,setQ]=useState("");
  const [type,setType]=useState("");
  const [sort,setSort]=useState("new");

  async function load(){
    const { data } = await api.get("/api/deals/public", { params:{ q, type, sort }});
    setRows(data);
  }
  useEffect(()=>{ load(); }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="text-xl font-semibold">Deals</div>
          <div className="flex items-center gap-3">
            <Link to="/" className="text-sm text-gray-700 hover:underline">Properties</Link>
            {user ? <Link to="/app/dashboard" className="text-sm text-blue-600 hover:underline">Dashboard</Link> :
              <Link to="/login" className="text-sm text-blue-600 hover:underline">Login</Link>}
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-4">
        <div className="bg-white shadow-card rounded-2xl p-4 grid md:grid-cols-3 gap-3">
          <input className="border rounded-xl px-3 py-2" placeholder="Search title/location" value={q} onChange={e=>setQ(e.target.value)} />
          <select className="border rounded-xl px-3 py-2" value={type} onChange={e=>setType(e.target.value)}>
            <option value="">Any deal type</option>
            <option value="Rent">Rent</option>
            <option value="Sell">Sell</option>
          </select>
          <select className="border rounded-xl px-3 py-2" value={sort} onChange={e=>setSort(e.target.value)}>
            <option value="new">Newest</option>
            <option value="price_asc">Price low → high</option>
            <option value="price_desc">Price high → low</option>
          </select>
          <div className="md:col-span-3 flex gap-2">
            <button onClick={load} className="bg-blue-600 text-white rounded-xl px-4 py-2 hover:bg-blue-700 transition">Apply</button>
            <button onClick={()=>{setQ('');setType('');setSort('new'); setTimeout(load,0);}} className="border rounded-xl px-4 py-2 hover:bg-gray-50">Reset</button>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
          {rows.map(d => (
            <div key={d.id} className="bg-white shadow-card rounded-2xl overflow-hidden">
              <div className="h-44 bg-gray-100">
                {d.image_path ? <img src={`${API_BASE_URL}${d.image_path}`} alt="" className="w-full h-full object-cover" /> : null}
              </div>
              <div className="p-4">
                <div className="text-sm text-gray-500">{d.location}</div>
                <div className="text-lg font-semibold">{d.title}</div>
                <div className="mt-2 text-sm text-gray-600">Type: {d.deal_type} • Property: {d.property_type}</div>
                <div className="mt-2 flex items-center justify-between">
                  <div className="text-sm line-through text-gray-400">${Number(d.original_price).toFixed(2)}</div>
                  <div className="text-sm font-semibold">${Number(d.deal_price).toFixed(2)}</div>
                </div>
                <button
                  onClick={()=>{
                    if(!user) return nav("/login", { state:{ from:"/deals" }});
                    nav("/app/dashboard");
                  }}
                  className="mt-3 w-full bg-blue-600 text-white rounded-xl py-2 hover:bg-blue-700"
                >
                  Proceed
                </button>
              </div>
            </div>
          ))}
          {rows.length===0 ? <div className="text-gray-600 mt-6">No deals found.</div> : null}
        </div>
      </div>
    </div>
  );
}
