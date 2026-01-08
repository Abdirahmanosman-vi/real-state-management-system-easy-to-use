import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { resolveImage } from "../utils/image";

export default function PublicProperties() {
  const { user } = useAuth();
  const nav = useNavigate();

  const [rows, setRows] = useState([]);
  const [q, setQ] = useState("");
  const [location, setLocation] = useState("");
  const [type, setType] = useState("");
  const [dealOnly, setDealOnly] = useState(false);
  const [status, setStatus] = useState("Available");

  async function load() {
    const { data } = await api.get("/api/properties/public", {
      params: { q, location, type, status, dealOnly },
    });
    setRows(data);
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="text-xl font-semibold">Real Estate</div>
          <div className="flex items-center gap-3">
            <Link to="/deals" className="text-sm text-gray-700 hover:underline">
              Deals
            </Link>
            {user ? (
              <Link
                to="/app/dashboard"
                className="text-sm text-blue-600 hover:underline"
              >
                Dashboard
              </Link>
            ) : (
              <Link
                to="/login"
                className="text-sm text-blue-600 hover:underline"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-4">
        {/* Filters */}
        <div className="bg-white shadow-card rounded-2xl p-4">
          <div className="grid md:grid-cols-5 gap-3">
            <input
              className="border rounded-xl px-3 py-2"
              placeholder="Search..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <input
              className="border rounded-xl px-3 py-2"
              placeholder="Location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
            <select
              className="border rounded-xl px-3 py-2"
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              <option value="">Any type</option>
              <option value="House">House</option>
              <option value="Apartment">Apartment</option>
            </select>
            <select
              className="border rounded-xl px-3 py-2"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">Any status</option>
              <option value="Available">Available</option>
              <option value="Rented">Rented</option>
              <option value="Sold">Sold</option>
            </select>
            <label className="flex items-center gap-2 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={dealOnly}
                onChange={(e) => setDealOnly(e.target.checked)}
              />
              Deal only
            </label>
          </div>
          <div className="mt-3 flex gap-2">
            <button
              onClick={load}
              className="bg-blue-600 text-white rounded-xl px-4 py-2 hover:bg-blue-700 transition"
            >
              Apply
            </button>
            <button
              onClick={() => {
                setQ("");
                setLocation("");
                setType("");
                setDealOnly(false);
                setStatus("Available");
                setTimeout(load, 0);
              }}
              className="border rounded-xl px-4 py-2 hover:bg-gray-50"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Property Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
          {rows.map((p) => {
            const image = p.image || p.image_path;

            return (
              <div
                key={p.id}
                className="bg-white shadow-card rounded-2xl overflow-hidden hover:shadow-lg transition"
              >
                {/* 🔥 IMAGE FIX */}
                <div className="relative h-44 bg-gray-100 overflow-hidden">
                  {image ? (
                    <img
                      src={resolveImage(image)}
                      alt={p.title}
                      className="absolute inset-0 w-full h-full object-cover"
                      loading="eager"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                      No image
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <div className="text-sm text-gray-500">{p.location}</div>
                  <div className="text-lg font-semibold">{p.title}</div>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="text-sm text-gray-700">{p.type}</div>
                    <div className="text-sm font-semibold">
                      ${Number(p.price).toFixed(2)}
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Link
                      to={`/property/${p.id}`}
                      className="flex-1 text-center border rounded-xl py-2 hover:bg-gray-50"
                    >
                      Details
                    </Link>
                    <button
                      onClick={() => {
                        if (!user)
                          return nav("/login", {
                            state: { from: `/property/${p.id}` },
                          });
                        nav(`/property/${p.id}`);
                      }}
                      className="flex-1 text-center bg-blue-600 text-white rounded-xl py-2 hover:bg-blue-700"
                    >
                      Proceed
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {rows.length === 0 && (
            <div className="text-gray-600 mt-6">No properties found.</div>
          )}
        </div>
      </div>
    </div>
  );
}
