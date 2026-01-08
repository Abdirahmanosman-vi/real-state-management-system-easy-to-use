import React, { useEffect, useState } from "react";
import { Bell, Search } from "lucide-react";
import { api } from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Topbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);

  async function load(){
    try{
      const { data } = await api.get("/api/activities");
      setItems(data.slice(0,8));
    }catch{}
  }
  useEffect(()=>{ load(); }, []);

  return (
    <div className="bg-white border-b px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-2 w-full max-w-md bg-gray-50 border rounded-xl px-3 py-2">
        <Search className="w-4 h-4 text-gray-500" />
        <input className="bg-transparent outline-none text-sm w-full" placeholder="Search..." />
      </div>

      <div className="flex items-center gap-3 ml-4">
        <button onClick={()=>{setOpen(!open); if(!open) load();}} className="relative w-10 h-10 rounded-xl hover:bg-gray-100 flex items-center justify-center">
          <Bell className="w-5 h-5 text-gray-700" />
        </button>
        {open ? (
          <div className="absolute right-4 top-14 w-96 bg-white shadow-card rounded-2xl border overflow-hidden z-40">
            <div className="px-4 py-3 font-semibold">Notifications</div>
            <div className="max-h-80 overflow-auto">
              {items.length===0 ? <div className="px-4 py-6 text-gray-500 text-sm">No notifications yet.</div> :
                items.map(a => (
                  <div key={a.id} className="px-4 py-3 border-t text-sm">
                    <div className="font-medium">{a.action}</div>
                    <div className="text-gray-500">{a.entity_type} #{a.entity_id ?? "-"}</div>
                  </div>
                ))
              }
            </div>
          </div>
        ) : null}

        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gray-200 overflow-hidden flex items-center justify-center">
            {user?.profile_image ? <img alt="avatar" src={`http://localhost:5000${user.profile_image}`} className="w-full h-full object-cover" /> : <span className="text-sm font-semibold">{(user?.full_name||"U")[0]}</span>}
          </div>
          <div className="hidden sm:block">
            <div className="text-sm font-semibold leading-4">{user?.full_name}</div>
            <div className="text-xs text-gray-500">{user?.role}</div>
          </div>
          <button onClick={logout} className="ml-2 text-sm text-blue-600 hover:underline">Logout</button>
        </div>
      </div>
    </div>
  );
}
