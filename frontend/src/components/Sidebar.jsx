import React from "react";
import { NavLink } from "react-router-dom";
import { Home, Building2, Users, UserCheck, BadgePercent, BarChart3, Settings, MessageSquareWarning } from "lucide-react";

const baseLink = "flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition";
const active = "bg-blue-50 text-blue-700";
const inactive = "text-gray-600 hover:bg-gray-100";

export default function Sidebar({ role }) {
  const items = [
    { to:"/app/dashboard", label:"Dashboard", icon:Home, roles:["admin","owner","renter"] },
    { to:"/app/properties", label:"Properties", icon:Building2, roles:["admin","owner"] },
    { to:"/app/owners", label:"Owners", icon:Users, roles:["admin"] },
    { to:"/app/tenants", label:"Tenants", icon:UserCheck, roles:["admin"] },
    { to:"/app/deals", label:"Deals", icon:BadgePercent, roles:["admin","owner"] },
    { to:"/app/reports", label:"Reports", icon:BarChart3, roles:["admin","owner"] },
    { to:"/app/complaints", label:"Complaints", icon:MessageSquareWarning, roles:["admin","owner","renter"] },
    { to:"/app/settings", label:"Settings", icon:Settings, roles:["admin","owner","renter"] },
  ].filter(i => i.roles.includes(role));

  return (
    <aside className="hidden md:flex md:flex-col w-64 bg-white border-r min-h-screen p-4">
      <div className="text-xl font-semibold px-2 py-2">Real Estate</div>
      <nav className="mt-4 flex flex-col gap-1">
        {items.map(it => (
          <NavLink key={it.to} to={it.to} className={({isActive}) => `${baseLink} ${isActive?active:inactive}`}>
            <it.icon className="w-4 h-4" />
            {it.label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto text-xs text-gray-400 px-2 py-4">RBAC enabled</div>
    </aside>
  );
}
