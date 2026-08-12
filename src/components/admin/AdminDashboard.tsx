import React, { useState } from "react";
import { VehicleModel } from "../../types";

interface AdminDashboardProps {
  vehicles: VehicleModel[];
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ vehicles }) => {
  const [selectedSubTab, setSelectedSubTab] = useState<"overview" | "inventory" | "bookings" | "broadcast">("overview");
  const [broadcastMessage, setBroadcastMessage] = useState("");
  const [broadcastSent, setBroadcastSent] = useState(false);

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastMessage.trim()) return;
    setBroadcastSent(true);
    setTimeout(() => {
      setBroadcastMessage("");
      setBroadcastSent(false);
    }, 2500);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2 text-cyan-400 font-extrabold text-xs uppercase tracking-widest mb-1">
            <span>AQENIX GLOBAL OPERATIONS CENTER</span>
          </div>
          <h2 className="text-2xl font-black text-white">Admin Management Portal</h2>
          <p className="text-xs text-white/60">Inventory allocation, pricing controls, VIP bookings, and revenue analytics.</p>
        </div>

        {/* Sub Navigation */}
        <div className="flex bg-black/30 p-1.5 rounded-2xl border border-white/10 text-xs font-bold">
          <button
            onClick={() => setSelectedSubTab("overview")}
            className={`px-4 py-2 rounded-xl transition ${selectedSubTab === "overview" ? "bg-cyan-500 text-slate-950 font-extrabold shadow-md shadow-cyan-500/20" : "text-white/60 hover:text-white"}`}
          >
            Analytics Overview
          </button>
          <button
            onClick={() => setSelectedSubTab("inventory")}
            className={`px-4 py-2 rounded-xl transition ${selectedSubTab === "inventory" ? "bg-cyan-500 text-slate-950 font-extrabold shadow-md shadow-cyan-500/20" : "text-white/60 hover:text-white"}`}
          >
            Vehicle Inventory
          </button>
          <button
            onClick={() => setSelectedSubTab("broadcast")}
            className={`px-4 py-2 rounded-xl transition ${selectedSubTab === "broadcast" ? "bg-cyan-500 text-slate-950 font-extrabold shadow-md shadow-cyan-500/20" : "text-white/60 hover:text-white"}`}
          >
            Notification Center
          </button>
        </div>
      </div>

      {/* OVERVIEW METRICS */}
      {selectedSubTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white/5 backdrop-blur-2xl border border-white/10 p-6 rounded-3xl space-y-1 shadow-xl">
              <span className="text-[10px] text-white/50 font-extrabold uppercase">Total YTD Revenue</span>
              <div className="text-2xl font-black text-white font-mono">$48,250,000</div>
              <span className="text-[10px] text-cyan-300 font-bold">+18.4% vs last quarter</span>
            </div>

            <div className="bg-white/5 backdrop-blur-2xl border border-white/10 p-6 rounded-3xl space-y-1 shadow-xl">
              <span className="text-[10px] text-white/50 font-extrabold uppercase">Confirmed Reservations</span>
              <div className="text-2xl font-black text-cyan-300 font-mono">142</div>
              <span className="text-[10px] text-white/60">38 Apex GTs in production</span>
            </div>

            <div className="bg-white/5 backdrop-blur-2xl border border-white/10 p-6 rounded-3xl space-y-1 shadow-xl">
              <span className="text-[10px] text-white/50 font-extrabold uppercase">VIP Test Drives Booked</span>
              <div className="text-2xl font-black text-amber-300 font-mono">89</div>
              <span className="text-[10px] text-white/60">Across 6 global showrooms</span>
            </div>

            <div className="bg-white/5 backdrop-blur-2xl border border-white/10 p-6 rounded-3xl space-y-1 shadow-xl">
              <span className="text-[10px] text-white/50 font-extrabold uppercase">Active Member Base</span>
              <div className="text-2xl font-black text-emerald-300 font-mono">3,820</div>
              <span className="text-[10px] text-white/60">Black Diamond Elite Tier</span>
            </div>
          </div>

          {/* Revenue Chart Visualization Simulation */}
          <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 space-y-4 shadow-xl">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Global Monthly Revenue Trajectory</h3>
            <div className="h-48 w-full bg-black/30 rounded-2xl border border-white/10 p-4 flex items-end justify-between space-x-3">
              {[
                { month: "Jan", val: 65 },
                { month: "Feb", val: 80 },
                { month: "Mar", val: 72 },
                { month: "Apr", val: 95 },
                { month: "May", val: 110 },
                { month: "Jun", val: 125 },
                { month: "Jul", val: 140 },
                { month: "Aug", val: 165 },
              ].map((bar, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-2">
                  <div
                    className="w-full bg-gradient-to-t from-cyan-600 to-cyan-400 rounded-t-lg transition-all shadow-md shadow-cyan-500/20"
                    style={{ height: `${(bar.val / 165) * 100}%` }}
                  />
                  <span className="text-[10px] text-white/50 font-mono">{bar.month}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* INVENTORY TABLE */}
      {selectedSubTab === "inventory" && (
        <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 overflow-x-auto space-y-4 shadow-xl">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Catalogue Stock & Allocation Control</h3>

          <table className="w-full text-xs text-left font-mono">
            <thead className="bg-black/40 text-white/60 uppercase text-[10px] border-b border-white/10">
              <tr>
                <th className="p-3">Vehicle Name</th>
                <th className="p-3">Brand</th>
                <th className="p-3">Base Price</th>
                <th className="p-3">Horsepower</th>
                <th className="p-3">Delivery Lead</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {vehicles.map((v) => (
                <tr key={v.id} className="hover:bg-white/5 transition">
                  <td className="p-3 font-bold text-white">{v.name}</td>
                  <td className="p-3 text-cyan-300">{v.brand}</td>
                  <td className="p-3 text-emerald-300">${v.price.toLocaleString()}</td>
                  <td className="p-3 text-white/80">{v.specs.horsepower} HP</td>
                  <td className="p-3 text-white/60">{v.deliveryWeeks} Weeks</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[10px] border border-cyan-400/40">
                      ALLOCATION ACTIVE
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* NOTIFICATION CENTER */}
      {selectedSubTab === "broadcast" && (
        <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 max-w-2xl mx-auto space-y-4 shadow-xl">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Broadcast VIP Announcement</h3>
          <p className="text-xs text-white/60">Push high-priority news, track event invitations, or allocation alerts to all Black Diamond members.</p>

          <form onSubmit={handleSendBroadcast} className="space-y-4">
            <textarea
              rows={4}
              value={broadcastMessage}
              onChange={(e) => setBroadcastMessage(e.target.value)}
              placeholder="Enter executive notification broadcast text..."
              className="w-full p-4 rounded-2xl bg-black/30 border border-white/10 text-xs text-white placeholder-white/40 focus:outline-none focus:border-cyan-400"
            />
            <button type="submit" className="w-full py-3.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs uppercase shadow-md shadow-cyan-500/20 transition">
              Send Global Broadcast
            </button>
            {broadcastSent && (
              <div className="p-3 bg-cyan-500/20 border border-cyan-400 text-cyan-300 text-xs rounded-xl text-center font-bold">
                Broadcast sent to 3,820 active member devices!
              </div>
            )}
          </form>
        </div>
      )}
    </div>
  );
};
