import React, { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { api, API_BASE_URL } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";

export default function PublicPropertyDetails(){
  const { id } = useParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const [p,setP]=useState(null);
  const [err,setErr]=useState("");
  const [busy,setBusy]=useState(false);

  async function load(){
    try{
      const { data } = await api.get(`/api/properties/public/${id}`);
      setP(data);
    }catch(ex){
      setErr("Property not found");
    }
  }
  useEffect(()=>{ load(); }, [id]);

  async function ensureAuth(){
    if(!user){ nav("/login", { state:{ from:`/property/${id}` } }); return false; }
    return true;
  }

  async function rent(){
    if(!(await ensureAuth())) return;
    setBusy(true);
    try{
      await api.post("/api/transactions/rent", { property_id: Number(id) });
      nav("/app/dashboard");
    }catch(ex){ setErr(ex?.response?.data?.message || "Failed"); }
    finally{ setBusy(false); }
  }
  async function buy(){
    if(!(await ensureAuth())) return;
    setBusy(true);
    try{
      await api.post("/api/transactions/buy", { property_id: Number(id) });
      nav("/app/dashboard");
    }catch(ex){ setErr(ex?.response?.data?.message || "Failed"); }
    finally{ setBusy(false); }
  }

  async function acceptDeal(){
    if(!(await ensureAuth())) return;
    if(!p?.active_deal) return;
    setBusy(true);
    try{
      await api.post(`/api/deals/${p.active_deal.id}/accept`);
      nav("/app/dashboard");
    }catch(ex){ setErr(ex?.response?.data?.message || "Failed"); }
    finally{ setBusy(false); }
  }

  if(!p) return <div className="min-h-screen p-6">{err||"Loading..."}</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="text-xl font-semibold">Real Estate</Link>
          <div className="flex items-center gap-3">
            <Link to="/deals" className="text-sm text-gray-700 hover:underline">Deals</Link>
            {user ? <Link to="/app/dashboard" className="text-sm text-blue-600 hover:underline">Dashboard</Link> :
              <Link to="/login" className="text-sm text-blue-600 hover:underline">Login</Link>}
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto p-4">
        {err ? <div className="mb-3 text-sm text-red-600">{err}</div> : null}
        <div className="bg-white shadow-card rounded-2xl overflow-hidden">
          <div className="h-72 bg-gray-100">
            {p.image_path ? <img src={`${API_BASE_URL}${p.image_path}`} className="w-full h-full object-cover" alt="" /> : null}
          </div>
          <div className="p-5">
            <div className="text-sm text-gray-500">{p.location} • {p.type}</div>
            <h1 className="text-2xl font-semibold mt-1">{p.title}</h1>
            <div className="mt-2 text-gray-700">{p.description}</div>
            <div className="mt-4 flex items-center justify-between">
            <div className="text-lg font-semibold">
              ${Number(p.price).toFixed(2)}
            </div>
            <StatusBadge status={p.status} />
          </div>


            {p.active_deal ? (
              <div className="mt-5 p-4 rounded-2xl border bg-blue-50/50">
                <div className="font-semibold">Active Deal</div>
                <div className="text-sm text-gray-600 mt-1">
                  {p.active_deal.deal_type} deal • ${Number(p.active_deal.original_price).toFixed(2)} → <span className="font-semibold">${Number(p.active_deal.deal_price).toFixed(2)}</span>
                </div>
                <button disabled={busy} onClick={acceptDeal} className="mt-3 bg-blue-600 text-white rounded-xl px-4 py-2 hover:bg-blue-700 disabled:opacity-60">
                  Accept Deal
                </button>
              </div>
            ) : null}

            <div className="mt-5 flex gap-2">
              <button disabled={busy} onClick={rent} className="flex-1 border rounded-xl py-2 hover:bg-gray-50 disabled:opacity-60">Rent</button>
              <button disabled={busy} onClick={buy} className="flex-1 bg-blue-600 text-white rounded-xl py-2 hover:bg-blue-700 disabled:opacity-60">Buy</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
