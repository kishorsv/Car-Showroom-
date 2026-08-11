import React, { useState, useMemo } from "react";
import { VehicleModel, UserProfile, BMWGenuineAccessory } from "../../types";
import { GENUINE_BMW_ACCESSORIES } from "../../data/bmwVehicles";
import { D3VehicleHeatmap } from "./D3VehicleHeatmap";
import { PredictiveMaintenancePanel } from "./PredictiveMaintenancePanel";
import { ModelEvolutionTimeline } from "./ModelEvolutionTimeline";
import { D3PerformanceDashboard } from "./D3PerformanceDashboard";
import { VR3DViewer } from "../3d/VR3DViewer";
import { VRModeToggle } from "../showroom/VRModeToggle";
import { ClimateEnvironmentToggle, ClimateOverlay, getClimateFilterStyle, ClimateMode } from "./ClimateEnvironmentToggle";

interface BMWVehicleDetailPageProps {
  vehicle: VehicleModel;
  allVehicles: VehicleModel[];
  userProfile?: UserProfile;
  onSelectConfigure: (vehicle: VehicleModel) => void;
  onBookTestDrive: (vehicle: VehicleModel) => void;
  onOpenRadarCompare: (vehicleA: VehicleModel, vehicleB?: VehicleModel) => void;
  onBackToCatalogue: () => void;
}

