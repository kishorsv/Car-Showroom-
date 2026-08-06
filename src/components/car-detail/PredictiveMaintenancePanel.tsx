import React, { useState, useEffect } from "react";
import { VehicleModel } from "../../types";

interface PredictiveMaintenancePanelProps {
  vehicle: VehicleModel;
  onBookService?: (serviceType: string, dateStr: string) => void;
}

interface ComponentHealth {
  name: string;
  category: string;
  remainingLifePct: number;
  estimatedLifeKm: number;
  status: "Optimal" | "Attention Needed" | "Service Required Soon";
  aiNote: string;
}

interface AIReportData {
  overallHealthScore: number;
  nextServiceOdometerKm: number;
  daysUntilNextService: number;
  estimatedServiceMonth: string;
  components: ComponentHealth[];
  aiRecommendations: string[];
  costSavingsEstimatePct: number;
  projectedSavingsAmount: string;
}

export const PredictiveMaintenancePanel: React.FC<PredictiveMaintenancePanelProps> = ({
  vehicle,
  onBookService,
}) => {
  // Driving Profile State
  const [currentOdometerKm, setCurrentOdometerKm] = useState<number>(18500);
  const [annualKm, setAnnualKm] = useState<number>(15000);
  const [drivingStyle, setDrivingStyle] = useState<string>("Spirited Highway");
  const [environmentCondition, setEnvironmentCondition] = useState<string>("Moderate Balanced");
  const [brakeIntensity, setBrakeIntensity] = useState<string>("Standard");
  const [rapidAccelerationFreq, setRapidAccelerationFreq] = useState<string>("Moderate");

  // AI Analysis Data State
  const [report, setReport] = useState<AIReportData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState<boolean>(false);
  const [selectedServiceDate, setSelectedServiceDate] = useState<string>("2026-10-15");
  const [bookingSuccessMsg, setBookingSuccessMsg] = useState<string | null>(null);

  // Fetch AI predictive report
  const fetchAIReport = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/predictive-maintenance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicleId: vehicle.id,
          vehicleName: vehicle.name,
          fuelType: vehicle.fuelType,
          currentOdometerKm,
          annualKm,
          drivingStyle,
          environmentCondition,
          brakeIntensity,
          rapidAccelerationFreq,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setReport(data);
      } else {
        throw new Error("Failed to fetch report");
      }
    } catch (err) {
      console.warn("Using smart client calculation fallback", err);
      // Fallback local calculation
      const isEV = vehicle.fuelType === "100% Electric";
      const wearMultiplier =
        (drivingStyle === "Aggressive Track" ? 1.4 : drivingStyle === "City Stop-and-Go" ? 1.2 : 0.95) *
        (environmentCondition === "Hot Climate & Dust" ? 1.15 : 1.0);

      const nextKm = Math.round(currentOdometerKm + 10000 / wearMultiplier);
      const days = Math.round(((nextKm - currentOdometerKm) / (annualKm || 15000)) * 365);

      setReport({
        overallHealthScore: Math.max(68, Math.round(96 - (currentOdometerKm / 1500) * wearMultiplier)),
        nextServiceOdometerKm: nextKm,
        daysUntilNextService: Math.max(15, days),
        estimatedServiceMonth: "October 2026",
        components: [
          {
            name: isEV ? "Brake Pads & Regenerative Rotors" : "M Performance Brakes & Rotors",
            category: "Braking",
            remainingLifePct: Math.max(30, Math.round(88 - (currentOdometerKm / 800) * wearMultiplier)),
            estimatedLifeKm: Math.round(48000 / wearMultiplier),
            status: wearMultiplier > 1.3 ? "Attention Needed" : "Optimal",
            aiNote: isEV
              ? "Regenerative braking absorbs 70% of energy, mitigating mechanical rotor friction wear."
              : "High-speed friction thermal load increases pad wear by ~12% under current driving profile.",
          },
          {
            name: isEV ? "Battery Thermal Coolant Liquid" : "BMW TwinPower Synthetic Oil",
            category: "Powertrain",
            remainingLifePct: Math.max(20, Math.round(92 - (currentOdometerKm / 1200) * wearMultiplier)),
            estimatedLifeKm: Math.round(15000 / wearMultiplier),
            status: "Optimal",
            aiNote: "Oil viscosity and molecular thermal stability indexed at high efficiency level.",
          },
          {
            name: "High-Performance Tires & Alignment",
            category: "Chassis",
            remainingLifePct: Math.max(25, Math.round(82 - (currentOdometerKm / 600) * wearMultiplier)),
            estimatedLifeKm: Math.round(32000 / wearMultiplier),
            status: wearMultiplier > 1.25 ? "Attention Needed" : "Optimal",
            aiNote: "Torque distribution causes rear shoulder tread wear rate of 0.8mm per 5,000 km.",
          },
          {
            name: isEV ? "800V High-Voltage Battery Pack" : "8-Speed Steptronic Transmission",
            category: "Drive System",
            remainingLifePct: 97,
            estimatedLifeKm: isEV ? 350000 : 120000,
            status: "Optimal",
            aiNote: "Thermal regulation active. Cell state-of-health degradation is nominal.",
          },
          {
            name: "Adaptive M Suspension Dampers",
            category: "Suspension",
            remainingLifePct: Math.max(45, Math.round(95 - currentOdometerKm / 1800)),
            estimatedLifeKm: 90000,
            status: "Optimal",
            aiNote: "Electromagnetic valve response within factory tolerance (<2ms latency).",
          },
        ],
        aiRecommendations: [
          `Your '${drivingStyle}' pattern combined with ${annualKm.toLocaleString()} km/yr increases component stress by ${Math.round((wearMultiplier - 1) * 100)}%.`,
          "Pre-conditioning tire pressures before spirited driving improves tread longevity by ~12%.",
          isEV
            ? "AC charging up to 80% state of charge minimizes battery lithium plating risk."
            : "Engaging Eco Pro mode during dense city commutes reduces brake pad temperature spikes.",
        ],
        costSavingsEstimatePct: 22,
        projectedSavingsAmount: "$680 / year",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAIReport();
  }, [vehicle.id]);

  const handleBookingConfirm = () => {
    setBookingSuccessMsg(`Service appointment reserved for ${selectedServiceDate} at your nearest BMW Certified Service Center.`);
    setTimeout(() => {
      setIsBookingModalOpen(false);
      setBookingSuccessMsg(null);
    }, 3500);
  };

  return (
    <div className="bg-slate-900/90 border border-blue-500/20 p-6 rounded-3xl backdrop-blur-2xl shadow-2xl space-y-8 relative overflow-hidden">
      {/* Background Subtle Gradient Glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 text-[10px] font-mono font-bold uppercase tracking-wider">
              🤖 Gemini Telemetry AI
            </span>
            <span className="text-xs text-white/50 font-mono">
              Vehicle ID: <strong className="text-white">{vehicle.name}</strong>
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-black text-white tracking-tight mt-1.5 flex items-center space-x-2">
            <span>🛠️ Predictive Maintenance & Service Intelligence</span>
          </h2>
          <p className="text-xs text-white/70 max-w-2xl mt-1">
            Real-time machine learning analysis that projects component degradation, optimizes service intervals, and mitigates wear based on your personalized driving habits.
          </p>
        </div>

        <button
          onClick={fetchAIReport}
          disabled={isLoading}
          className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-mono font-bold text-xs shadow-lg shadow-cyan-500/20 transition transform active:scale-95 flex items-center space-x-2 disabled:opacity-50"
        >
          {isLoading ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Analyzing Telemetry...</span>
            </>
          ) : (
            <>
              <span>⚡ Recalculate AI Analysis</span>
            </>
          )}
        </button>
      </div>

      {/* Main Grid: Controls vs Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Driving Profile Inputs (4 cols) */}
        <div className="lg:col-span-4 bg-slate-950/60 border border-white/10 p-5 rounded-3xl space-y-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="text-sm font-mono font-bold text-blue-300 uppercase tracking-wider flex items-center space-x-2">
              <span>🏎️ Driving Profile Parameters</span>
            </h3>
            <span className="text-[10px] font-mono text-white/40">Adjust to simulate</span>
          </div>

          {/* Current Odometer Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-white/60">Current Odometer:</span>
              <span className="font-bold text-cyan-300">{currentOdometerKm.toLocaleString()} km</span>
            </div>
            <input
              type="range"
              min="1000"
              max="80000"
              step="500"
              value={currentOdometerKm}
              onChange={(e) => setCurrentOdometerKm(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
            <div className="flex justify-between text-[10px] font-mono text-white/40">
              <span>1,000 km</span>
              <span>80,000 km</span>
            </div>
          </div>

          {/* Annual Distance Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-white/60">Annual Mileage Pace:</span>
              <span className="font-bold text-cyan-300">{annualKm.toLocaleString()} km / yr</span>
            </div>
            <input
              type="range"
              min="5000"
              max="40000"
              step="1000"
              value={annualKm}
              onChange={(e) => setAnnualKm(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
            <div className="flex justify-between text-[10px] font-mono text-white/40">
              <span>5,000 km</span>
              <span>40,000 km</span>
            </div>
          </div>

          {/* Driving Style Selector */}
          <div className="space-y-2">
            <label className="text-xs font-mono text-white/60 block">Primary Driving Style:</label>
            <select
              value={drivingStyle}
              onChange={(e) => setDrivingStyle(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="Eco Cruiser">🌱 Eco Cruiser (Smooth & Gentle)</option>
              <option value="Spirited Highway">🛣️ Spirited Highway (Balanced High-Speed)</option>
              <option value="City Stop-and-Go">🏙️ City Stop-and-Go (Frequent Braking)</option>
              <option value="Aggressive Track">🏁 Aggressive Track & M Sport Performance</option>
            </select>
          </div>

          {/* Environment Condition */}
          <div className="space-y-2">
            <label className="text-xs font-mono text-white/60 block">Climate & Road Environment:</label>
            <select
              value={environmentCondition}
              onChange={(e) => setEnvironmentCondition(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="Moderate Balanced">🌤️ Moderate Balanced Climate</option>
              <option value="Hot Climate & Dust">🏜️ Hot Summer & Dusty Terrain</option>
              <option value="Cold Winter & Salt">❄️ Cold Winter & Road Salt Exposure</option>
              <option value="Mountainous Grade">⛰️ Steep Mountain Winding Roads</option>
            </select>
          </div>

          {/* Braking Habit */}
          <div className="space-y-2">
            <label className="text-xs font-mono text-white/60 block">Braking Habits:</label>
            <div className="grid grid-cols-3 gap-1.5">
              {["Gentle / Regen", "Standard", "Aggressive"].map((habit) => (
                <button
                  key={habit}
                  onClick={() => setBrakeIntensity(habit)}
                  className={`py-1.5 rounded-xl text-[10px] font-mono font-bold transition ${
                    brakeIntensity === habit
                      ? "bg-cyan-600 text-white shadow-md border border-cyan-400/50"
                      : "bg-slate-900 text-white/60 hover:text-white border border-white/5"
                  }`}
                >
                  {habit}
                </button>
              ))}
            </div>
          </div>

          {/* Acceleration Frequency */}
          <div className="space-y-2">
            <label className="text-xs font-mono text-white/60 block">Full Acceleration Frequency:</label>
            <div className="grid grid-cols-3 gap-1.5">
              {["Low", "Moderate", "High"].map((freq) => (
                <button
                  key={freq}
                  onClick={() => setRapidAccelerationFreq(freq)}
                  className={`py-1.5 rounded-xl text-[10px] font-mono font-bold transition ${
                    rapidAccelerationFreq === freq
                      ? "bg-blue-600 text-white shadow-md border border-blue-400/50"
                      : "bg-slate-900 text-white/60 hover:text-white border border-white/5"
                  }`}
                >
                  {freq}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={fetchAIReport}
            className="w-full py-2.5 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-400/40 rounded-xl text-blue-300 font-mono text-xs font-bold transition"
          >
            Apply Profile & Re-analyze
          </button>
        </div>

        {/* Right Column: AI Analysis Results (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {report ? (
            <>
              {/* Overall Health & Next Service Cards Banner */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Health Score Card */}
                <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-blue-500/30 p-5 rounded-3xl flex items-center space-x-4 relative overflow-hidden">
                  <div className="relative w-20 h-20 flex-shrink-0 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                      <path
                        className="text-slate-800"
                        strokeWidth="3.5"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <path
                        className={
                          report.overallHealthScore >= 85
                            ? "text-emerald-400"
                            : report.overallHealthScore >= 70
                            ? "text-amber-400"
                            : "text-rose-500"
                        }
                        strokeDasharray={`${report.overallHealthScore}, 100`}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                    </svg>
                    <div className="absolute flex flex-col items-center">
                      <span className="text-xl font-black text-white font-mono">{report.overallHealthScore}</span>
                      <span className="text-[9px] text-white/50 uppercase font-mono">/100</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-mono uppercase text-blue-300 font-bold block">Vehicle Condition</span>
                    <h4 className="text-base font-black text-white mt-0.5">
                      {report.overallHealthScore >= 85
                        ? "Optimal Health"
                        : report.overallHealthScore >= 70
                        ? "Good Condition"
                        : "Inspection Advised"}
                    </h4>
                    <p className="text-[11px] text-white/60 mt-1">
                      Telemetry metrics indexed across 18 sensors.
                    </p>
                  </div>
                </div>

                {/* Next Service Milestone */}
                <div className="bg-slate-900/80 border border-cyan-500/30 p-5 rounded-3xl space-y-1.5 flex flex-col justify-between">
                  <div className="flex justify-between items-center text-xs font-mono">
                    <span className="text-cyan-300 font-bold uppercase text-[10px]">Estimated Next Service</span>
                    <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-200 text-[10px] font-bold">
                      In ~{report.daysUntilNextService} Days
                    </span>
                  </div>
                  <div>
                    <span className="text-xl font-black text-white font-mono block">
                      {report.nextServiceOdometerKm.toLocaleString()} km
                    </span>
                    <span className="text-xs text-white/60 font-mono">
                      Target Period: <strong className="text-white">{report.estimatedServiceMonth}</strong>
                    </span>
                  </div>
                  <button
                    onClick={() => setIsBookingModalOpen(true)}
                    className="w-full py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 font-mono text-[11px] font-bold transition text-center"
                  >
                    📅 Schedule Dealer Service
                  </button>
                </div>

                {/* Cost Savings Forecast */}
                <div className="bg-slate-900/80 border border-emerald-500/30 p-5 rounded-3xl space-y-1.5 flex flex-col justify-between">
                  <div className="flex justify-between items-center text-xs font-mono">
                    <span className="text-emerald-300 font-bold uppercase text-[10px]">AI Optimization Savings</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 text-[10px] font-bold">
                      +{report.costSavingsEstimatePct}% Saved
                    </span>
                  </div>
                  <div>
                    <span className="text-xl font-black text-emerald-400 font-mono block">
                      {report.projectedSavingsAmount}
                    </span>
                    <span className="text-[11px] text-white/60">
                      Preventative servicing reduces major component failure probability by 84%.
                    </span>
                  </div>
                  <div className="text-[10px] font-mono text-emerald-300/80 flex items-center space-x-1">
                    <span>✓ BMW Service Inclusive Eligible</span>
                  </div>
                </div>
              </div>

              {/* Component Health Breakdown Table / Cards */}
              <div className="space-y-3">
                <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider flex items-center justify-between">
                  <span>📊 Component Wear Analysis & Telemetry Notes</span>
                  <span className="text-xs text-white/40 font-normal">Updated live via Gemini AI</span>
                </h3>

                <div className="grid grid-cols-1 gap-3">
                  {report.components.map((comp, idx) => (
                    <div
                      key={idx}
                      className="bg-slate-950/70 border border-white/10 p-4 rounded-2xl hover:border-blue-500/40 transition space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center space-x-2">
                          <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-white/60 text-[10px] font-mono">
                            {comp.category}
                          </span>
                          <h4 className="text-xs font-bold text-white">{comp.name}</h4>
                        </div>

                        <div className="flex items-center space-x-3 text-xs font-mono">
                          <span className="text-white/60 text-[11px]">
                            Est. Max: <strong>{comp.estimatedLifeKm.toLocaleString()} km</strong>
                          </span>

                          <span
                            className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                              comp.status === "Optimal"
                                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                                : comp.status === "Attention Needed"
                                ? "bg-amber-500/20 text-amber-300 border border-amber-400/30"
                                : "bg-rose-500/20 text-rose-300 border border-rose-400/30"
                            }`}
                          >
                            {comp.status}
                          </span>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] font-mono">
                          <span className="text-white/50">Remaining Health:</span>
                          <span
                            className={`font-bold ${
                              comp.remainingLifePct > 60
                                ? "text-emerald-400"
                                : comp.remainingLifePct > 35
                                ? "text-amber-400"
                                : "text-rose-400"
                            }`}
                          >
                            {comp.remainingLifePct}%
                          </span>
                        </div>
                        <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all duration-500 rounded-full ${
                              comp.remainingLifePct > 60
                                ? "bg-gradient-to-r from-emerald-500 to-teal-400"
                                : comp.remainingLifePct > 35
                                ? "bg-gradient-to-r from-amber-500 to-yellow-400"
                                : "bg-gradient-to-r from-rose-600 to-red-400"
                            }`}
                            style={{ width: `${comp.remainingLifePct}%` }}
                          />
                        </div>
                      </div>

                      {/* AI Telemetry Note */}
                      <p className="text-[11px] text-white/70 italic bg-white/5 p-2 rounded-xl border border-white/5">
                        💡 <strong className="text-blue-300 font-mono not-italic">AI Note:</strong> {comp.aiNote}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI Recommendations Box */}
              <div className="bg-gradient-to-r from-blue-950/60 to-slate-900/80 border border-blue-400/30 p-5 rounded-3xl space-y-3">
                <h3 className="text-xs font-mono font-bold text-cyan-300 uppercase tracking-wider flex items-center space-x-2">
                  <span>🧠 Actionable Maintenance Insights</span>
                </h3>

                <ul className="space-y-2 text-xs text-white/80">
                  {report.aiRecommendations.map((rec, i) => (
                    <li key={i} className="flex items-start space-x-2">
                      <span className="text-cyan-400 font-bold">⚡</span>
                      <span className="leading-relaxed">{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <div className="py-20 text-center space-y-3">
              <div className="w-10 h-10 border-4 border-blue-500/30 border-t-blue-400 rounded-full animate-spin mx-auto" />
              <p className="text-xs font-mono text-white/60">Generating AI Predictive Telemetry Report...</p>
            </div>
          )}
        </div>
      </div>

      {/* Booking Service Modal */}
      {isBookingModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-cyan-500/40 p-6 rounded-3xl max-w-md w-full space-y-5 shadow-2xl relative animate-fade-in">
            <button
              onClick={() => setIsBookingModalOpen(false)}
              className="absolute top-4 right-4 text-white/50 hover:text-white font-mono text-sm"
            >
              ✕
            </button>

            <div className="space-y-1">
              <span className="text-[10px] font-mono uppercase text-cyan-400 font-bold">BMW Service Inclusive</span>
              <h3 className="text-lg font-black text-white">Book Certified Maintenance</h3>
              <p className="text-xs text-white/70">
                Schedule a priority slot for {vehicle.name} at your nearest BMW Authorised Dealer.
              </p>
            </div>

            {bookingSuccessMsg ? (
              <div className="bg-emerald-500/20 border border-emerald-400/40 p-4 rounded-2xl text-emerald-300 text-xs font-mono text-center space-y-2">
                <div className="text-2xl">🎉</div>
                <p className="font-bold">{bookingSuccessMsg}</p>
              </div>
            ) : (
              <div className="space-y-4 text-xs font-mono">
                <div>
                  <label className="text-white/60 block mb-1">Preferred Appointment Date:</label>
                  <input
                    type="date"
                    value={selectedServiceDate}
                    onChange={(e) => setSelectedServiceDate(e.target.value)}
                    className="w-full bg-slate-950 border border-white/20 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div className="p-3 bg-white/5 rounded-2xl border border-white/10 space-y-1">
                  <span className="text-white/40 block text-[10px]">Included Service Items:</span>
                  <p className="text-white/80 font-bold text-[11px]">
                    Comprehensive 18-Point Telemetry Inspection, Friction Pad Check, Fluid Refresh & Microfilter Renewal.
                  </p>
                </div>

                <button
                  onClick={handleBookingConfirm}
                  className="w-full py-3 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold rounded-xl shadow-lg transition"
                >
                  Confirm Appointment
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
