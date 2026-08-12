import React, { useState } from "react";
import { VehicleModel } from "../../types";

interface AIRecommendationWizardProps {
  vehicles: VehicleModel[];
  onSelectVehicle: (vehicle: VehicleModel) => void;
}

export const AIRecommendationWizard: React.FC<AIRecommendationWizardProps> = ({
  vehicles,
  onSelectVehicle,
}) => {
  const [budget, setBudget] = useState<string>("$500,000 - $1,500,000");
  const [familySize, setFamilySize] = useState<number>(2);
  const [dailyDistance, setDailyDistance] = useState<string>("20 - 50 Miles");
  const [drivingStyle, setDrivingStyle] = useState<string>("Track & Performance Oriented");
  const [chargingAvailable, setChargingAvailable] = useState<boolean>(true);
  const [weather, setWeather] = useState<string>("All-Weather / Snow & Rain");

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [results, setResults] = useState<any>(null);

  const handleRecommend = async () => {
    setIsLoading(true);
    setResults(null);
    try {
      const res = await fetch("/api/ai-recommendation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          budget,
          familySize,
          dailyDistance,
          drivingStyle,
          chargingAvailable,
          weather,
        }),
      });

      const data = await res.json();
      setResults(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 md:p-8 shadow-xl max-w-4xl mx-auto space-y-8 animate-fade-in">
      <div className="text-center space-y-2">
        <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">AI Lifestyle Consultant</span>
        <h2 className="text-3xl font-black text-white tracking-tight">Find Your Perfect Aqenix Match</h2>
        <p className="text-xs text-white/60 max-w-xl mx-auto">
          Our AI recommendation engine analyzes your daily commuting distances, family requirements, driving dynamics, and charging setup to recommend the ideal luxury vehicle.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
        <div>
          <label className="block font-bold text-white/80 mb-2">Target Budget Range</label>
          <select
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-black/30 border border-white/10 text-white focus:outline-none focus:border-cyan-400/50"
          >
            <option value="$300,000 - $800,000" className="bg-slate-900">$300,000 - $800,000</option>
            <option value="$800,000 - $2,000,000" className="bg-slate-900">$800,000 - $2,000,000</option>
            <option value="$2,000,000+ Unlimited" className="bg-slate-900">$2,000,000+ Unlimited Bespoke</option>
          </select>
        </div>

        <div>
          <label className="block font-bold text-white/80 mb-2">Daily Driving Distance</label>
          <select
            value={dailyDistance}
            onChange={(e) => setDailyDistance(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-black/30 border border-white/10 text-white focus:outline-none focus:border-cyan-400/50"
          >
            <option value="Under 20 Miles" className="bg-slate-900">Under 20 Miles (City Commute)</option>
            <option value="20 - 50 Miles" className="bg-slate-900">20 - 50 Miles (Daily Executive)</option>
            <option value="100+ Miles" className="bg-slate-900">100+ Miles (Long Distance Grand Tour)</option>
          </select>
        </div>

        <div>
          <label className="block font-bold text-white/80 mb-2">Driving Dynamics Preference</label>
          <select
            value={drivingStyle}
            onChange={(e) => setDrivingStyle(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-black/30 border border-white/10 text-white focus:outline-none focus:border-cyan-400/50"
          >
            <option value="Track & Performance Oriented" className="bg-slate-900">Track & Maximum Performance</option>
            <option value="Whisper-Quiet Luxury Lounge" className="bg-slate-900">Whisper-Quiet Luxury & Serenity</option>
            <option value="Balanced Hybrid GT" className="bg-slate-900">Balanced Hybrid GT Performance</option>
          </select>
        </div>

        <div>
          <label className="block font-bold text-white/80 mb-2">Home EV Fast Charging Available?</label>
          <select
            value={chargingAvailable ? "Yes" : "No"}
            onChange={(e) => setChargingAvailable(e.target.value === "Yes")}
            className="w-full px-4 py-3 rounded-xl bg-black/30 border border-white/10 text-white focus:outline-none focus:border-cyan-400/50"
          >
            <option value="Yes" className="bg-slate-900">Yes (Home Wallbox Available)</option>
            <option value="No" className="bg-slate-900">No (Public / Gasoline Preference)</option>
          </select>
        </div>
      </div>

      <button
        onClick={handleRecommend}
        disabled={isLoading}
        className="w-full py-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/20 transition disabled:opacity-50"
      >
        {isLoading ? "AI Analyzing Match Factors..." : "Analyze & Generate Match Report"}
      </button>

      {/* Results Display */}
      {results && (
        <div className="space-y-6 pt-4 border-t border-white/10 animate-fade-in">
          {results.personalizedSummary && (
            <div className="p-4 bg-black/30 rounded-2xl border border-cyan-400/30 text-xs text-white/80 italic">
              "{results.personalizedSummary}"
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {results.recommendations?.map((rec: any, idx: number) => {
              const matchedCar = vehicles.find((v) => v.id === rec.vehicleId) || vehicles[idx];
              if (!matchedCar) return null;

              return (
                <div key={idx} className="bg-black/30 border border-white/10 rounded-3xl p-6 space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] text-cyan-400 font-bold uppercase">{matchedCar.brand}</span>
                      <h4 className="text-lg font-bold text-white">{matchedCar.name}</h4>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 font-mono font-bold text-xs">
                      {rec.matchScore}% Match
                    </span>
                  </div>

                  <p className="text-xs text-white/70 leading-relaxed">{rec.reason}</p>

                  <div className="space-y-1">
                    {rec.keyHighlights?.map((h: string, hIdx: number) => (
                      <div key={hIdx} className="flex items-center space-x-2 text-[11px] text-white/60">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => onSelectVehicle(matchedCar)}
                    className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs uppercase shadow-md shadow-cyan-500/20 transition"
                  >
                    Inspect & Configure {matchedCar.name}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