export const BMWVehicleDetailPage: React.FC<BMWVehicleDetailPageProps> = ({
  vehicle,
  allVehicles,
  userProfile,
  onSelectConfigure,
  onBookTestDrive,
  onOpenRadarCompare,
  onBackToCatalogue,
}) => {
  // Gallery Active View State
  const [activeImageCategory, setActiveImageCategory] = useState<string>("hero");
  const [activeImageUrl, setActiveImageUrl] = useState<string>(vehicle.media.heroImage);
  const [isZoomModalOpen, setIsZoomModalOpen] = useState<boolean>(false);
  const [zoomLevel, setZoomLevel] = useState<number>(1);

  // VR Mode Modal State
  const [isVRModalOpen, setIsVRModalOpen] = useState<boolean>(false);

  // Climate & Environment Simulation State
  const [climateMode, setClimateMode] = useState<ClimateMode>("clear");
  const [climateIntensity, setClimateIntensity] = useState<number>(100);

  // Active Detail Tab (Overview, Dyno Performance, Model Evolution, Heatmap Benchmark, Predictive Maintenance, Specs, Features, Pricing/Finance, Offers, Reviews, Parts & Accessories)
  const [activeTab, setActiveTab] = useState<
    "overview" | "dyno" | "evolution" | "heatmap" | "maintenance" | "specs" | "features" | "pricing" | "offers" | "reviews" | "parts"
  >("overview");

  // Selected Color & Wheels state
  const [selectedColorIndex, setSelectedColorIndex] = useState<number>(0);
  const [selectedWheelIndex, setSelectedWheelIndex] = useState<number>(0);

  // EMI Calculator State
  const [downPaymentPercent, setDownPaymentPercent] = useState<number>(20);
  const [loanTenureMonths, setLoanTenureMonths] = useState<number>(60);
  const [interestRate, setInterestRate] = useState<number>(6.5);

  // Modal Dialogs State
  const [isBrochureModalOpen, setIsBrochureModalOpen] = useState<boolean>(false);
  const [isLiveChatOpen, setIsLiveChatOpen] = useState<boolean>(false);
  const [chatMessages, setChatMessages] = useState<{ sender: "user" | "genius"; text: string }[]>([
    {
      sender: "genius",
      text: `Guten Tag! I am your BMW Product Genius. How can I assist you today with the ${vehicle.name}?`,
    },
  ]);
  const [inputChatMessage, setInputChatMessage] = useState<string>("");
  const [couponCode, setCouponCode] = useState<string>("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);

  // Compute Gallery Angles Map
  const galleryAngles = useMemo(() => {
    const ext = vehicle.media.exteriorImages || [];
    const int = vehicle.media.interiorImages || [];
    const detailed = vehicle.detailedGallery || {};

    return [
      { id: "hero", label: "3D Hero", url: vehicle.media.heroImage, category: "Exterior" },
      { id: "front", label: "Front Angle", url: detailed.frontView || ext[0] || vehicle.media.heroImage, category: "Exterior" },
      { id: "rear", label: "Rear Profile", url: detailed.rearView || ext[1] || ext[0] || vehicle.media.heroImage, category: "Exterior" },
      { id: "left", label: "Left Profile", url: detailed.leftSide || ext[2] || ext[0] || vehicle.media.heroImage, category: "Exterior" },
      { id: "right", label: "Right Profile", url: detailed.rightSide || ext[0] || vehicle.media.heroImage, category: "Exterior" },
      { id: "top", label: "Aerial / Roof", url: detailed.topView || ext[1] || vehicle.media.heroImage, category: "Exterior" },
      { id: "dashboard", label: "Curved Cockpit", url: detailed.dashboard || int[0] || vehicle.media.heroImage, category: "Interior" },
      { id: "steering", label: "M Steering Wheel", url: detailed.steeringWheel || int[0] || vehicle.media.heroImage, category: "Interior" },
      { id: "seats", label: "Merino Leather Seats", url: detailed.seats || int[1] || int[0] || vehicle.media.heroImage, category: "Interior" },
      { id: "boot", label: "Boot Space", url: detailed.bootSpace || int[0] || vehicle.media.heroImage, category: "Interior" },
      { id: "engine", label: "Engine Bay", url: detailed.engineBay || ext[0] || vehicle.media.heroImage, category: "Engineering" },
      { id: "wheels", label: "Wheel Design", url: detailed.wheelDesign || ext[0] || vehicle.media.heroImage, category: "Exterior" },
      { id: "headlights", label: "Iconic Laserlights", url: detailed.headlights || ext[0] || vehicle.media.heroImage, category: "Exterior" },
      { id: "night", label: "Night Illumination", url: detailed.nightView || ext[1] || vehicle.media.heroImage, category: "Exterior" },
    ];
  }, [vehicle]);

  // Compute City Pricing List
  const cityPrices = useMemo(() => {
    if (vehicle.cityWisePricing && vehicle.cityWisePricing.length > 0) {
      return vehicle.cityWisePricing;
    }
    const base = vehicle.price;
    return [
      { city: "New York, USA", exShowroom: base, onRoadEstimate: Math.round(base * 1.09) },
      { city: "London, UK", exShowroom: Math.round(base * 0.82), onRoadEstimate: Math.round(base * 0.90) },
      { city: "Munich, Germany", exShowroom: Math.round(base * 0.92), onRoadEstimate: Math.round(base * 1.11) },
      { city: "Tokyo, Japan", exShowroom: Math.round(base * 135), onRoadEstimate: Math.round(base * 148) },
      { city: "Dubai, UAE", exShowroom: Math.round(base * 3.67), onRoadEstimate: Math.round(base * 3.85) },
      { city: "Mumbai, India", exShowroom: Math.round(base * 83), onRoadEstimate: Math.round(base * 102) },
    ];
  }, [vehicle]);

  // Compute EMI Calculation
  const calculatedEmi = useMemo(() => {
    const principal = vehicle.price * (1 - downPaymentPercent / 100);
    const monthlyRate = interestRate / 12 / 100;
    const emi = (principal * monthlyRate * Math.pow(1 + monthlyRate, loanTenureMonths)) / (Math.pow(1 + monthlyRate, loanTenureMonths) - 1);
    return Math.round(emi);
  }, [vehicle.price, downPaymentPercent, loanTenureMonths, interestRate]);

  // Compatible Accessories
  const compatibleAccessories = useMemo(() => {
    return GENUINE_BMW_ACCESSORIES.filter(
      (acc) => acc.compatibleModels.includes(vehicle.id) || acc.compatibleModels.length === 0
    );
  }, [vehicle]);

  // Related Vehicles
  const relatedVehicles = useMemo(() => {
    return allVehicles.filter((v) => v.id !== vehicle.id && (v.series === vehicle.series || v.category === vehicle.category)).slice(0, 3);
  }, [allVehicles, vehicle]);

  // Apply Discount Coupon
  const handleApplyCoupon = () => {
    if (couponCode.toUpperCase() === "BMWVIP2026" || couponCode.toUpperCase() === "MPOWER5000") {
      setAppliedCoupon({ code: couponCode.toUpperCase(), discount: 2500 });
    } else {
      alert("Invalid code. Try using 'BMWVIP2026' or 'MPOWER5000'");
    }
  };

  // Send Genius Chat Message
  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputChatMessage.trim()) return;

    const userText = inputChatMessage;
    setChatMessages((prev) => [...prev, { sender: "user", text: userText }]);
    setInputChatMessage("");

    setTimeout(() => {
      let geniusReply = `Regarding the ${vehicle.name}: It features an impressive ${vehicle.specs.horsepower} HP powertrain and top speed of ${vehicle.specs.topSpeedKmh} km/h. Would you like to schedule a personal test drive or build your configuration in 3D?`;
      if (userText.toLowerCase().includes("price") || userText.toLowerCase().includes("cost")) {
        geniusReply = `The ex-showroom price for the ${vehicle.name} starts at $${vehicle.price.toLocaleString()}. Estimated on-road price is $${vehicle.onRoadPriceEstimate.toLocaleString()} with monthly EMI options starting from $${calculatedEmi}/mo.`;
      } else if (userText.toLowerCase().includes("test drive") || userText.toLowerCase().includes("book")) {
        geniusReply = `Excellent choice! You can click the 'Schedule Test Drive' button right now to confirm your VIP slot with your local BMW dealer.`;
      }
      setChatMessages((prev) => [...prev, { sender: "genius", text: geniusReply }]);
    }, 800);
  };

  return (
    <div className="space-y-8 animate-fade-in pb-16">
      {/* Top Header Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/80 border border-white/10 p-4 rounded-3xl backdrop-blur-2xl">
        <button
          onClick={onBackToCatalogue}
          className="inline-flex items-center space-x-2 text-xs font-bold text-blue-400 hover:text-white bg-blue-600/10 border border-blue-500/20 px-4 py-2 rounded-xl transition"
        >
          <span>← Back to Vehicle Catalogue</span>
        </button>

        <div className="flex items-center space-x-2">
          <span className="px-3 py-1 rounded-full bg-blue-600/20 border border-blue-400/30 text-blue-300 text-[10px] font-mono uppercase font-bold tracking-widest">
            {vehicle.brand} • {vehicle.series}
          </span>
          <span className="text-white/40 text-xs font-mono">• VIN Example: {vehicle.overviewInfo?.vinExample || `WBA${vehicle.id.toUpperCase().replace(/-/g, "")}2026`}</span>
        </div>

        {/* Quick Action Button Group */}
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsVRModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-extrabold uppercase tracking-wider shadow-lg shadow-purple-600/30 transition transform hover:scale-[1.02] border border-purple-400/30 flex items-center space-x-1.5"
          >
            <span>🥽</span>
            <span>Launch VR Mode</span>
          </button>
          <VRModeToggle vehicle={vehicle} allVehicles={allVehicles} compact={true} />
          <button
            onClick={() => onOpenRadarCompare(vehicle)}
            className="px-4 py-2 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-400/40 text-purple-300 text-xs font-bold transition flex items-center space-x-1.5"
          >
            <span>📊 Compare Specs</span>
          </button>
          <button
            onClick={() => onSelectConfigure(vehicle)}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-black uppercase tracking-wider shadow-lg shadow-blue-600/30 transition transform hover:scale-[1.02]"
          >
            3D Configurator
          </button>
        </div>
      </div>

      {/* Main Showcase Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 7 Columns: Dynamic Angle Media Player & Image Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative group bg-slate-950 border border-white/15 rounded-3xl overflow-hidden shadow-2xl aspect-[16/10] flex items-center justify-center">
            <img
              src={activeImageUrl}
              alt={vehicle.name}
              className="w-full h-full object-cover transition-all duration-500 group-hover:scale-105"
              style={getClimateFilterStyle(climateMode, climateIntensity)}
            />

            {/* Weather Particle & Atmosphere FX Overlay */}
            <ClimateOverlay mode={climateMode} intensity={climateIntensity} />

            {/* Overlaid Badges */}
            <div className="absolute top-4 left-4 flex flex-col space-y-2 z-20">
              <span className="px-3 py-1 rounded-full bg-black/70 border border-white/20 text-white text-[10px] font-mono uppercase font-bold backdrop-blur-md">
                📸 {galleryAngles.find((a) => a.url === activeImageUrl)?.label || "Hero View"}
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[10px] font-mono font-bold backdrop-blur-md">
                {vehicle.availableInStock ? "✓ In Showroom Inventory" : "Order Custom Production"}
              </span>
            </div>

            {/* Zoom & VR Mode Buttons */}
            <div className="absolute top-4 right-4 flex items-center space-x-2 z-20">
              <button
                onClick={() => setIsVRModalOpen(true)}
                className="bg-purple-600/90 hover:bg-purple-500 text-white px-3 py-2 rounded-full border border-purple-400/50 backdrop-blur-md transition transform hover:scale-105 flex items-center space-x-1.5 text-xs font-bold font-mono shadow-lg shadow-purple-600/30"
                title="Launch Immersive VR 3D Mode"
              >
                <span>🥽</span>
                <span>VR 3D View</span>
              </button>
              <button
                onClick={() => {
                  setZoomLevel(1);
                  setIsZoomModalOpen(true);
                }}
                className="bg-black/60 hover:bg-black text-white p-3 rounded-full border border-white/20 backdrop-blur-md transition transform hover:scale-110"
                title="Full Screen High-Res Zoom Viewer"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                </svg>
              </button>
            </div>

            {/* Dynamic Bottom Watermark */}
            <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 rounded-2xl z-20">
              <div>
                <h1 className="text-xl md:text-2xl font-black text-white uppercase tracking-tight">{vehicle.name}</h1>
                <p className="text-xs text-blue-300 font-mono font-medium">{vehicle.tagline}</p>
              </div>
              <div className="text-right font-mono">
                <div className="text-xs text-white/50">Ex-Showroom Price</div>
                <div className="text-xl font-black text-blue-400">${vehicle.price.toLocaleString()}</div>
              </div>
            </div>
          </div>

          {/* Climate & Environment Control Panel Toggle */}
          <ClimateEnvironmentToggle
            currentMode={climateMode}
            intensity={climateIntensity}
            onModeChange={setClimateMode}
            onIntensityChange={setClimateIntensity}
          />

          {/* Gallery Angle Thumbnails Selector */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-mono text-white/60">
              <span className="font-bold uppercase tracking-wider text-blue-300">
                ★ MULTI-ANGLE IMAGE GALLERY ({galleryAngles.length} VIEWS)
              </span>
              <span>Click thumbnail to inspect angle</span>
            </div>

            <div className="flex items-center space-x-3 overflow-x-auto pb-2 scrollbar-none">
              {galleryAngles.map((angle) => {
                const isActive = activeImageUrl === angle.url;
                return (
                  <button
                    key={angle.id}
                    onClick={() => {
                      setActiveImageCategory(angle.id);
                      setActiveImageUrl(angle.url);
                    }}
                    className={`relative flex-shrink-0 w-24 h-16 rounded-2xl overflow-hidden border-2 transition-all ${
                      isActive ? "border-blue-400 scale-105 shadow-lg shadow-blue-500/30" : "border-white/10 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img src={angle.url} alt={angle.label} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 flex items-end p-1">
                      <span className="text-[9px] font-mono text-white font-bold truncate leading-tight">{angle.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 5 Columns: Key Specifications Quick Cards & Purchase Options */}
        <div className="lg:col-span-5 space-y-6 bg-slate-900/60 border border-white/10 p-6 rounded-3xl backdrop-blur-2xl">
          {/* Price & On-Road Estimate */}
          <div className="space-y-2 border-b border-white/10 pb-4">
            <div className="flex justify-between items-baseline">
              <div>
                <span className="text-xs font-mono text-white/50 uppercase">Starting Ex-Showroom</span>
                <div className="text-3xl font-black text-white">${vehicle.price.toLocaleString()}</div>
              </div>
              <div className="text-right">
                <span className="text-xs font-mono text-white/50 uppercase">Est. On-Road Price</span>
                <div className="text-lg font-bold text-emerald-400">${vehicle.onRoadPriceEstimate.toLocaleString()}</div>
              </div>
            </div>

            {appliedCoupon && (
              <div className="p-2 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold flex justify-between items-center">
                <span>Coupon Applied ({appliedCoupon.code})</span>
                <span>-${appliedCoupon.discount.toLocaleString()} Saved</span>
              </div>
            )}
          </div>

          {/* Quick Specs Grid */}
          <div className="grid grid-cols-2 gap-3 text-xs font-mono">
            <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
              <span className="text-white/40 block text-[10px] uppercase">Engine Powertrain</span>
              <span className="font-bold text-white text-xs block truncate">{vehicle.specs.engine}</span>
            </div>

            <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
              <span className="text-white/40 block text-[10px] uppercase">Max Power</span>
              <span className="font-bold text-blue-400 text-sm block">{vehicle.specs.horsepower} HP / {vehicle.specs.torqueNm} Nm</span>
            </div>

            <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
              <span className="text-white/40 block text-[10px] uppercase">0-100 km/h Acceleration</span>
              <span className="font-bold text-rose-400 text-sm block">{vehicle.specs.acceleration0100} Seconds</span>
            </div>

            <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
              <span className="text-white/40 block text-[10px] uppercase">Top Speed</span>
              <span className="font-bold text-purple-400 text-sm block">{vehicle.specs.topSpeedKmh} KM/H</span>
            </div>
          </div>

          {/* Color Preview Swatches */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-white/80 uppercase font-mono block">
              Exterior Color Finish: <span className="text-blue-300">{vehicle.colors[selectedColorIndex]?.name}</span>
            </label>
            <div className="flex items-center space-x-3">
              {vehicle.colors.map((color, idx) => (
                <button
                  key={color.name}
                  onClick={() => setSelectedColorIndex(idx)}
                  className={`w-8 h-8 rounded-full border-2 transition transform hover:scale-110 ${
                    selectedColorIndex === idx ? "border-blue-400 ring-2 ring-blue-400/50 scale-110" : "border-white/20 opacity-80"
                  }`}
                  style={{ backgroundColor: color.hex }}
                  title={color.name}
                />
              ))}
            </div>
          </div>

          {/* Primary Call to Action Buttons */}
          <div className="space-y-3 pt-2">
            <button
              onClick={() => onSelectConfigure(vehicle)}
              className="w-full py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-blue-600/30 transition transform active:scale-95 flex items-center justify-center space-x-2"
            >
              <span>🎨 Configure & Order Vehicle</span>
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => onBookTestDrive(vehicle)}
                className="py-3 px-4 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-bold text-xs uppercase transition text-center"
              >
                Schedule Test Drive
              </button>

              <button
                onClick={() => setIsBrochureModalOpen(true)}
                className="py-3 px-4 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-bold text-xs uppercase transition text-center"
              >
                📄 Brochure PDF
              </button>
            </div>

            <button
              onClick={() => setIsLiveChatOpen(true)}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-xs font-bold text-blue-300 flex items-center justify-center space-x-2 transition"
            >
              <span>💬 Chat Live with BMW Genius</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tabs Navigation for Comprehensive Specs & Info */}
      <div className="space-y-6">
        <div className="flex border-b border-white/10 overflow-x-auto scrollbar-none space-x-2">
          {[
            { id: "overview", label: "Overview & Telemetry" },
            { id: "dyno", label: "⚡ D3 Dyno & Power Curves" },
            { id: "evolution", label: "📜 Model Evolution & Heritage" },
            { id: "heatmap", label: "🔥 D3 Benchmark Heatmap" },
            { id: "maintenance", label: "🛠️ AI Predictive Maintenance" },
            { id: "specs", label: "Full Specifications Matrix" },
            { id: "features", label: "Features & Safety Awards" },
            { id: "pricing", label: "City Prices & EMI Calculator" },
            { id: "offers", label: "Offers & Coupons" },
            { id: "reviews", label: "Ratings & Reviews" },
            { id: "parts", label: "Genuine Parts & Accessories" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-3 px-5 text-xs font-mono font-bold uppercase transition whitespace-nowrap border-b-2 ${
                activeTab === tab.id
                  ? "border-blue-500 text-blue-400 bg-blue-500/10 rounded-t-xl"
                  : "border-transparent text-white/60 hover:text-white hover:border-white/20"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: OVERVIEW & VARIANTS + D3 HEATMAP SUMMARY */}
        {activeTab === "overview" && (
          <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-900/60 border border-white/10 p-6 rounded-3xl space-y-4">
                <h3 className="text-lg font-black text-white uppercase tracking-tight">BMW Model Overview</h3>
                <p className="text-xs text-white/80 leading-relaxed">
                  {vehicle.overviewInfo?.description ||
                    `${vehicle.name} embodies the zenith of BMW performance engineering. Engineered for drivers who refuse to compromise, this vehicle merges dynamic power, cutting-edge digital connectivity, and refined luxury.`}
                </p>

                <div className="space-y-2 pt-2">
                  <h4 className="text-xs font-mono font-bold text-blue-400 uppercase">Key Vehicle Highlights</h4>
                  <ul className="space-y-1.5 text-xs text-white/80">
                    {(
                      vehicle.overviewInfo?.highlights || [
                        `BMW TwinPower Turbo Powertrain delivering ${vehicle.specs.horsepower} HP`,
                        `BMW Curved Display with Operating System 8.5 & QuickSelect`,
                        `0-100 km/h achieved in ${vehicle.specs.acceleration0100} seconds`,
                        `Comprehensive ADAS Level 2+ Driving Assistant Professional`,
                      ]
                    ).map((h, i) => (
                      <li key={i} className="flex items-start space-x-2">
                        <span className="text-blue-400">✓</span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="bg-slate-900/60 border border-white/10 p-6 rounded-3xl space-y-4">
                <h3 className="text-lg font-black text-white uppercase tracking-tight">Model Information & Variants</h3>

                <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                  <div className="p-3 bg-white/5 border border-white/10 rounded-2xl">
                    <span className="text-white/40 block text-[10px] uppercase">Original Launch Year</span>
                    <span className="font-bold text-white">{vehicle.overviewInfo?.launchYear || 2023}</span>
                  </div>
                  <div className="p-3 bg-white/5 border border-white/10 rounded-2xl">
                    <span className="text-white/40 block text-[10px] uppercase">Latest Model Year</span>
                    <span className="font-bold text-white">{vehicle.overviewInfo?.latestModelYear || 2026}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-mono font-bold text-white/60 uppercase block">Available Trim Levels & Variants</span>
                  <div className="flex flex-wrap gap-2">
                    {(
                      vehicle.overviewInfo?.availableVariants || [
                        "Base M Sport Edition",
                        "xDrive All-Wheel Drive",
                        "Competition Track Package",
                        "Individual Luxury Line",
                      ]
                    ).map((variant, i) => (
                      <span key={i} className="px-3 py-1.5 rounded-xl bg-blue-600/20 border border-blue-400/30 text-blue-300 text-xs font-mono font-bold">
                        {variant}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-white/10">
                  <span className="text-xs font-mono font-bold text-white/60 uppercase block">Global Country Availability</span>
                  <div className="flex flex-wrap gap-2">
                    {(
                      vehicle.overviewInfo?.countryAvailability || [
                        "Germany",
                        "United States",
                        "United Kingdom",
                        "Japan",
                        "UAE",
                        "India",
                        "Canada",
                      ]
                    ).map((country, i) => (
                      <span key={i} className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-white/80 text-[11px] font-mono">
                        🌐 {country}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Embedded D3 Performance Telemetry & Dyno Dashboard */}
            <D3PerformanceDashboard vehicle={vehicle} />

            {/* Embedded Historical Model Evolution Timeline */}
            <ModelEvolutionTimeline vehicle={vehicle} />

            {/* Embedded D3 Performance Heatmap Section */}
            <D3VehicleHeatmap
              currentVehicle={vehicle}
              allVehicles={allVehicles}
              onSelectVehicle={(v) => {
                // If clicked a peer vehicle in the heatmap
                onSelectConfigure(v);
              }}
            />

            {/* Embedded AI Predictive Maintenance Section */}
            <PredictiveMaintenancePanel vehicle={vehicle} />
          </div>
        )}

        {/* TAB: D3 DYNO POWER & TORQUE CURVES */}
        {activeTab === "dyno" && (
          <div className="animate-fade-in space-y-4">
            <D3PerformanceDashboard vehicle={vehicle} />
          </div>
        )}

        {/* TAB: MODEL EVOLUTION & HERITAGE */}
        {activeTab === "evolution" && (
          <div className="animate-fade-in space-y-4">
            <ModelEvolutionTimeline vehicle={vehicle} />
          </div>
        )}

        {/* TAB 2: D3 DYNAMIC PERFORMANCE HEATMAP (STANDALONE FULL VIEW) */}
        {activeTab === "heatmap" && (
          <div className="animate-fade-in space-y-4">
            <D3VehicleHeatmap
              currentVehicle={vehicle}
              allVehicles={allVehicles}
              onSelectVehicle={(v) => {
                onSelectConfigure(v);
              }}
            />
          </div>
        )}

        {/* TAB 3: AI PREDICTIVE MAINTENANCE TELEMETRY */}
        {activeTab === "maintenance" && (
          <div className="animate-fade-in space-y-4">
            <PredictiveMaintenancePanel vehicle={vehicle} />
          </div>
        )}

        {/* TAB 2: SPECIFICATIONS MATRIX */}
        {activeTab === "specs" && (
          <div className="bg-slate-900/60 border border-white/10 p-6 rounded-3xl space-y-6 animate-fade-in">
            <h3 className="text-lg font-black text-white uppercase tracking-tight">Complete Technical Specifications</h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs font-mono">
              {/* Column 1: Engine & Performance */}
              <div className="space-y-3 bg-black/40 p-4 rounded-2xl border border-white/10">
                <h4 className="font-bold text-blue-400 uppercase border-b border-white/10 pb-2">Engine & Performance</h4>
                <div className="space-y-2">
                  <div className="flex justify-between"><span className="text-white/50">Engine Type:</span><span className="text-white font-bold">{vehicle.specs.engine}</span></div>
                  <div className="flex justify-between"><span className="text-white/50">Horsepower:</span><span className="text-blue-300 font-bold">{vehicle.specs.horsepower} HP</span></div>
                  <div className="flex justify-between"><span className="text-white/50">Torque:</span><span className="text-blue-300 font-bold">{vehicle.specs.torqueNm} Nm</span></div>
                  <div className="flex justify-between"><span className="text-white/50">Transmission:</span><span className="text-white font-bold">{vehicle.specs.transmission}</span></div>
                  <div className="flex justify-between"><span className="text-white/50">Drivetrain:</span><span className="text-white font-bold">{vehicle.specs.drivetrain}</span></div>
                  <div className="flex justify-between"><span className="text-white/50">Top Speed:</span><span className="text-rose-400 font-bold">{vehicle.specs.topSpeedKmh} KM/H</span></div>
                  <div className="flex justify-between"><span className="text-white/50">0-100 km/h:</span><span className="text-rose-400 font-bold">{vehicle.specs.acceleration0100}s</span></div>
                </div>
              </div>

              {/* Column 2: Dimensions & Capacity */}
              <div className="space-y-3 bg-black/40 p-4 rounded-2xl border border-white/10">
                <h4 className="font-bold text-purple-400 uppercase border-b border-white/10 pb-2">Dimensions & Capacity</h4>
                <div className="space-y-2">
                  <div className="flex justify-between"><span className="text-white/50">Dimensions:</span><span className="text-white font-bold">{vehicle.specs.dimensions}</span></div>
                  <div className="flex justify-between"><span className="text-white/50">Kurb Weight:</span><span className="text-white font-bold">{vehicle.specs.weightKg} KG</span></div>
                  <div className="flex justify-between"><span className="text-white/50">Seating Capacity:</span><span className="text-white font-bold">{vehicle.specs.seatingCapacity} Passengers</span></div>
                  <div className="flex justify-between"><span className="text-white/50">Boot Capacity:</span><span className="text-white font-bold">{vehicle.specs.bootSpaceLiters} Liters</span></div>
                  <div className="flex justify-between"><span className="text-white/50">Doors:</span><span className="text-white font-bold">{vehicle.extendedSpecs?.doors || 4} Doors</span></div>
                  <div className="flex justify-between"><span className="text-white/50">Turning Radius:</span><span className="text-white font-bold">{vehicle.extendedSpecs?.turningRadiusMeters || 5.8} Meters</span></div>
                  <div className="flex justify-between"><span className="text-white/50">Ground Clearance:</span><span className="text-white font-bold">{vehicle.extendedSpecs?.groundClearanceMm || 140} mm</span></div>
                </div>
              </div>

              {/* Column 3: Chassis, Suspension & Fuel/EV */}
              <div className="space-y-3 bg-black/40 p-4 rounded-2xl border border-white/10">
                <h4 className="font-bold text-emerald-400 uppercase border-b border-white/10 pb-2">Chassis & Efficiency</h4>
                <div className="space-y-2">
                  <div className="flex justify-between"><span className="text-white/50">Fuel / Energy:</span><span className="text-white font-bold">{vehicle.fuelType}</span></div>
                  <div className="flex justify-between"><span className="text-white/50">Fuel Economy:</span><span className="text-emerald-300 font-bold">{vehicle.specs.fuelEconomy}</span></div>
                  {vehicle.specs.batteryCapacityKm && (
                    <div className="flex justify-between"><span className="text-white/50">EV Range:</span><span className="text-emerald-400 font-bold">{vehicle.specs.batteryCapacityKm} KM</span></div>
                  )}
                  {vehicle.specs.chargingTimeMins && (
                    <div className="flex justify-between"><span className="text-white/50">Fast Charge (10-80%):</span><span className="text-emerald-400 font-bold">{vehicle.specs.chargingTimeMins} Minutes</span></div>
                  )}
                  <div className="flex justify-between"><span className="text-white/50">Suspension:</span><span className="text-white font-bold truncate">{vehicle.extendedSpecs?.suspension || "Adaptive M Suspension"}</span></div>
                  <div className="flex justify-between"><span className="text-white/50">Brakes:</span><span className="text-white font-bold truncate">{vehicle.extendedSpecs?.brakes || "M Compound Brakes"}</span></div>
                  <div className="flex justify-between"><span className="text-white/50">Tyres:</span><span className="text-white font-bold truncate">{vehicle.extendedSpecs?.tyres || "Michelin Pilot Sport 4S"}</span></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: FEATURES & SAFETY */}
        {activeTab === "features" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
            <div className="bg-slate-900/60 border border-white/10 p-6 rounded-3xl space-y-4">
              <h3 className="text-lg font-black text-white uppercase tracking-tight">Digital Cockpit & Technology Features</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {vehicle.techFeatures.concat([
                  "BMW iDrive 8.5 with QuickSelect",
                  "Head-Up Display with Augmented Reality",
                  "Wireless Apple CarPlay & Android Auto",
                  "Harman Kardon / Bowers & Wilkins Sound",
                  "Panoramic Sky Lounge LED Roof",
                  "360° Surround View Camera",
                ]).map((feat, idx) => (
                  <div key={idx} className="p-3 bg-white/5 border border-white/10 rounded-2xl flex items-center space-x-2">
                    <span className="text-blue-400 text-sm">✦</span>
                    <span className="text-white font-bold">{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-900/60 border border-white/10 p-6 rounded-3xl space-y-4">
              <h3 className="text-lg font-black text-white uppercase tracking-tight">Safety & Driver Assistance</h3>
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-400/30 flex items-center space-x-3 text-xs">
                <span className="text-2xl">🏆</span>
                <div>
                  <div className="font-bold text-emerald-300 uppercase">Euro NCAP 5-Star Safety Rating</div>
                  <div className="text-white/70">Top Safety Pick+ Award with Active Protection System and Proactive Occupant Safeguards.</div>
                </div>
              </div>

              <div className="space-y-2 text-xs font-mono">
                <span className="text-white/50 uppercase block">Active ADAS Features</span>
                <ul className="space-y-2">
                  {vehicle.safetyFeatures.concat(vehicle.adasFeatures).map((sf, idx) => (
                    <li key={idx} className="p-2.5 rounded-xl bg-black/40 border border-white/10 text-white flex justify-between items-center">
                      <span>{sf}</span>
                      <span className="text-[10px] text-emerald-400 font-bold px-2 py-0.5 rounded bg-emerald-500/20">Active</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: CITY PRICING & EMI CALCULATOR */}
        {activeTab === "pricing" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
            {/* Left 6 cols: City Prices */}
            <div className="lg:col-span-6 bg-slate-900/60 border border-white/10 p-6 rounded-3xl space-y-4">
              <h3 className="text-lg font-black text-white uppercase tracking-tight">City-Wise On-Road Pricing</h3>
              <div className="space-y-2 font-mono text-xs">
                {cityPrices.map((cp, idx) => (
                  <div key={idx} className="p-3 rounded-2xl bg-white/5 border border-white/10 flex justify-between items-center">
                    <div>
                      <div className="font-bold text-white">{cp.city}</div>
                      <div className="text-[10px] text-white/40">Ex-Showroom: ${cp.exShowroom.toLocaleString()}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-blue-400">${cp.onRoadEstimate.toLocaleString()}</div>
                      <div className="text-[10px] text-emerald-400 font-bold">Includes Tax & Reg.</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right 6 cols: EMI Calculator */}
            <div className="lg:col-span-6 bg-slate-900/60 border border-white/10 p-6 rounded-3xl space-y-4">
              <h3 className="text-lg font-black text-white uppercase tracking-tight">Finance & EMI Calculator</h3>

              <div className="space-y-4 text-xs font-mono">
                {/* Down payment Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-white/60">Down Payment ({downPaymentPercent}%):</span>
                    <span className="text-blue-300 font-bold">${Math.round(vehicle.price * (downPaymentPercent / 100)).toLocaleString()}</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="50"
                    step="5"
                    value={downPaymentPercent}
                    onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
                    className="w-full accent-blue-500"
                  />
                </div>

                {/* Tenure Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-white/60">Loan Tenure:</span>
                    <span className="text-purple-300 font-bold">{loanTenureMonths} Months ({loanTenureMonths / 12} Years)</span>
                  </div>
                  <input
                    type="range"
                    min="24"
                    max="84"
                    step="12"
                    value={loanTenureMonths}
                    onChange={(e) => setLoanTenureMonths(Number(e.target.value))}
                    className="w-full accent-purple-500"
                  />
                </div>

                {/* Interest Rate */}
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-white/60">Interest Rate:</span>
                    <span className="text-emerald-300 font-bold">{interestRate}% p.a.</span>
                  </div>
                  <input
                    type="range"
                    min="4.5"
                    max="10.5"
                    step="0.5"
                    value={interestRate}
                    onChange={(e) => setInterestRate(Number(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </div>

                {/* Result Box */}
                <div className="p-4 rounded-2xl bg-blue-600/20 border border-blue-400/40 text-center space-y-1">
                  <span className="text-[10px] text-blue-200 uppercase font-bold">Estimated Monthly EMI</span>
                  <div className="text-3xl font-black text-white">${calculatedEmi.toLocaleString()} <span className="text-xs font-normal text-white/60">/ month</span></div>
                  <p className="text-[10px] text-white/50">Subject to credit approval with BMW Financial Services.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: OFFERS & COUPONS */}
        {activeTab === "offers" && (
          <div className="bg-slate-900/60 border border-white/10 p-6 rounded-3xl space-y-6 animate-fade-in">
            <h3 className="text-lg font-black text-white uppercase tracking-tight">Active Offers & Discount Support</h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
              <div className="p-4 rounded-2xl bg-blue-600/10 border border-blue-400/30 space-y-2">
                <span className="px-2 py-0.5 rounded bg-blue-500 text-white font-bold text-[9px]">SEASONAL</span>
                <div className="font-bold text-white text-sm">Festive Celebration Cash Discount</div>
                <div className="text-blue-300 font-bold text-lg">-${(vehicle.offers?.seasonalDiscount || 2000).toLocaleString()}</div>
              </div>

              <div className="p-4 rounded-2xl bg-purple-600/10 border border-purple-400/30 space-y-2">
                <span className="px-2 py-0.5 rounded bg-purple-500 text-white font-bold text-[9px]">EXCHANGE</span>
                <div className="font-bold text-white text-sm">Trade-In Exchange Bonus</div>
                <div className="text-purple-300 font-bold text-lg">-${(vehicle.offers?.exchangeBonus || 1500).toLocaleString()}</div>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-600/10 border border-emerald-400/30 space-y-2">
                <span className="px-2 py-0.5 rounded bg-emerald-500 text-white font-bold text-[9px]">CORPORATE</span>
                <div className="font-bold text-white text-sm">BMW Partner Corporate Rebate</div>
                <div className="text-emerald-300 font-bold text-lg">-${(vehicle.offers?.corporateDiscount || 1000).toLocaleString()}</div>
              </div>
            </div>

            {/* Coupon Code Input */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 max-w-xl">
              <div className="space-y-1 w-full">
                <label className="text-xs font-mono font-bold text-white/70 uppercase">Apply Promo Coupon Code</label>
                <input
                  type="text"
                  placeholder="Enter BMWVIP2026 or MPOWER5000"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl bg-black/60 border border-white/15 text-white font-mono text-xs focus:outline-none focus:border-blue-400"
                />
              </div>
              <button
                onClick={handleApplyCoupon}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase transition whitespace-nowrap self-end"
              >
                Apply
              </button>
            </div>
          </div>
        )}

        {/* TAB 6: RATINGS & REVIEWS */}
        {activeTab === "reviews" && (
          <div className="bg-slate-900/60 border border-white/10 p-6 rounded-3xl space-y-6 animate-fade-in">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h3 className="text-lg font-black text-white uppercase tracking-tight">Customer & Expert Ratings</h3>
                <p className="text-xs text-white/60">Based on {vehicle.reviewsCount} verified owner ratings</p>
              </div>
              <div className="flex items-center space-x-2 bg-blue-600/20 px-4 py-2 rounded-2xl border border-blue-400/30">
                <span className="text-2xl font-black text-blue-300">{vehicle.rating}</span>
                <span className="text-yellow-400 text-sm">★★★★★</span>
              </div>
            </div>

            {/* Rating Category breakdown */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
              <div className="p-3 bg-white/5 rounded-2xl border border-white/10">
                <span className="text-white/40 block text-[10px] uppercase">Performance</span>
                <span className="font-bold text-white text-sm">{vehicle.ratingBreakdown.performance} / 5.0</span>
              </div>
              <div className="p-3 bg-white/5 rounded-2xl border border-white/10">
                <span className="text-white/40 block text-[10px] uppercase">Comfort & Ride</span>
                <span className="font-bold text-white text-sm">{vehicle.ratingBreakdown.comfort} / 5.0</span>
              </div>
              <div className="p-3 bg-white/5 rounded-2xl border border-white/10">
                <span className="text-white/40 block text-[10px] uppercase">Safety</span>
                <span className="font-bold text-white text-sm">{vehicle.ratingBreakdown.safety} / 5.0</span>
              </div>
              <div className="p-3 bg-white/5 rounded-2xl border border-white/10">
                <span className="text-white/40 block text-[10px] uppercase">Value for Money</span>
                <span className="font-bold text-white text-sm">{vehicle.ratingBreakdown.valueForMoney} / 5.0</span>
              </div>
            </div>

            {/* Pros and Cons */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-400/30 space-y-2">
                <h4 className="font-bold text-emerald-300 uppercase font-mono">★ What Owners Love (Pros)</h4>
                <ul className="space-y-1 text-white/80">
                  {(
                    vehicle.prosAndCons?.pros || [
                      "Exceptional handling balance and communicative steering response",
                      "TwinPower Turbo acceleration with instant torque delivery",
                      "Impeccable build quality and intuitive Curved Display UI",
                    ]
                  ).map((p, i) => (
                    <li key={i}>• {p}</li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-400/30 space-y-2">
                <h4 className="font-bold text-rose-300 uppercase font-mono">⚠️ Considerations (Cons)</h4>
                <ul className="space-y-1 text-white/80">
                  {(
                    vehicle.prosAndCons?.cons || [
                      "Firm M Sport suspension on broken city tarmac",
                      "Premium option packages add up quickly to initial base price",
                    ]
                  ).map((c, i) => (
                    <li key={i}>• {c}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: GENUINE PARTS & ACCESSORIES */}
        {activeTab === "parts" && (
          <div className="bg-slate-900/60 border border-white/10 p-6 rounded-3xl space-y-6 animate-fade-in">
            <div className="flex justify-between items-center border-b border-white/10 pb-4">
              <div>
                <h3 className="text-lg font-black text-white uppercase tracking-tight">Compatible Genuine BMW Parts & Accessories</h3>
                <p className="text-xs text-white/60">Factory-engineered accessories fitted specifically for {vehicle.name}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {compatibleAccessories.map((acc) => (
                <div key={acc.id} className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                  <img src={acc.image} alt={acc.partName} className="w-full h-32 object-cover rounded-xl" />
                  <div>
                    <div className="text-[10px] text-blue-400 font-mono font-bold uppercase">{acc.category} • Part #{acc.partNumber}</div>
                    <h4 className="font-bold text-white text-xs line-clamp-1">{acc.partName}</h4>
                    <p className="text-[11px] text-white/60 line-clamp-2 mt-1">{acc.description}</p>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-white/10">
                    <span className="text-sm font-black text-blue-300">${acc.price.toLocaleString()}</span>
                    <button className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-[10px] uppercase transition">
                      Order Accessory
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Related BMW Models Carousel */}
      {relatedVehicles.length > 0 && (
        <div className="space-y-4 pt-4 border-t border-white/10">
          <h3 className="text-base font-black text-white uppercase tracking-wider">Similar & Recommended BMW Models</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {relatedVehicles.map((rel) => (
              <div
                key={rel.id}
                onClick={() => {
                  onSelectConfigure(rel);
                }}
                className="p-4 rounded-2xl bg-slate-900 border border-white/10 hover:border-blue-400/50 transition cursor-pointer space-y-3 group"
              >
                <img src={rel.media.heroImage} alt={rel.name} className="w-full h-36 object-cover rounded-xl group-hover:scale-105 transition" />
                <div>
                  <div className="text-[10px] text-blue-400 font-mono font-bold uppercase">{rel.series}</div>
                  <h4 className="font-bold text-white text-xs line-clamp-1">{rel.name}</h4>
                  <div className="text-xs text-blue-300 font-mono font-bold mt-1">${rel.price.toLocaleString()}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FULLSCREEN HIGH-RES ZOOM LIGHTBOX MODAL */}
      {isZoomModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-2xl p-4">
          <button
            onClick={() => setIsZoomModalOpen(false)}
            className="absolute top-6 right-6 text-white text-xl font-bold bg-white/10 p-3 rounded-full border border-white/20 hover:bg-white/20 transition z-10"
          >
            ✕
          </button>

          <div className="relative max-w-6xl max-h-[90vh] flex flex-col items-center justify-center overflow-hidden rounded-2xl">
            <div className="relative overflow-hidden rounded-2xl">
              <img
                src={activeImageUrl}
                alt="Zoom view"
                className="max-w-full max-h-[80vh] object-contain transition-transform duration-300 rounded-2xl"
                style={{
                  transform: `scale(${zoomLevel})`,
                  ...getClimateFilterStyle(climateMode, climateIntensity),
                }}
              />
              <ClimateOverlay mode={climateMode} intensity={climateIntensity} />
            </div>

            {/* Zoom Controls Bar */}
            <div className="mt-4 flex items-center space-x-4 bg-black/80 border border-white/20 px-6 py-2.5 rounded-full backdrop-blur-md">
              <button
                onClick={() => setZoomLevel((z) => Math.max(0.8, z - 0.2))}
                className="text-white font-bold text-sm hover:text-blue-400"
              >
                🔍 -
              </button>
              <span className="text-xs font-mono text-white font-bold">{Math.round(zoomLevel * 100)}%</span>
              <button
                onClick={() => setZoomLevel((z) => Math.min(3, z + 0.2))}
                className="text-white font-bold text-sm hover:text-blue-400"
              >
                🔍 +
              </button>
              <button
                onClick={() => setZoomLevel(1)}
                className="text-xs font-mono text-blue-300 hover:text-white"
              >
                Reset Zoom
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BROCHURE DOWNLOAD PREVIEW MODAL */}
      {isBrochureModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-2xl p-4">
          <div className="bg-slate-950 border border-white/15 rounded-3xl max-w-lg w-full p-6 space-y-4 relative text-center">
            <button
              onClick={() => setIsBrochureModalOpen(false)}
              className="absolute top-4 right-4 text-white/50 hover:text-white"
            >
              ✕
            </button>
            <div className="text-4xl">📄</div>
            <h3 className="text-xl font-black text-white uppercase">{vehicle.name} Official Brochure</h3>
            <p className="text-xs text-white/60">
              Download the 2026 digital specification PDF brochure containing high-res photography, complete color swatch books, and technical engineering sheets.
            </p>

            <button
              onClick={() => {
                alert(`Official ${vehicle.name} Brochure PDF downloaded successfully!`);
                setIsBrochureModalOpen(false);
              }}
              className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase shadow-lg transition"
            >
              Download PDF Brochure (12.4 MB)
            </button>
          </div>
        </div>
      )}

      {/* LIVE PRODUCT GENIUS CHAT WIDGET */}
      {isLiveChatOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-full max-w-sm bg-slate-950 border border-blue-500/40 rounded-3xl shadow-2xl overflow-hidden animate-scale-up">
          <div className="bg-blue-600 px-4 py-3 flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              <span className="font-bold text-xs text-white uppercase">BMW Genius Live Assistant</span>
            </div>
            <button onClick={() => setIsLiveChatOpen(false)} className="text-white font-bold">✕</button>
          </div>

          <div className="p-4 max-h-64 overflow-y-auto space-y-3 text-xs font-mono">
            {chatMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-2xl max-w-[85%] ${
                  msg.sender === "user" ? "ml-auto bg-blue-600 text-white" : "bg-white/10 text-white/90 border border-white/10"
                }`}
              >
                {msg.text}
              </div>
            ))}
          </div>

          <form onSubmit={handleSendChatMessage} className="p-3 border-t border-white/10 flex space-x-2">
            <input
              type="text"
              placeholder="Ask about specs, price, test drive..."
              value={inputChatMessage}
              onChange={(e) => setInputChatMessage(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white text-xs focus:outline-none focus:border-blue-400"
            />
            <button type="submit" className="px-3 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">
              Send
            </button>
          </form>
        </div>
      )}

      {/* VR 3D Immersive Viewer Modal */}
      <VR3DViewer
        vehicle={vehicle}
        isOpen={isVRModalOpen}
        onClose={() => setIsVRModalOpen(false)}
      />
    </div>
  );
};
