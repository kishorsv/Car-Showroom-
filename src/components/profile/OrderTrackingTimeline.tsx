import React, { useState } from "react";
import { Order, UserProfile } from "../../types";

interface OrderTrackingTimelineProps {
  orders: Order[];
  onUpdateOrder?: (updatedOrders: Order[]) => void;
}

export interface TrackingStage {
  id: string;
  name: string;
  shortLabel: string;
  icon: string;
  description: string;
  subMilestones: string[];
}

export const TRACKING_STAGES: TrackingStage[] = [
  {
    id: "Reservation Confirmed",
    name: "Reservation Confirmed",
    shortLabel: "Reservation",
    icon: "📝",
    description: "Order placed, deposit processed, and factory production slot assigned.",
    subMilestones: [
      "Deposit Payment Received & Verified",
      "Bespoke Build Specs Sent to Plant",
      "Factory Assembly Slot Reserved"
    ]
  },
  {
    id: "In Production",
    name: "In Production",
    shortLabel: "Production",
    icon: "🏭",
    description: "Vehicle chassis assembly, specialized paint application, and interior craftsmanship.",
    subMilestones: [
      "Carbon / Aluminum Frame Welded",
      "BMW Individual Paint Shop Coating",
      "Powertrain & Battery Vault Integration",
      "Hand-Stitched Leather Interior Fitted"
    ]
  },
  {
    id: "Quality Check",
    name: "Quality Check",
    shortLabel: "Quality Audit",
    icon: "🔍",
    description: "Comprehensive 150-point robotic inspection, laser gap audit, and track dyno testing.",
    subMilestones: [
      "Laser Frame & Panel Alignment",
      "High-Speed Dyno Calibration",
      "Water-Tight Acoustic Chamber Audit",
      "Final Ceramic Paint Protection Seal"
    ]
  },
  {
    id: "In Transit",
    name: "In Transit",
    shortLabel: "Shipping",
    icon: "🚢",
    description: "En route via enclosed covered carrier / ocean vessel to regional delivery hub.",
    subMilestones: [
      "Loaded onto Enclosed Transporter",
      "Port Clearance & Customs Verified",
      "In Transit to Regional Logistics Hub",
      "Final Pre-Delivery Inspection (PDI)"
    ]
  },
  {
    id: "Delivered",
    name: "Delivered & Handover",
    shortLabel: "Handover",
    icon: "🏁",
    description: "White-glove delivery ceremony at flagship dealership or client residence.",
    subMilestones: [
      "Vehicle Arrival at Flagship Showroom",
      "VIP Key Ceremony Preparation",
      "Digital iDrive Profile Syncing",
      "Keys & Certificate Handed Over"
    ]
  }
];

