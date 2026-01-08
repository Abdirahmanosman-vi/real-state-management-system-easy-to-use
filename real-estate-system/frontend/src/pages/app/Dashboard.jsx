import React, { useEffect, useState } from "react";
import { useAuth } from "../../state/auth";
import { Page, Card, CardHeader, CardBody, Pill } from "../../components/ui";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar } from "recharts";

function Stat({ label, value }){
  return (
    <Card className="p-5">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="text-2xl font-bold mt-1">{value}</div>
    </Card>
  );
}

export default function Dashboard(){
  const { user, api } = useAuth();
  const [data,setData]=useState(null);
  const [err,setErr]=useState("");

  const load=async()=>{
    setErr("");
    try{
      const path = user.role==="admin" ? "/dashboard/admin" : user.role==="owner" ? "/dashboard/owner" : "/dashboard/renter";
      const r = await api.get(path);
      setData(r.data);
    }catch(ex){
      setErr(ex?.response?.data?.message || "Failed to load dashboard");
    }
  };

  useEffect(()=>{ load(); }, [user?.role]);

  if(err) return <Page title="Dashboard"><div className="text-rose-600">{err}</div></Page>;
  if(!data) return <Page title="Dashboard"><div className="text-slate-500">Loading...</div></Page>;

  const totals = data.totals || {};
  const status = (data.status||[]).map(s=>({ name:s.status, value:Number(s.count) }));
  const income = (data.income||[]).map(i=>({ day:i.day, amount:Number(i.amount) }));

  return (
    <Page title="Dashboard">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {user.role==="admin" && <>
          <Stat label="Total Properties" value={totals.totalProperties} />
          <Stat label="Total Owners" value={totals.totalOwners} />
          <Stat label="Total Tenants" value={totals.totalTenants} />
          <Stat label="Total Revenue" value={`$${Number(totals.totalRevenue||0).toFixed(2)}`} />
        </>}
        {user.role==="owner" && <>
          <Stat label="Total Owned" value={totals.totalOwned} />
          <Stat label="Available" value={totals.available} />
          <Stat label="Rented" value={totals.rented} />
          <Stat label="Revenue" value={`$${Number(totals.revenue||0).toFixed(2)}`} />
        </>}
        {user.role==="renter" && <>
          <Stat label="Current Property" value={data.currentProperty?.title || "None"} />
          <Stat label="Deals For You" value={(data.dealSuggestions||[]).length} />
          <Stat label="Complaints" value={(data.complaints||[]).length} />
          <Stat label="Status" value={<Pill tone="green">Active</Pill>} />
        </>}
      </div>

      {(user.role==="admin" || user.role==="owner") && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
          <Card>
            <CardHeader title="Income Overview" subtitle="Based on reports (real-time)" />
            <CardBody className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={income}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="amount" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Properties by Status" subtitle="Current snapshot" />
            <CardBody className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={status}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" />
                </BarChart>
              </ResponsiveContainer>
            </CardBody>
          </Card>
        </div>
      )}

      {user.role==="renter" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
          <Card>
            <CardHeader title="Deal Suggestions" subtitle="Accept or decline in Deals page" />
            <CardBody>
              <div className="space-y-3">
                {(data.dealSuggestions||[]).map(d=>(
                  <div key={d.id} className="flex items-center justify-between gap-3 p-3 border border-slate-100 rounded-xl">
                    <div>
                      <div className="font-semibold">{d.property_title}</div>
                      <div className="text-xs text-slate-500">{d.deal_type} deal • ${Number(d.deal_price).toFixed(2)}</div>
                    </div>
                    <Pill tone="amber">Active</Pill>
                  </div>
                ))}
                {(!data.dealSuggestions||data.dealSuggestions.length===0) && <div className="text-slate-500 text-sm">No active deals right now.</div>}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="My Complaints" subtitle="Latest 5" />
            <CardBody>
              <div className="space-y-3">
                {(data.complaints||[]).map(c=>(
                  <div key={c.id} className="p-3 border border-slate-100 rounded-xl">
                    <div className="flex items-center justify-between">
                      <div className="font-semibold">{c.subject}</div>
                      <Pill tone={c.status==="Resolved"||c.status==="Closed" ? "green" : "blue"}>{c.status}</Pill>
                    </div>
                    <div className="text-sm text-slate-600 mt-1 line-clamp-2">{c.message}</div>
                  </div>
                ))}
                {(!data.complaints||data.complaints.length===0) && <div className="text-slate-500 text-sm">No complaints submitted.</div>}
              </div>
            </CardBody>
          </Card>
        </div>
      )}
    </Page>
  );
}
