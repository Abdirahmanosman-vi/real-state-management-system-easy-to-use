import React, { useEffect, useState } from "react";
import { api } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import StatCard from "../components/StatCard";
import { IncomeLine, StatusPie } from "../components/Charts";
import { Building2, Users, UserCheck, DollarSign } from "lucide-react";
import { getSocket } from "../api/socket";

export default function Dashboard(){
  const { user } = useAuth();
  const [data,setData]=useState(null);

  async function load(){
    const url = user.role==="admin" ? "/api/dashboard/admin" : user.role==="owner" ? "/api/dashboard/owner" : "/api/dashboard/renter";
    const { data } = await api.get(url);
    setData(data);
  }

  useEffect(()=>{ load(); }, [user.role]);

  useEffect(()=>{
    const s = getSocket();
    const events = ["properties:changed","deals:changed","reports:changed","complaints:changed","reviews:changed","activities:changed"];
    events.forEach(ev=>s.on(ev, load));
    return ()=>events.forEach(ev=>s.off(ev, load));
  }, [user.role]);

  if(!data) return <div>Loading...</div>;

  if(user.role==="renter"){
    return (
      <div className="space-y-6">
        <div className="bg-white shadow-card rounded-2xl p-5">
          <h2 className="text-lg font-semibold">My Dashboard</h2>
          <p className="text-sm text-gray-600 mt-1">Current property, deals and complaints.</p>
          <div className="mt-4 grid md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl border">
              <div className="font-semibold">Current Property</div>
              {data.current_property ? (
                <div className="mt-2 text-sm text-gray-700">
                  <div className="font-medium">{data.current_property.title}</div>
                  <div className="text-gray-500">{data.current_property.location}</div>
                  <div className="mt-1">${Number(data.current_property.price).toFixed(2)} • {data.current_property.status}</div>
                </div>
              ) : <div className="mt-2 text-sm text-gray-500">No active property. Browse and rent/buy.</div>}
            </div>
            <div className="p-4 rounded-2xl border">
              <div className="font-semibold">Latest Complaints</div>
              <div className="mt-2 space-y-2">
                {data.complaints?.length ? data.complaints.map(c=>(
                  <div key={c.id} className="text-sm">
                    <div className="font-medium">#{c.id} • {c.status}</div>
                    <div className="text-gray-500 line-clamp-2">{c.message}</div>
                  </div>
                )) : <div className="text-sm text-gray-500">No complaints.</div>}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white shadow-card rounded-2xl p-5">
          <h3 className="font-semibold">Deal Suggestions</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
            {data.deal_suggestions?.map(d=>(
              <div key={d.id} className="border rounded-2xl p-4">
                <div className="text-sm text-gray-500">{d.location}</div>
                <div className="font-semibold">{d.title}</div>
                <div className="text-sm mt-1">{d.deal_type} • ${Number(d.deal_price).toFixed(2)}</div>
                <div className="mt-3 flex gap-2">
                  <button onClick={()=>api.post(`/api/deals/${d.id}/accept`).then(load)} className="flex-1 bg-blue-600 text-white rounded-xl py-2 hover:bg-blue-700">Accept</button>
                  <button onClick={()=>api.post(`/api/deals/${d.id}/decline`).then(load)} className="flex-1 border rounded-xl py-2 hover:bg-gray-50">Decline</button>
                </div>
              </div>
            ))}
            {(!data.deal_suggestions || data.deal_suggestions.length===0) ? <div className="text-sm text-gray-500">No active deals right now.</div> : null}
          </div>
        </div>
      </div>
    );
  }

  const totals = data.totals || {};
  const status = data.status || [];
  const income = data.income || [];

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Properties" value={totals.total_properties ?? "-"} icon={Building2} />
        {user.role==="admin" ? <StatCard label="Owners" value={totals.total_owners ?? "-"} icon={Users} /> : null}
        {user.role==="admin" ? <StatCard label="Tenants" value={totals.total_tenants ?? "-"} icon={UserCheck} /> : null}
        <StatCard label="Revenue" value={`$${Number(totals.total_revenue ?? totals.revenue ?? 0).toFixed(2)}`} icon={DollarSign} />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <IncomeLine data={income.map(i=>({ day: String(i.day).slice(0,10), total: Number(i.total) }))} />
        <StatusPie data={status.map(s=>({ status:s.status, count:Number(s.count) }))} />
      </div>

      <div className="bg-white shadow-card rounded-2xl p-4">
        <h3 className="font-semibold">Latest Deals</h3>
        <div className="mt-3 grid md:grid-cols-2 lg:grid-cols-4 gap-3">
          {data.deals?.map(d=>(
            <div key={d.id} className="border rounded-2xl p-3">
              <div className="text-sm font-medium">{d.title}</div>
              <div className="text-xs text-gray-500 mt-1">{d.deal_type} • {d.status}</div>
              <div className="text-sm mt-1">${Number(d.deal_price).toFixed(2)}</div>
            </div>
          ))}
          {(!data.deals || data.deals.length===0) ? <div className="text-sm text-gray-500">No deals.</div> : null}
        </div>
      </div>
    </div>
  );
}