export const OrderTrackingTimeline: React.FC<OrderTrackingTimelineProps> = ({
  orders,
  onUpdateOrder
}) => {
  const [selectedOrderId, setSelectedOrderId] = useState<string>(orders[0]?.id || "");
  const [isGpsModalOpen, setIsGpsModalOpen] = useState(false);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [contactMessage, setContactMessage] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const activeOrder = orders.find((o) => o.id === selectedOrderId) || orders[0];

  if (!activeOrder) {
    return (
      <div className="p-8 bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl text-center text-xs text-white/60">
        No active orders found. Configure and reserve a vehicle to view its production & delivery timeline.
      </div>
    );
  }

  // Determine current stage index (0 to 4)
  const getStageIndex = (statusStr: string) => {
    switch (statusStr) {
      case "Reservation Confirmed":
        return 0;
      case "In Production":
        return 1;
      case "Quality Check":
        return 2;
      case "In Transit":
        return 3;
      case "Delivered":
        return 4;
      default:
        return 1;
    }
  };

  const currentStageIndex = getStageIndex(activeOrder.status);
  const progressPercent = Math.round(((currentStageIndex + 1) / TRACKING_STAGES.length) * 100);

  // Advance order status for testing/demo
  const handleAdvanceStatus = () => {
    const nextIndex = (currentStageIndex + 1) % TRACKING_STAGES.length;
    const nextStatus = TRACKING_STAGES[nextIndex].id as Order["status"];

    const updated = orders.map((o) =>
      o.id === activeOrder.id ? { ...o, status: nextStatus } : o
    );

    if (onUpdateOrder) {
      onUpdateOrder(updated);
    }
    showToast(`Order status updated to: ${nextStatus}`);
  };

  const handleSendConciergeMsg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactMessage.trim()) return;
    setIsContactModalOpen(false);
    setContactMessage("");
    showToast("📬 Message sent to Client Advisor Marcus Vance. Expected response within 30 minutes.");
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-gradient-to-r from-cyan-600 to-blue-600 text-white px-5 py-3 rounded-2xl shadow-2xl border border-cyan-300/40 text-xs font-bold font-mono animate-bounce flex items-center space-x-2">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Order Selection Tabs (if multiple orders exist) */}
      {orders.length > 1 && (
        <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-none bg-white/5 backdrop-blur-2xl border border-white/10 p-2 rounded-2xl">
          {orders.map((ord) => (
            <button
              key={ord.id}
              onClick={() => setSelectedOrderId(ord.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-mono font-bold whitespace-nowrap transition border ${
                selectedOrderId === ord.id
                  ? "bg-cyan-500 border-cyan-400 text-slate-950 font-extrabold shadow-lg shadow-cyan-500/20"
                  : "bg-black/30 border-white/10 text-white/60 hover:text-white"
              }`}
            >
              <span className="opacity-75">{ord.id}:</span> {ord.vehicleName}
            </button>
          ))}
        </div>
      )}

      {/* Active Order Summary Header Card */}
      <div className="relative bg-gradient-to-r from-slate-950 via-blue-950/60 to-slate-950 border border-cyan-500/30 rounded-3xl p-6 md:p-8 shadow-2xl overflow-hidden space-y-6">
        <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-1 max-w-xl">
            <div className="flex items-center space-x-3">
              <span className="px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/50 text-cyan-300 font-mono text-[10px] uppercase font-bold tracking-widest">
                ORDER ID: {activeOrder.id}
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 font-mono text-[10px] uppercase font-bold">
                {activeOrder.status}
              </span>
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight uppercase mt-1">
              {activeOrder.vehicleName}
            </h2>
            <p className="text-xs text-white/70 leading-relaxed font-mono">
              {activeOrder.configSummary}
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="flex flex-wrap items-center gap-3 font-mono">
            <div className="bg-black/50 border border-white/10 px-4 py-2.5 rounded-2xl text-center">
              <span className="block text-[9px] text-white/40 uppercase">Total MSRP</span>
              <span className="text-sm font-bold text-cyan-300">${activeOrder.totalPrice.toLocaleString()}</span>
            </div>
            <div className="bg-black/50 border border-white/10 px-4 py-2.5 rounded-2xl text-center">
              <span className="block text-[9px] text-white/40 uppercase">Deposit Paid</span>
              <span className="text-sm font-bold text-emerald-400">${activeOrder.depositPaid.toLocaleString()}</span>
            </div>
            <div className="bg-black/50 border border-white/10 px-4 py-2.5 rounded-2xl text-center">
              <span className="block text-[9px] text-white/40 uppercase">Est. Delivery</span>
              <span className="text-sm font-bold text-amber-300">{activeOrder.estimatedDeliveryDate}</span>
            </div>
          </div>
        </div>

        {/* Total Overall Progress Bar */}
        <div className="relative z-10 space-y-2 pt-2 border-t border-white/10 font-mono">
          <div className="flex justify-between text-xs">
            <span className="text-white/60">Production & Fulfilment Completion</span>
            <span className="text-cyan-300 font-bold">{progressPercent}% Completed</span>
          </div>
          <div className="w-full h-3 bg-black/60 rounded-full overflow-hidden border border-white/10 p-0.5">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 via-blue-500 to-emerald-400 rounded-full transition-all duration-700 shadow-lg shadow-cyan-500/30"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* VISUAL ORDER TRACKING TIMELINE STAGES */}
      <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 md:p-8 space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h3 className="text-lg font-black text-white uppercase tracking-wider flex items-center space-x-2">
              <span>📍 Visual Production & Shipping Timeline</span>
            </h3>
            <p className="text-xs text-white/60 mt-0.5">
              Real-time telemetry and milestone tracking direct from the BMW manufacturing plant and logistics carrier.
            </p>
          </div>

          {/* Quick Action Control Buttons */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            {activeOrder.status === "In Transit" && (
              <button
                onClick={() => setIsGpsModalOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-cyan-500/20 border border-cyan-400/50 hover:bg-cyan-500/30 text-cyan-300 font-bold transition flex items-center space-x-1.5"
              >
                <span>🌐 Track Live GPS Vessel</span>
              </button>
            )}
            <button
              onClick={() => setIsContactModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold transition flex items-center space-x-1.5"
            >
              <span>👤 Contact Client Advisor</span>
            </button>
            <button
              onClick={handleAdvanceStatus}
              className="px-3.5 py-2 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300 font-bold hover:bg-amber-500/30 transition flex items-center space-x-1"
              title="Demo helper: Cycle order status"
            >
              <span>⚡ Advance Stage</span>
            </button>
          </div>
        </div>

        {/* Timeline Horizontal / Vertical Stepper */}
        <div className="relative py-4">
          {/* Connecting Line (Desktop) */}
          <div className="hidden md:block absolute top-1/2 left-8 right-8 h-1 bg-white/10 -translate-y-1/2 z-0">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-700"
              style={{
                width: `${(currentStageIndex / (TRACKING_STAGES.length - 1)) * 100}%`
              }}
            />
          </div>

          {/* Stepper Nodes Grid */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 relative z-10">
            {TRACKING_STAGES.map((stage, idx) => {
              const isCompleted = idx < currentStageIndex;
              const isCurrent = idx === currentStageIndex;
              const isUpcoming = idx > currentStageIndex;

              return (
                <div
                  key={stage.id}
                  className={`flex md:flex-col items-center md:text-center p-4 md:p-3 rounded-2xl transition border ${
                    isCurrent
                      ? "bg-slate-900/90 border-cyan-400/60 shadow-xl shadow-cyan-500/20 ring-1 ring-cyan-400/40"
                      : isCompleted
                      ? "bg-black/40 border-emerald-500/30 text-emerald-300/80"
                      : "bg-black/20 border-white/5 opacity-50"
                  }`}
                >
                  {/* Circle Indicator Badge */}
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition-transform duration-300 shrink-0 ${
                      isCompleted
                        ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                        : isCurrent
                        ? "bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/40 animate-pulse scale-110"
                        : "bg-slate-900 border border-white/20 text-white/40"
                    }`}
                  >
                    {isCompleted ? "✓" : stage.icon}
                  </div>

                  {/* Text Details */}
                  <div className="ml-4 md:ml-0 md:mt-3 space-y-1">
                    <span
                      className={`block font-mono text-[10px] uppercase font-bold ${
                        isCurrent
                          ? "text-cyan-300"
                          : isCompleted
                          ? "text-emerald-400"
                          : "text-white/40"
                      }`}
                    >
                      Stage 0{idx + 1}
                    </span>
                    <h4 className="font-bold text-xs text-white leading-tight">
                      {stage.shortLabel}
                    </h4>
                    <span className="block text-[9px] font-mono text-white/50">
                      {isCompleted
                        ? "Completed"
                        : isCurrent
                        ? "IN PROGRESS"
                        : "Upcoming"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ACTIVE STAGE DETAILED MILESTONE PANEL */}
        <div className="bg-black/40 border border-cyan-500/30 rounded-2xl p-6 space-y-4">
          <div className="flex justify-between items-center border-b border-white/10 pb-3">
            <div>
              <span className="text-[10px] font-mono text-cyan-400 uppercase font-bold tracking-widest block">
                CURRENT MILESTONE DETAILS
              </span>
              <h4 className="text-lg font-bold text-white flex items-center space-x-2">
                <span>{TRACKING_STAGES[currentStageIndex].icon}</span>
                <span>{TRACKING_STAGES[currentStageIndex].name}</span>
              </h4>
            </div>
            <span className="px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 font-mono text-xs font-bold">
              Tracking #: {activeOrder.trackingNumber}
            </span>
          </div>

          <p className="text-xs text-white/80 leading-relaxed font-sans">
            {TRACKING_STAGES[currentStageIndex].description}
          </p>

          {/* Sub-Milestones Checklist */}
          <div className="space-y-2 pt-2">
            <span className="block text-[10px] font-mono text-white/50 uppercase">
              Factory Verification Checklist
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-xs">
              {TRACKING_STAGES[currentStageIndex].subMilestones.map((ms, i) => (
                <div
                  key={i}
                  className="bg-white/5 p-2.5 rounded-xl border border-white/10 flex items-center space-x-2 text-white/80"
                >
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span>{ms}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Order Details & Invoice Footer */}
        <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-mono">
          <div className="text-white/60">
            Order Date: <span className="text-white font-bold">{activeOrder.orderDate}</span> • Dealership: <span className="text-white font-bold">BMW Beverly Hills Flagship</span>
          </div>
          <a
            href={activeOrder.invoiceUrl}
            onClick={(e) => {
              e.preventDefault();
              showToast(`📄 Downloading official BMW invoice for ${activeOrder.id}...`);
            }}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold transition flex items-center space-x-2"
          >
            <span>📄 Download Official Spec Sheet & Invoice</span>
          </a>
        </div>
      </div>

      {/* GPS Carrier Telemetry Modal */}
      {isGpsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-2xl p-4">
          <div className="bg-slate-950 border border-cyan-400/40 rounded-3xl p-6 md:p-8 max-w-xl w-full space-y-6 shadow-2xl relative font-mono text-xs">
            <button
              onClick={() => setIsGpsModalOpen(false)}
              className="absolute top-6 right-6 text-white/50 hover:text-white text-lg font-bold"
            >
              ✕
            </button>

            <div>
              <span className="px-2.5 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] uppercase font-bold">
                LIVE TELEMATICS FEED
              </span>
              <h3 className="text-xl font-black text-white uppercase mt-1">
                Covered Carrier GPS Telemetry
              </h3>
              <p className="text-white/60 text-[11px]">
                Active satellite tracking link for transport container #{activeOrder.trackingNumber}.
              </p>
            </div>

            {/* Simulated Live Satellite Map Display */}
            <div className="relative h-48 bg-slate-900 border border-white/10 rounded-2xl overflow-hidden p-4 flex flex-col justify-between">
              <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px] opacity-20 pointer-events-none" />

              <div className="flex justify-between items-start z-10 text-[10px]">
                <span className="text-emerald-400 font-bold flex items-center space-x-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
                  <span>SATELLITE LOCK ACTIVE</span>
                </span>
                <span className="text-white/60">Speed: 62 mph (100 km/h)</span>
              </div>

              {/* Waypoint graphic */}
              <div className="relative z-10 my-auto space-y-2">
                <div className="flex justify-between text-[10px] text-white/70">
                  <span>Bremerhaven Port, DE</span>
                  <span className="text-cyan-300 font-bold">Current: Pacific Route</span>
                  <span>Port of Long Beach, CA</span>
                </div>
                <div className="w-full h-2 bg-black/60 rounded-full overflow-hidden border border-white/10 relative">
                  <div className="h-full bg-cyan-400 w-3/4 rounded-full" />
                </div>
              </div>

              <div className="flex justify-between items-end z-10 text-[10px] text-white/60">
                <span>Lat: 33.7701° N, Lon: 118.1937° W</span>
                <span className="text-amber-300 font-bold">ETA: 3 Days</span>
              </div>
            </div>

            <button
              onClick={() => setIsGpsModalOpen(false)}
              className="w-full py-3 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black uppercase shadow-lg shadow-cyan-500/30 transition"
            >
              Close Telematics Monitor
            </button>
          </div>
        </div>
      )}

      {/* Contact Concierge Modal */}
      {isContactModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-2xl p-4">
          <div className="bg-slate-950 border border-cyan-400/40 rounded-3xl p-6 md:p-8 max-w-lg w-full space-y-5 shadow-2xl relative">
            <button
              onClick={() => setIsContactModalOpen(false)}
              className="absolute top-6 right-6 text-white/50 hover:text-white text-lg font-bold"
            >
              ✕
            </button>

            <div className="space-y-1">
              <span className="px-2.5 py-1 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-[10px] uppercase font-bold">
                BMW EXCELLENCE CLUB CONCIERGE
              </span>
              <h3 className="text-xl font-black text-white uppercase tracking-tight">
                Contact Client Advisor
              </h3>
              <p className="text-xs text-white/70">
                Direct channel to your personal advisor <strong className="text-white">Marcus Vance</strong> at BMW Beverly Hills Flagship.
              </p>
            </div>

            <form onSubmit={handleSendConciergeMsg} className="space-y-4 text-xs font-mono">
              <div className="p-3 bg-white/5 rounded-2xl border border-white/10 space-y-1">
                <span className="block text-[10px] text-white/40 uppercase">Assigned Order</span>
                <p className="text-cyan-300 font-bold">{activeOrder.id} - {activeOrder.vehicleName}</p>
              </div>

              <div className="space-y-1">
                <label className="text-white/80 font-bold block">Inquiry / Request Details:</label>
                <textarea
                  rows={4}
                  placeholder="e.g., Please confirm white-glove transport time or ceramic coating specifications..."
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-black/50 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-cyan-400"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/30 transition"
              >
                📬 Send Priority Message to Advisor
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
