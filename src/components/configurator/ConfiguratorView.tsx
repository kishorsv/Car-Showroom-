import React, { useState } from "react";
import { VehicleModel, ConfiguratorState, SavedBuild } from "../../types";
import { Car3DCanvas } from "../3d/Car3DCanvas";
import { D3BuildPerformanceRadar } from "./D3BuildPerformanceRadar";
import { ConfiguratorEngineSoundPanel } from "./ConfiguratorEngineSoundPanel";
import { trigger3DHoverHaptic, trigger3DSelectHaptic, triggerHaptic } from "../../utils/haptics";

interface ConfiguratorViewProps {
  vehicle: VehicleModel;
  onSaveBuild: (build: SavedBuild) => void;
  onReserveVehicle: (vehicle: VehicleModel, config: ConfiguratorState) => void;
}

export const ConfiguratorView: React.FC<ConfiguratorViewProps> = ({
  vehicle,
  onSaveBuild,
  onReserveVehicle,
}) => {
  const [activeTab, setActiveTab] = useState<"3d-studio" | "ai-designer">("3d-studio");

  // Configurator state
  const [config, setConfig] = useState<ConfiguratorState>({
    paintColor: vehicle.colors[0]?.hex || "#0c192e",
    paintFinish: vehicle.colors[0]?.type || "gloss",
    chromeDelete: true,
    wheelSize: 21,
    wheelDesign: vehicle.wheelOptions[0]?.name || "Forged Aerodisc Monoblock",
    caliperColor: "#e11d48",
    carbonPackage: true,
    frontSplitter: true,
    rearDiffuser: true,
    rearWing: "Carbon Fiber GT Wing",
    sideSkirts: true,
    roofOption: "Carbon Roof",
    headlights: "Laser Blue",
    ambientLighting: "#38bdf8",
    seatMaterial: "Alcantara Track",
    leatherColor: "#18181b",
    dashboardFinish: "Forged Carbon",
    steeringWheel: "Carbon Race Wheel with Shift Lights",
    exhaustSystem: "Titanium Track Exhaust",
    suspensionHeight: "lowered",
    customNameplate: "ALEXANDER VANCE 01/50",
    personalSignature: "A. Vance Edition",
    audioSystem: "Bowers & Wilkins Diamond 3D",
  });

  // 3D Canvas Controls State
  const [environmentMode, setEnvironmentMode] = useState<"Studio" | "Night" | "Golden Hour" | "Snow" | "Morning">("Studio");
  const [cameraView, setCameraView] = useState<"Front 3/4" | "Rear 3/4" | "Side" | "Cockpit" | "Top" | "Orbit">("Front 3/4");
  const [doorsOpen, setDoorsOpen] = useState<boolean>(false);
  const [hoodOpen, setHoodOpen] = useState<boolean>(false);
  const [trunkOpen, setTrunkOpen] = useState<boolean>(false);
  const [headlightsOn, setHeadlightsOn] = useState<boolean>(true);

  // AI Designer Prompt State
  const [aiPrompt, setAiPrompt] = useState<string>("An aggressive matte black sports hypercar with gold wheels, carbon fiber body kit, large rear wing, and blue ambient lighting.");
  const [isAiDesigning, setIsAiDesigning] = useState<boolean>(false);
  const [aiDesignResult, setAiDesignResult] = useState<any>(null);

  // Listen to hands-free Web Speech API voice commands from AI Concierge Widget
  React.useEffect(() => {
    const handleVoiceConfigUpdate = (e: CustomEvent) => {
      if (e.detail) {
        setConfig((prev) => ({
          ...prev,
          ...e.detail,
        }));
      }
    };

    const handleVoice3DAction = (e: CustomEvent) => {
      if (e.detail?.action) {
        const action = e.detail.action;
        if (action === "toggle-doors" || action === "open-doors") setDoorsOpen(true);
        else if (action === "close-doors") setDoorsOpen(false);
        else if (action === "toggle-hood" || action === "open-hood") setHoodOpen(true);
        else if (action === "close-hood") setHoodOpen(false);
        else if (action === "toggle-headlights" || action === "headlights-on") setHeadlightsOn(true);
        else if (action === "headlights-off") setHeadlightsOn(false);
      }
    };

    window.addEventListener("aqenix-voice-config-update", handleVoiceConfigUpdate as EventListener);
    window.addEventListener("aqenix-voice-3d-action", handleVoice3DAction as EventListener);

    return () => {
      window.removeEventListener("aqenix-voice-config-update", handleVoiceConfigUpdate as EventListener);
      window.removeEventListener("aqenix-voice-3d-action", handleVoice3DAction as EventListener);
    };
  }, []);

  // Calculate customized total price
  const calculateTotalPrice = () => {
    let total = vehicle.price;
    if (config.carbonPackage) total += 45000;
    if (config.paintFinish === "matte") total += 12000;
    if (config.headlights === "Laser Blue") total += 8500;
    if (config.customNameplate) total += 3500;
    return total;
  };

  const totalPrice = calculateTotalPrice();
  const estimatedMonthly = Math.round(totalPrice / 60 + 1200);

  // Trigger Server-Side Gemini AI Designer
  const handleAiDesign = async () => {
    if (!aiPrompt.trim()) return;
    trigger3DSelectHaptic();
    setIsAiDesigning(true);
    setAiDesignResult(null);

    try {
      const res = await fetch("/api/ai-designer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: aiPrompt,
          baseModel: vehicle.name,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setAiDesignResult(data);
        triggerHaptic("success");
        // Apply AI generated configuration directly into live Three.js 3D canvas!
        setConfig((prev) => ({
          ...prev,
          paintColor: data.paintColor || "#0f172a",
          paintFinish: data.paintFinish || "matte",
          wheelDesign: data.wheelDesign || "Forged Carbon Aerodisc",
          wheelSize: data.wheelSize || 22,
          caliperColor: data.caliperColor || "#e11d48",
          carbonPackage: data.carbonPackage ?? true,
          rearWing: data.rearWing || "Carbon Fiber GT Wing",
          interiorColor: data.interiorColor || "#1e293b",
          ambientLighting: data.ambientLighting || "#38bdf8",
          suspensionHeight: data.suspensionHeight || "lowered",
          customNameplate: data.designName || prev.customNameplate,
        }));
      }
    } catch (e) {
      console.error("AI Design failed", e);
    } finally {
      setIsAiDesigning(false);
    }
  };

  // Save current build
  const handleSave = () => {
    trigger3DSelectHaptic();
    const build: SavedBuild = {
      id: `BUILD-${Math.floor(1000 + Math.random() * 9000)}`,
      name: `${vehicle.name} Custom Build`,
      vehicleId: vehicle.id,
      vehicleName: vehicle.name,
      createdAt: new Date().toISOString().split("T")[0],
      config,
      totalPrice,
      estimatedDelivery: `${vehicle.deliveryWeeks} Weeks`,
    };
    onSaveBuild(build);
    alert(`Build saved to your Aurex Garage as "${build.name}".`);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header & Tabs */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white/5 backdrop-blur-2xl border border-white/10 p-6 rounded-3xl shadow-xl">
        <div>
          <div className="flex items-center space-x-2 text-cyan-400 font-extrabold text-xs uppercase tracking-widest mb-1">
            <span>AUREX 3D CONFIGURATOR ENGINE</span>
            <span className="text-purple-400 text-[10px] bg-purple-900/50 px-2 py-0.5 rounded-full border border-purple-500/30">📳 HAPTIC HOVER ACTIVE</span>
          </div>
          <h2 className="text-2xl font-black text-white">{vehicle.name}</h2>
          <p className="text-xs text-white/60 mt-1">
            Hover over 3D car components or UI controls to trigger subtle haptic device feedback.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-black/30 p-1.5 rounded-2xl border border-white/10">
          <button
            onMouseEnter={() => trigger3DHoverHaptic()}
            onClick={() => {
              trigger3DSelectHaptic();
              setActiveTab("3d-studio");
            }}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition ${
              activeTab === "3d-studio" ? "bg-cyan-500 text-slate-950 font-extrabold shadow-lg shadow-cyan-500/20" : "text-white/60 hover:text-white"
            }`}
          >
            3D Studio Configurator
          </button>
          <button
            onMouseEnter={() => trigger3DHoverHaptic()}
            onClick={() => {
              trigger3DSelectHaptic();
              setActiveTab("ai-designer");
            }}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
              activeTab === "ai-designer" ? "bg-cyan-500 text-slate-950 font-extrabold shadow-lg shadow-cyan-500/20" : "text-white/60 hover:text-white"
            }`}
          >
            <svg className="w-3.5 h-3.5 text-cyan-300" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 2a1 1 0 011 1v1.323l3.954 1.582 1.599-.8a1 1 0 011.342.447l1 2a1 1 0 01-.447 1.342l-1.599.8 1.582 3.954H20a1 1 0 110 2h-1.323l-1.582 3.954 1.599.8a1 1 0 01.447 1.342l-1 2a1 1 0 01-1.342.447l-1.599-.8L11 20.677V22a1 1 0 11-2 0v-1.323l-3.954-1.582-1.599.8a1 1 0 01-1.342-.447l-1-2a1 1 0 01.447-1.342l1.599-.8L1.323 12H0a1 1 0 110-2h1.323l1.582-3.954-1.599-.8a1 1 0 01-.447-1.342l1-2a1 1 0 011.342-.447l1.599.8L9 3.323V3a1 1 0 011-1z" />
            </svg>
            <span>AI Designer</span>
          </button>
        </div>
      </div>

      {/* Main Grid: 3D Canvas + Control Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive Three.js 3D Canvas */}
        <div className="lg:col-span-7 flex flex-col space-y-4">
          <div className="h-[480px] w-full relative">
            <Car3DCanvas
              config={config}
              environmentMode={environmentMode}
              cameraView={cameraView}
              doorsOpen={doorsOpen}
              hoodOpen={hoodOpen}
              trunkOpen={trunkOpen}
              headlightsOn={headlightsOn}
              onToggleDoors={() => setDoorsOpen((prev) => !prev)}
              onToggleHood={() => setHoodOpen((prev) => !prev)}
              onToggleTrunk={() => setTrunkOpen((prev) => !prev)}
            />
          </div>

          {/* 3D View Controls Toolbar */}
          <div className="bg-white/5 backdrop-blur-2xl border border-white/10 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
            {/* Camera Views */}
            <div className="flex items-center space-x-1 bg-black/30 p-1 rounded-xl border border-white/10">
              {(["Front 3/4", "Rear 3/4", "Side", "Cockpit", "Orbit"] as const).map((view) => (
                <button
                  key={view}
                  onMouseEnter={() => trigger3DHoverHaptic()}
                  onClick={() => {
                    trigger3DSelectHaptic();
                    setCameraView(view);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase transition ${
                    cameraView === view ? "bg-cyan-500/20 border border-cyan-400/40 text-cyan-300" : "text-white/60 hover:text-white"
                  }`}
                >
                  {view}
                </button>
              ))}
            </div>

            {/* Interactive Part Toggles */}
            <div className="flex items-center space-x-2">
              <button
                onMouseEnter={() => trigger3DHoverHaptic()}
                onClick={() => {
                  trigger3DSelectHaptic();
                  setDoorsOpen(!doorsOpen);
                }}
                className={`px-3 py-1.5 rounded-xl border text-[10px] font-bold uppercase transition ${
                  doorsOpen ? "bg-cyan-500/30 border-cyan-400 text-cyan-300" : "bg-black/30 border-white/10 text-white/60"
                }`}
              >
                Doors {doorsOpen ? "Open" : "Closed"}
              </button>

              <button
                onMouseEnter={() => trigger3DHoverHaptic()}
                onClick={() => {
                  trigger3DSelectHaptic();
                  setHoodOpen(!hoodOpen);
                }}
                className={`px-3 py-1.5 rounded-xl border text-[10px] font-bold uppercase transition ${
                  hoodOpen ? "bg-cyan-500/30 border-cyan-400 text-cyan-300" : "bg-black/30 border-white/10 text-white/60"
                }`}
              >
                Hood {hoodOpen ? "Open" : "Closed"}
              </button>

              <button
                onMouseEnter={() => trigger3DHoverHaptic()}
                onClick={() => {
                  trigger3DSelectHaptic();
                  setTrunkOpen(!trunkOpen);
                }}
                className={`px-3 py-1.5 rounded-xl border text-[10px] font-bold uppercase transition ${
                  trunkOpen ? "bg-cyan-500/30 border-cyan-400 text-cyan-300" : "bg-black/30 border-white/10 text-white/60"
                }`}
              >
                Engine Bay {trunkOpen ? "Open" : "Closed"}
              </button>
            </div>

            {/* Environment Mode */}
            <div className="flex items-center space-x-2">
              <span className="text-[10px] font-bold text-white/50 uppercase">Environment:</span>
              <select
                value={environmentMode}
                onMouseEnter={() => trigger3DHoverHaptic()}
                onChange={(e) => {
                  trigger3DSelectHaptic();
                  setEnvironmentMode(e.target.value as any);
                }}
                className="bg-black/30 border border-white/10 text-white px-3 py-1.5 rounded-xl text-xs focus:outline-none"
              >
                <option value="Studio" className="bg-slate-900">Studio Spotlight</option>
                <option value="Night" className="bg-slate-900">Night City Rain</option>
                <option value="Golden Hour" className="bg-slate-900">Golden Hour Desert</option>
                <option value="Snow" className="bg-slate-900">Alpine Snow</option>
              </select>
            </div>
          </div>

          {/* Real-time D3 Build Performance Radar Chart */}
          <D3BuildPerformanceRadar vehicle={vehicle} config={config} />

          {/* High-Fidelity BMW Engine Auditory Experience Panel */}
          <ConfiguratorEngineSoundPanel vehicle={vehicle} config={config} />
        </div>

        {/* Right Column: Customization Controls Panel */}
        <div className="lg:col-span-5 bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-xl space-y-6 max-h-[580px] overflow-y-auto">
          {activeTab === "3d-studio" ? (
            <>
              {/* SECTION: Exterior Paint & Finish */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase text-cyan-400 tracking-wider">1. Paint & Finish</h4>
                <div className="grid grid-cols-5 gap-2">
                  {vehicle.colors.map((c) => (
                    <button
                      key={c.hex}
                      onMouseEnter={() => trigger3DHoverHaptic()}
                      onClick={() => {
                        trigger3DSelectHaptic();
                        setConfig({ ...config, paintColor: c.hex, paintFinish: c.type as any });
                      }}
                      className={`relative h-10 rounded-xl border-2 transition-transform transform active:scale-95 ${
                        config.paintColor === c.hex ? "border-cyan-400 scale-105 shadow-lg shadow-cyan-500/30" : "border-white/10 hover:border-white/30"
                      }`}
                      style={{ backgroundColor: c.hex }}
                      title={`${c.name} (${c.type})`}
                    />
                  ))}
                </div>

                <div className="flex space-x-2 pt-1">
                  {(["gloss", "matte", "pearlescent", "satin"] as const).map((finish) => (
                    <button
                      key={finish}
                      onMouseEnter={() => trigger3DHoverHaptic()}
                      onClick={() => {
                        trigger3DSelectHaptic();
                        setConfig({ ...config, paintFinish: finish });
                      }}
                      className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold uppercase border transition ${
                        config.paintFinish === finish ? "bg-cyan-500 border-cyan-400 text-slate-950 font-extrabold" : "bg-black/30 border-white/10 text-white/60"
                      }`}
                    >
                      {finish}
                    </button>
                  ))}
                </div>
              </div>

              {/* SECTION: Wheels & Calipers */}
              <div className="space-y-3 pt-2 border-t border-white/10">
                <h4 className="text-xs font-bold uppercase text-cyan-400 tracking-wider">2. Rims & Brake Calipers</h4>
                <div className="space-y-2">
                  {vehicle.wheelOptions.map((w) => (
                    <button
                      key={w.name}
                      onMouseEnter={() => trigger3DHoverHaptic()}
                      onClick={() => {
                        trigger3DSelectHaptic();
                        setConfig({ ...config, wheelDesign: w.name, wheelSize: w.size });
                      }}
                      className={`w-full p-2.5 rounded-xl border text-left text-xs transition flex justify-between items-center ${
                        config.wheelDesign === w.name ? "bg-cyan-500/20 border-cyan-400 text-white font-bold" : "bg-black/30 border-white/10 text-white/60"
                      }`}
                    >
                      <span>{w.name}</span>
                      <span className="font-mono text-white/40">{w.size}"</span>
                    </button>
                  ))}
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-white/50 mb-1">Caliper Accent Color</label>
                  <div className="flex space-x-2">
                    {["#06b6d4", "#38bdf8", "#e11d48", "#eab308", "#10b981", "#ffffff"].map((hex) => (
                      <button
                        key={hex}
                        onMouseEnter={() => trigger3DHoverHaptic()}
                        onClick={() => {
                          trigger3DSelectHaptic();
                          setConfig({ ...config, caliperColor: hex });
                        }}
                        className={`w-8 h-8 rounded-full border-2 ${config.caliperColor === hex ? "border-cyan-400 scale-110 shadow-md shadow-cyan-500/40" : "border-transparent opacity-80"}`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* SECTION: Aero & Carbon Fiber */}
              <div className="space-y-3 pt-2 border-t border-white/10">
                <h4 className="text-xs font-bold uppercase text-cyan-400 tracking-wider">3. Carbon Fiber & Aerodynamics</h4>
                <div className="flex justify-between items-center bg-black/30 p-3 rounded-xl border border-white/10">
                  <span className="text-xs font-semibold text-white/90">Full Track Carbon Fiber Bodykit</span>
                  <input
                    type="checkbox"
                    checked={config.carbonPackage}
                    onMouseEnter={() => trigger3DHoverHaptic()}
                    onChange={(e) => {
                      trigger3DSelectHaptic();
                      setConfig({ ...config, carbonPackage: e.target.checked });
                    }}
                    className="w-4 h-4 accent-cyan-400 cursor-pointer"
                  />
                </div>
              </div>

              {/* SECTION: Personal Laser Signature */}
              <div className="space-y-3 pt-2 border-t border-white/10">
                <h4 className="text-xs font-bold uppercase text-cyan-400 tracking-wider">4. Laser Engraved Nameplate</h4>
                <input
                  type="text"
                  placeholder="e.g. ALEXANDER VANCE 01/50"
                  value={config.customNameplate}
                  onMouseEnter={() => trigger3DHoverHaptic()}
                  onChange={(e) => setConfig({ ...config, customNameplate: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/30 border border-white/10 text-xs font-mono text-cyan-300 focus:outline-none focus:border-cyan-400/50"
                />
              </div>
            </>
          ) : (
            /* AI DESIGNER NATURAL LANGUAGE TAB */
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                  <span>Aurex AI Natural Language Designer</span>
                </h3>
                <p className="text-xs text-white/60 mt-1">
                  Describe your dream modification using plain English. Our AI will analyze your text, formulate bespoke specs, and render your vehicle instantly.
                </p>
              </div>

              <textarea
                rows={4}
                value={aiPrompt}
                onMouseEnter={() => trigger3DHoverHaptic()}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="Describe your desired paint, wheels, interior ambient lights, wing, and sound..."
                className="w-full p-4 rounded-2xl bg-black/30 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400/50"
              />

              <button
                onMouseEnter={() => trigger3DHoverHaptic()}
                onClick={handleAiDesign}
                disabled={isAiDesigning}
                className="w-full py-3.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/20 transition disabled:opacity-50"
              >
                {isAiDesigning ? "AI Generating Custom Spec..." : "Generate AI Custom Spec"}
              </button>

              {aiDesignResult && (
                <div className="p-4 bg-black/40 rounded-2xl border border-cyan-400/30 text-xs space-y-2 animate-fade-in">
                  <span className="text-cyan-400 font-bold uppercase tracking-wider block">AI Spec Formulated:</span>
                  <p className="text-white/80 italic">{aiDesignResult.explanation}</p>
                </div>
              )}
            </div>
          )}

          {/* Bottom Financial Action Bar */}
          <div className="pt-4 border-t border-white/10 space-y-3">
            <div className="flex justify-between items-center">
              <div>
                <span className="block text-[10px] text-white/40 uppercase font-bold">Total Bespoke MSRP</span>
                <span className="text-xl font-black text-white font-mono">${totalPrice.toLocaleString()}</span>
              </div>
              <div className="text-right">
                <span className="block text-[10px] text-white/40 uppercase font-bold">Est. Monthly Lease</span>
                <span className="text-sm font-bold text-cyan-300 font-mono">${estimatedMonthly.toLocaleString()}/mo</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onMouseEnter={() => trigger3DHoverHaptic()}
                onClick={handleSave}
                className="py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase border border-white/10 backdrop-blur-md transition"
              >
                Save to Garage
              </button>

              <button
                onMouseEnter={() => trigger3DHoverHaptic()}
                onClick={() => {
                  trigger3DSelectHaptic();
                  onReserveVehicle(vehicle, config);
                }}
                className="py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs uppercase shadow-lg shadow-cyan-500/20 transition"
              >
                Reserve Vehicle ($5,000)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
