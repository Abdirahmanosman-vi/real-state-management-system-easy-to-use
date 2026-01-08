import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import PublicProperties from "./pages/PublicProperties";
import PublicDeals from "./pages/PublicDeals";
import PublicPropertyDetails from "./pages/PublicPropertyDetails";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Properties from "./pages/Properties";
import Owners from "./pages/Owners";
import Tenants from "./pages/Tenants";
import Deals from "./pages/Deals";
import Reports from "./pages/Reports";
import Complaints from "./pages/Complaints";
import Settings from "./pages/Settings";
import DashboardLayout from "./layouts/DashboardLayout";
import { RequireAuth, RequireRole } from "./components/Guards";

export default function App(){
  return (
    <Routes>
      <Route path="/" element={<PublicProperties />} />
      <Route path="/deals" element={<PublicDeals />} />
      <Route path="/property/:id" element={<PublicPropertyDetails />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/app/*" element={
        <RequireAuth>
          <DashboardLayout>
            <Routes>
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="properties" element={<RequireRole roles={["admin","owner"]}><Properties /></RequireRole>} />
              <Route path="owners" element={<RequireRole roles={["admin"]}><Owners /></RequireRole>} />
              <Route path="tenants" element={<RequireRole roles={["admin"]}><Tenants /></RequireRole>} />
              <Route path="deals" element={<RequireRole roles={["admin","owner"]}><Deals /></RequireRole>} />
              <Route path="reports" element={<RequireRole roles={["admin","owner"]}><Reports /></RequireRole>} />
              <Route path="complaints" element={<Complaints />} />
              <Route path="settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="dashboard" replace />} />
            </Routes>
          </DashboardLayout>
        </RequireAuth>
      } />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
