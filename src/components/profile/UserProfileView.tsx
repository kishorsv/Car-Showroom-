import React, { useState } from "react";
import { UserProfile, SavedBuild, Booking, Order } from "../../types";
import { DriverJourneySection } from "./DriverJourneySection";

interface UserProfileViewProps {
  user: UserProfile;
  onUpdateProfile: (updated: Partial<UserProfile>) => void;
  onLaunchBuild: (build: SavedBuild) => void;
}

export const UserProfileView: React.FC<UserProfileViewProps> = ({
  user,
  onUpdateProfile,
  onLaunchBuild,
}) => {
  const [activeTab, setActiveTab] = useState<
    "journey" | "card" | "garage" | "orders" | "alerts" | "license" | "security"
  >("journey");
  const [isUploadingLicense, setIsUploadingLicense] = useState<boolean>(false);

  const handleLicenseUploadSimulation = () => {
    setIsUploadingLicense(true);
    setTimeout(() => {
      onUpdateProfile({
        drivingLicense: {
          uploaded: true,
          licenseNumber: "DL-VERIFIED-2026-X99",
          expiryDate: "2030-01-01",
          previewUrl: "https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=600&q=80",
        },
      });
      setIsUploadingLicense(false);
    }, 1500);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Profile Header */}
      <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 md:p-8 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center space-x-5">
          <div className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-cyan-400 shadow-xl">
            <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-2xl font-black text-white">{user.name}</h2>
              <span className="px-3 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/50 text-cyan-300 font-extrabold text-[10px] uppercase">
                {user.membershipLevel}
              </span>
            </div>
            <p className="text-xs text-white/60 mt-0.5">{user.email} • {user.address.city}, {user.address.country}</p>
          </div>
        </div>

        <div className="flex items-center space-x-4 bg-black/30 p-4 rounded-2xl border border-white/10 text-center font-mono">
          <div>
            <span className="block text-[9px] text-white/40 uppercase">Driver Level</span>
            <span className="text-lg font-bold text-emerald-400">LVL 4</span>
          </div>
          <div className="w-px h-8 bg-white/10" />
          <div>
            <span className="block text-[9px] text-white/40 uppercase">Aurex Credits</span>
            <span className="text-lg font-bold text-amber-300">${user.creditsBalance.toLocaleString()}</span>
          </div>
          <div className="w-px h-8 bg-white/10" />
          <div>
            <span className="block text-[9px] text-white/40 uppercase">Reward Points</span>
            <span className="text-lg font-bold text-cyan-300">{user.rewardPoints.toLocaleString()} PTS</span>
          </div>
        </div>
      </div>

      {/* Profile Sub Nav */}
      <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-none bg-white/5 backdrop-blur-2xl border border-white/10 p-2 rounded-2xl">
        {[
          { id: "journey", label: "🏎️ Driver Journey & Badges" },
          { id: "card", label: "Digital Membership Card" },
          { id: "garage", label: `Saved Garage (${user.savedBuilds.length})` },
          { id: "orders", label: `Orders & Bookings (${user.orderHistory.length})` },
          { id: "alerts", label: `Price Alerts (${user.priceAlerts?.length || 0})` },
          { id: "license", label: "Driver's License & ID" },
          { id: "security", label: "Security & Sessions" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id as any)}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
              activeTab === t.id ? "bg-cyan-500 text-slate-950 font-extrabold shadow-lg shadow-cyan-500/20" : "text-white/60 hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 0: DRIVER JOURNEY ACHIEVEMENTS */}
      {activeTab === "journey" && (
        <DriverJourneySection user={user} onUpdateProfile={onUpdateProfile} />
      )}

      {/* TAB 1: DIGITAL MEMBERSHIP CARD */}
      {activeTab === "card" && (
        <div className="max-w-xl mx-auto space-y-6">
          <div className="relative w-full h-64 rounded-3xl p-6 bg-gradient-to-tr from-slate-950 via-slate-900 to-cyan-950/80 border border-white/10 shadow-2xl flex flex-col justify-between overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="flex justify-between items-start z-10">
              <div>
                <span className="text-[10px] font-extrabold tracking-widest text-cyan-400 uppercase">AUREX VIP BLACK DIAMOND</span>
                <h3 className="text-lg font-black text-white mt-0.5">EXECUTIVE MEMBER</h3>
              </div>
              <span className="text-xs font-mono font-bold text-white/50">{user.digitalCardId}</span>
            </div>

            <div className="flex justify-between items-end z-10 font-mono">
              <div>
                <span className="block text-[9px] text-white/40 uppercase">Card Holder</span>
                <span className="text-sm font-bold text-white uppercase tracking-wider">{user.name}</span>
              </div>
              <div className="bg-white p-2 rounded-xl">
                <div className="w-12 h-12 border border-slate-950 flex items-center justify-center font-bold text-[8px] text-slate-950">
                  [VIP QR]
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SAVED GARAGE */}
      {activeTab === "garage" && (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-white">Your Saved Build Garage</h3>
          {user.savedBuilds.length === 0 ? (
            <div className="p-8 bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl text-center text-xs text-white/60">
              No builds saved yet. Customize a vehicle in the 3D Configurator and save it here.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {user.savedBuilds.map((build) => (
                <div key={build.id} className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] text-cyan-400 font-bold uppercase">{build.vehicleName}</span>
                      <h4 className="text-base font-bold text-white">{build.name}</h4>
                      <p className="text-xs text-white/60 mt-0.5">Created: {build.createdAt}</p>
                    </div>
                    <span className="font-mono text-sm font-bold text-cyan-300">${build.totalPrice.toLocaleString()}</span>
                  </div>

                  <div className="flex space-x-2 pt-2">
                    <button
                      onClick={() => onLaunchBuild(build)}
                      className="flex-1 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs uppercase shadow-md shadow-cyan-500/20 transition"
                    >
                      Open in 3D Studio
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: ORDERS & BOOKINGS */}
      {activeTab === "orders" && (
        <div className="space-y-6">
          <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 space-y-4">
            <h3 className="text-base font-bold text-white">Active Vehicle Orders</h3>
            {user.orderHistory.map((order) => (
              <div key={order.id} className="bg-black/30 p-4 rounded-2xl border border-white/10 flex justify-between items-center text-xs">
                <div>
                  <span className="text-cyan-400 font-mono font-bold">{order.id}</span>
                  <h4 className="font-bold text-white text-sm">{order.vehicleName}</h4>
                  <p className="text-white/60 text-[11px]">{order.configSummary}</p>
                </div>
                <div className="text-right font-mono">
                  <span className="px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/50 text-cyan-300 font-bold text-[10px] uppercase">
                    {order.status}
                  </span>
                  <p className="text-white/60 text-[11px] mt-1">Est. Delivery: {order.estimatedDeliveryDate}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 space-y-4">
            <h3 className="text-base font-bold text-white">Confirmed Test Drive Bookings</h3>
            {user.bookings.map((booking) => (
              <div key={booking.id} className="bg-black/30 p-4 rounded-2xl border border-white/10 flex justify-between items-center text-xs">
                <div>
                  <span className="text-cyan-400 font-mono font-bold">{booking.id}</span>
                  <h4 className="font-bold text-white text-sm">{booking.vehicleName}</h4>
                  <p className="text-white/60 text-[11px]">{booking.dealerLocation} • {booking.date} @ {booking.timeSlot}</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/50 text-cyan-300 font-bold text-[10px] uppercase">
                  {booking.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: PRICE ALERTS */}
      {activeTab === "alerts" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold text-white">Active Price Alert Subscriptions</h3>
            <span className="text-xs text-cyan-300 font-mono">
              {user.priceAlerts?.length || 0} Vehicle Alerts Monitored
            </span>
          </div>

          {!user.priceAlerts || user.priceAlerts.length === 0 ? (
            <div className="p-8 bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl text-center text-xs text-white/60">
              No price alerts set. Explore the Executive Catalogue and click "Notify Me on Price Change" on any model.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {user.priceAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-5 space-y-3 flex justify-between items-center"
                >
                  <div className="space-y-1">
                    <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider">
                      ALERT ID: {alert.id}
                    </span>
                    <h4 className="text-base font-bold text-white">{alert.vehicleName}</h4>
                    <p className="text-xs text-white/60 font-mono">
                      Target MSRP: <span className="text-cyan-300 font-bold">${alert.targetPrice.toLocaleString()}</span>
                    </p>
                    <p className="text-[10px] text-white/40">
                      Channel: {alert.channel} • Set on {alert.subscribedAt}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      const updated = user.priceAlerts?.filter((a) => a.id !== alert.id);
                      onUpdateProfile({ priceAlerts: updated });
                    }}
                    className="p-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-bold transition"
                    title="Remove Alert"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: DRIVING LICENSE */}
      {activeTab === "license" && (
        <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 md:p-8 shadow-xl max-w-xl mx-auto text-center space-y-6">
          <div>
            <h3 className="text-lg font-bold text-white">Driver's License Verification</h3>
            <p className="text-xs text-white/60 mt-1">
              Required prior to VIP track sessions and high-speed test drives.
            </p>
          </div>

          {user.drivingLicense.uploaded ? (
            <div className="bg-black/30 p-6 rounded-2xl border border-cyan-400/40 space-y-3">
              <div className="inline-flex items-center space-x-1.5 px-3 py-1 bg-cyan-500/20 border border-cyan-400 text-cyan-300 rounded-full text-xs font-bold">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>VERIFIED DRIVING LICENSE</span>
              </div>
              <p className="text-xs font-mono text-white/80">License #: {user.drivingLicense.licenseNumber}</p>
              <p className="text-[10px] text-white/40">Expires: {user.drivingLicense.expiryDate}</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-8 border-2 border-dashed border-white/20 rounded-2xl bg-black/30 hover:border-white/40 transition cursor-pointer">
                <p className="text-xs text-white/60">Click or drag & drop driver's license photo here</p>
              </div>
              <button
                onClick={handleLicenseUploadSimulation}
                disabled={isUploadingLicense}
                className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs uppercase shadow-md shadow-cyan-500/20 transition disabled:opacity-50"
              >
                {isUploadingLicense ? "Verifying License Documents..." : "Upload & Verify License"}
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: SECURITY & SESSIONS */}
      {activeTab === "security" && (
        <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 space-y-4">
          <h3 className="text-base font-bold text-white">Active Device Sessions</h3>
          {user.activeSessions.map((session) => (
            <div key={session.id} className="bg-black/30 p-4 rounded-2xl border border-white/10 flex justify-between items-center text-xs">
              <div>
                <h4 className="font-bold text-white">{session.deviceName}</h4>
                <p className="text-white/60 text-[11px]">{session.location} • Last active: {session.lastActive}</p>
              </div>
              {session.isCurrent ? (
                <span className="text-cyan-300 font-bold text-[10px] uppercase">Current Device</span>
              ) : (
                <button className="text-cyan-400 hover:underline text-[10px]">Revoke</button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
