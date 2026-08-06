import React, { useState, useEffect } from "react";
import { VehicleModel, UserProfile, PriceAlert } from "../../types";
import { MagneticCard } from "../ui/MagneticCard";
import { VehicleCardSkeleton } from "./VehicleCardSkeleton";
import { VehicleRadarComparisonModal } from "./VehicleRadarComparisonModal";

interface VehicleCatalogueProps {
  vehicles: VehicleModel[];
  onSelectConfigure: (vehicle: VehicleModel) => void;
  onBookTestDrive: (vehicle: VehicleModel) => void;
  onSelectDetailVehicle?: (vehicle: VehicleModel) => void;
  onOpenRadarCompare?: (vehicleA: VehicleModel, vehicleB?: VehicleModel) => void;
  userProfile?: UserProfile;
  onUpdateProfile?: (updated: Partial<UserProfile>) => void;
}

export const VehicleCatalogue: React.FC<VehicleCatalogueProps> = ({
  vehicles,
  onSelectConfigure,
  onBookTestDrive,
  onSelectDetailVehicle,
  onOpenRadarCompare,
  userProfile,
  onUpdateProfile,
}) => {
  const [selectedBrand, setSelectedBrand] = useState<string>("All");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<number>(5000000);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Simulate skeleton fetching state on initial mount and filter modifications
  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 450);
    return () => clearTimeout(timer);
  }, [selectedBrand, selectedCategory, searchQuery, maxPrice]);

  // Comparison State (up to 3 vehicles)
  const [compareList, setCompareList] = useState<VehicleModel[]>([]);
  const [isCompareDrawerOpen, setIsCompareDrawerOpen] = useState<boolean>(false);

  // Detailed Modal State
  const [detailVehicle, setDetailVehicle] = useState<VehicleModel | null>(null);

  // Price Alert Subscription State
  const [alertVehicle, setAlertVehicle] = useState<VehicleModel | null>(null);
  const [targetPriceInput, setTargetPriceInput] = useState<number>(0);
  const [confirmationMessage, setConfirmationMessage] = useState<string | null>(null);

  const openPriceAlertModal = (v: VehicleModel) => {
    setAlertVehicle(v);
    const existing = userProfile?.priceAlerts?.find((a) => a.vehicleId === v.id);
    setTargetPriceInput(existing ? existing.targetPrice : Math.round(v.price * 0.95));
  };

  const handleSavePriceAlert = () => {
    if (!alertVehicle) return;
    const existingAlerts = userProfile?.priceAlerts || [];
    const isExisting = existingAlerts.some((a) => a.vehicleId === alertVehicle.id);

    let updatedAlerts: PriceAlert[];
    if (isExisting) {
      updatedAlerts = existingAlerts.map((a) =>
        a.vehicleId === alertVehicle.id
          ? { ...a, targetPrice: targetPriceInput, subscribedAt: new Date().toISOString().split("T")[0] }
          : a
      );
    } else {
      const newAlert: PriceAlert = {
        id: `ALERT-${Date.now()}`,
        vehicleId: alertVehicle.id,
        vehicleName: alertVehicle.name,
        targetPrice: targetPriceInput,
        currentPrice: alertVehicle.price,
        subscribedAt: new Date().toISOString().split("T")[0],
        channel: "Email & Instant Push",
      };
      updatedAlerts = [newAlert, ...existingAlerts];
    }

    if (onUpdateProfile) {
      onUpdateProfile({ priceAlerts: updatedAlerts });
    }

    setConfirmationMessage(
      `Price Alert set for ${alertVehicle.name}! You will be notified when MSRP drops below $${targetPriceInput.toLocaleString()}.`
    );
    setAlertVehicle(null);
  };

  const handleRemovePriceAlert = () => {
    if (!alertVehicle) return;
    const existingAlerts = userProfile?.priceAlerts || [];
    const updatedAlerts = existingAlerts.filter((a) => a.vehicleId !== alertVehicle.id);
    if (onUpdateProfile) {
      onUpdateProfile({ priceAlerts: updatedAlerts });
    }
    setConfirmationMessage(`Price Alert removed for ${alertVehicle.name}.`);
    setAlertVehicle(null);
  };

  const brands = ["All BMW", "BMW Sedan", "BMW Coupe & Convertible", "BMW SUV (X Series)", "BMW Electric (i Series)", "BMW M Performance"];
  const categories = ["All", "Sedan Series", "Coupe & Convertible", "SUV (X Series)", "Electric (i Series)", "M Performance"];

  // Filter vehicles
  const filteredVehicles = vehicles.filter((v) => {
    const matchesCategory =
      selectedCategory === "All" ||
      v.bmwCategory === selectedCategory ||
      v.category === selectedCategory;
    const matchesSearch =
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.series.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.specs.engine.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPrice = v.price <= maxPrice;
    return matchesCategory && matchesSearch && matchesPrice;
  });


  const toggleCompare = (vehicle: VehicleModel) => {
    if (compareList.some((item) => item.id === vehicle.id)) {
      setCompareList(compareList.filter((item) => item.id !== vehicle.id));
    } else {
      if (compareList.length >= 3) {
        alert("You can compare up to 3 vehicles simultaneously.");
        return;
      }
      setCompareList([...compareList, vehicle]);
      setIsCompareDrawerOpen(true);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Search & Filter Header */}
      <div className="bg-white/5 border border-white/10 rounded-3xl p-6 shadow-xl backdrop-blur-2xl">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-black text-white tracking-tight uppercase flex items-center space-x-3">
              <span>BMW Global Catalogue</span>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-600/30 text-blue-400 text-xs font-mono font-normal">
                {filteredVehicles.length} MODELS AVAILABLE
              </span>
            </h2>
            <p className="text-xs text-white/60 mt-1">
              Explore every current BMW model available globally—organized by Sedan, Coupe & Convertible, SUV (X Series), Electric (i Series), and M Performance.
            </p>
          </div>

          {/* Compare & Radar Chart Button */}
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setIsCompareDrawerOpen(true)}
              className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-rose-600 hover:from-blue-500 hover:to-rose-500 text-white px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider transition shadow-lg shadow-blue-600/30 border border-white/20 transform hover:scale-[1.03] active:scale-[0.97]"
            >
              <span className="text-sm">📊</span>
              <span>D3 Radar Comparison {compareList.length > 0 ? `(${compareList.length}/3)` : ""}</span>
            </button>
          </div>
        </div>


        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search Box */}
          <div className="md:col-span-1">
            <label className="block text-[10px] uppercase font-bold text-white/50 mb-1">Search Catalogue</label>
            <input
              type="text"
              placeholder="e.g. Aurex Apex, V12, 1000 HP..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-black/30 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400/50"
            />
          </div>

          {/* Brand Filter */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-white/50 mb-1">Brand</label>
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-black/30 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400/50"
            >
              {brands.map((b) => (
                <option key={b} value={b} className="bg-slate-900 text-white">
                  {b}
                </option>
              ))}
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-white/50 mb-1">Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-black/30 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400/50"
            >
              {categories.map((c) => (
                <option key={c} value={c} className="bg-slate-900 text-white">
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Max Price Slider */}
          <div>
            <div className="flex justify-between items-center text-[10px] font-bold text-white/50 mb-1">
              <span>Max Price</span>
              <span className="text-cyan-400 font-mono">${(maxPrice / 1000000).toFixed(2)}M</span>
            </div>
            <input
              type="range"
              min={300000}
              max={5000000}
              step={100000}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Vehicle Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, idx) => (
            <VehicleCardSkeleton key={`skeleton-${idx}`} />
          ))
        ) : filteredVehicles.length === 0 ? (
          <div className="col-span-full py-16 text-center bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 space-y-3">
            <div className="text-4xl">🏎️</div>
            <h3 className="text-lg font-bold text-white uppercase tracking-wider">No Vehicles Found</h3>
            <p className="text-xs text-white/60 max-w-md mx-auto">
              No executive models matched your current filter criteria. Try adjusting your search query or price ceiling.
            </p>
            <button
              onClick={() => {
                setSelectedBrand("All");
                setSelectedCategory("All");
                setSearchQuery("");
                setMaxPrice(5000000);
              }}
              className="mt-2 px-4 py-2 bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-cyan-300 font-bold text-xs rounded-xl transition"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          filteredVehicles.map((vehicle) => {
            const isComparing = compareList.some((item) => item.id === vehicle.id);

          return (
            <MagneticCard
              key={vehicle.id}
              className="bg-white/5 backdrop-blur-2xl border border-white/10 hover:border-cyan-400/50 rounded-3xl overflow-hidden flex flex-col justify-between"
            >
              {/* Media Container */}
              <div className="relative h-60 w-full overflow-hidden bg-slate-950">
                <img
                  src={vehicle.media.heroImage}
                  alt={vehicle.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-[#020617]/30 to-transparent" />

                {/* Brand Badge */}
                <span className="absolute top-4 left-4 bg-cyan-500/20 border border-cyan-400/30 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-cyan-300 backdrop-blur-md">
                  {vehicle.brand}
                </span>

                {/* Compare Checkbox */}
                <button
                  onClick={() => toggleCompare(vehicle)}
                  className={`absolute top-4 right-4 p-2 rounded-full border transition-all text-xs flex items-center space-x-1 ${
                    isComparing
                      ? "bg-cyan-500 border-cyan-400 text-slate-950 font-bold"
                      : "bg-black/40 border-white/15 text-white/80 hover:bg-white/10 backdrop-blur-md"
                  }`}
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4" />
                  </svg>
                  <span className="text-[10px] font-bold">{isComparing ? "In Compare" : "Compare"}</span>
                </button>

                {/* Title overlay */}
                <div className="absolute bottom-3 left-4 right-4">
                  <h3 className="text-lg font-bold text-white tracking-wide">{vehicle.name}</h3>
                  <p className="text-xs text-white/60 line-clamp-1">{vehicle.tagline}</p>
                </div>
              </div>

              {/* Specs Pills */}
              <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                <div className="grid grid-cols-3 gap-2 bg-black/30 p-3 rounded-2xl border border-white/10 text-center text-xs font-mono">
                  <div>
                    <span className="block text-[9px] text-white/40 uppercase">Power</span>
                    <span className="text-cyan-400 font-bold">{vehicle.specs.horsepower} HP</span>
                  </div>
                  <div>
                    <span className="block text-[9px] text-white/40 uppercase">0-60 MPH</span>
                    <span className="text-white font-bold">{vehicle.specs.acceleration060}s</span>
                  </div>
                  <div>
                    <span className="block text-[9px] text-white/40 uppercase">Top Speed</span>
                    <span className="text-indigo-300 font-bold">{vehicle.specs.topSpeedKmh} KM/H</span>
                  </div>
                </div>

                {/* Price & Monthly Lease */}
                <div className="flex justify-between items-center pt-2">
                  <div>
                    <span className="block text-[10px] text-white/40 uppercase font-semibold">Base MSRP</span>
                    <span className="text-lg font-black text-white font-mono">
                      ${vehicle.price.toLocaleString()}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[10px] text-white/40 uppercase font-semibold">Lease From</span>
                    <span className="text-xs font-bold text-cyan-300 font-mono">
                      ${vehicle.financeMonthlyFrom.toLocaleString()}/mo
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="space-y-2 pt-2">
                  {/* Notify Me on Price Change Button */}
                  {(() => {
                    const existingAlert = userProfile?.priceAlerts?.find(
                      (a) => a.vehicleId === vehicle.id
                    );
                    return (
                      <button
                        type="button"
                        onClick={() => openPriceAlertModal(vehicle)}
                        className={`w-full py-2 px-3 rounded-xl text-[11px] font-bold transition flex items-center justify-center space-x-1.5 border ${
                          existingAlert
                            ? "bg-cyan-500/20 text-cyan-300 border-cyan-400/50 hover:bg-cyan-500/30 shadow-sm shadow-cyan-500/10"
                            : "bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border-white/10"
                        }`}
                      >
                        <span>{existingAlert ? "🔔" : "🔕"}</span>
                        <span>
                          {existingAlert
                            ? `Alert Active (<$${existingAlert.targetPrice.toLocaleString()})`
                            : "Notify Me on Price Change"}
                        </span>
                      </button>
                    );
                  })()}

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => onSelectConfigure(vehicle)}
                      className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition shadow-lg shadow-cyan-500/20"
                    >
                      3D Studio
                    </button>

                    <button
                      onClick={() => {
                        if (onSelectDetailVehicle) {
                          onSelectDetailVehicle(vehicle);
                        } else {
                          setDetailVehicle(vehicle);
                        }
                      }}
                      className="w-full py-2.5 rounded-xl bg-blue-600/30 hover:bg-blue-600/50 text-blue-200 font-bold text-xs uppercase tracking-wider border border-blue-400/40 transition backdrop-blur-md"
                    >
                      Full Details Page
                    </button>
                  </div>
                </div>
              </div>
            </MagneticCard>
          );
        })
        )}
      </div>

      {/* VEHICLE DETAIL MODAL */}
      {detailVehicle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-2xl p-4 overflow-y-auto">
          <div className="relative w-full max-w-4xl bg-[#0a1128]/90 border border-white/10 rounded-3xl shadow-2xl p-6 md:p-8 my-8 text-white max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setDetailVehicle(null)}
              className="absolute top-5 right-5 text-white/60 hover:text-white bg-white/10 p-2 rounded-full border border-white/10 transition"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Media Gallery */}
              <div className="space-y-4">
                <img
                  src={detailVehicle.media.heroImage}
                  alt={detailVehicle.name}
                  className="w-full h-64 object-cover rounded-2xl border border-white/10"
                />
                <div className="grid grid-cols-3 gap-2">
                  {detailVehicle.media.exteriorImages.slice(0, 3).map((img, idx) => (
                    <img key={idx} src={img} alt="Exterior" className="w-full h-20 object-cover rounded-xl border border-white/10" />
                  ))}
                </div>
              </div>

              {/* Vehicle Specs Breakdown */}
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">{detailVehicle.brand}</span>
                  <h2 className="text-2xl font-black text-white">{detailVehicle.name}</h2>
                  <p className="text-xs text-white/60 mt-1">{detailVehicle.tagline}</p>
                </div>

                <div className="bg-black/40 p-4 rounded-2xl border border-white/10 space-y-2 text-xs font-mono">
                  <div className="flex justify-between py-1 border-b border-white/10">
                    <span className="text-white/40">Powertrain:</span>
                    <span className="text-white/90">{detailVehicle.specs.engine}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-white/10">
                    <span className="text-white/40">Horsepower:</span>
                    <span className="text-cyan-400 font-bold">{detailVehicle.specs.horsepower} HP</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-white/10">
                    <span className="text-white/40">Torque:</span>
                    <span className="text-white/90">{detailVehicle.specs.torqueNm} Nm</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-white/10">
                    <span className="text-white/40">Acceleration (0-60mph):</span>
                    <span className="text-cyan-300 font-bold">{detailVehicle.specs.acceleration060}s</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-white/10">
                    <span className="text-white/40">Transmission:</span>
                    <span className="text-white/90">{detailVehicle.specs.transmission}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-white/40">Warranty:</span>
                    <span className="text-indigo-300">{detailVehicle.warranty}</span>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <div>
                    <span className="block text-[10px] text-white/40 uppercase font-bold">Price</span>
                    <span className="text-xl font-bold font-mono text-white">${detailVehicle.price.toLocaleString()}</span>
                  </div>

                  <div className="flex space-x-2">
                    <button
                      onClick={() => {
                        setDetailVehicle(null);
                        onBookTestDrive(detailVehicle);
                      }}
                      className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white border border-white/10 transition"
                    >
                      Book Test Drive
                    </button>
                    <button
                      onClick={() => {
                        setDetailVehicle(null);
                        onSelectConfigure(detailVehicle);
                      }}
                      className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-xs font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition"
                    >
                      Configure Now
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* D3 RADAR COMPARISON MODAL */}
      <VehicleRadarComparisonModal
        vehicles={vehicles}
        initialVehicleA={compareList[0] || vehicles[0]}
        initialVehicleB={compareList[1] || vehicles[1] || vehicles[0]}
        isOpen={isCompareDrawerOpen}
        onClose={() => setIsCompareDrawerOpen(false)}
        onSelectConfigure={onSelectConfigure}
      />

      {/* PRICE ALERT MODAL DIALOG */}
      {alertVehicle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-2xl p-4 overflow-y-auto">
          <div className="bg-slate-950 border border-white/15 rounded-3xl p-6 md:p-8 max-w-lg w-full space-y-6 shadow-2xl relative animate-scale-up">
            <button
              type="button"
              onClick={() => setAlertVehicle(null)}
              className="absolute top-6 right-6 text-white/50 hover:text-white text-lg font-bold"
            >
              ✕
            </button>

            <div className="flex items-center space-x-3 border-b border-white/10 pb-4">
              <div className="w-10 h-10 rounded-2xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-xl text-cyan-300 shadow-lg">
                🔔
              </div>
              <div>
                <h3 className="text-lg font-black text-white uppercase tracking-wider">Price Change Alert</h3>
                <p className="text-xs text-white/60">Configure automated market alerts for this model</p>
              </div>
            </div>

            {/* Vehicle Summary */}
            <div className="flex items-center space-x-4 bg-white/5 p-3 rounded-2xl border border-white/10">
              <img
                src={alertVehicle.media.heroImage}
                alt={alertVehicle.name}
                className="w-20 h-14 object-cover rounded-xl border border-white/10"
              />
              <div>
                <span className="text-[10px] text-cyan-400 font-bold uppercase">{alertVehicle.brand}</span>
                <h4 className="text-sm font-bold text-white">{alertVehicle.name}</h4>
                <p className="text-xs text-white/60 font-mono">Current Base MSRP: ${alertVehicle.price.toLocaleString()}</p>
              </div>
            </div>

            {/* Target Price Configuration */}
            <div className="space-y-3">
              <label className="block text-xs font-bold text-white uppercase">Set Target Alert Price ($)</label>

              {/* Preset Buttons */}
              <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                <button
                  type="button"
                  onClick={() => setTargetPriceInput(Math.round(alertVehicle.price * 0.95))}
                  className="py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-cyan-300 font-bold text-[11px] transition"
                >
                  -5% Drop
                </button>
                <button
                  type="button"
                  onClick={() => setTargetPriceInput(Math.round(alertVehicle.price * 0.90))}
                  className="py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-cyan-300 font-bold text-[11px] transition"
                >
                  -10% Drop
                </button>
                <button
                  type="button"
                  onClick={() => setTargetPriceInput(alertVehicle.price - 1)}
                  className="py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-cyan-300 font-bold text-[11px] transition"
                >
                  Any Drop
                </button>
              </div>

              <input
                type="number"
                value={targetPriceInput}
                onChange={(e) => setTargetPriceInput(Number(e.target.value))}
                className="w-full px-4 py-3 rounded-2xl bg-black/50 border border-white/20 text-white font-mono text-sm focus:outline-none focus:border-cyan-400"
              />
            </div>

            {/* Delivery Channel Details */}
            <div className="bg-black/40 p-4 rounded-2xl border border-white/10 space-y-2 text-xs">
              <span className="text-[10px] text-white/50 uppercase font-bold block">Notification Channels</span>
              <div className="flex items-center space-x-2 text-white/80">
                <span className="text-emerald-400">✓</span>
                <span>Email: {userProfile?.email || "alexander.vance@aurex-motors.com"}</span>
              </div>
              <div className="flex items-center space-x-2 text-white/80">
                <span className="text-emerald-400">✓</span>
                <span>Instant In-App VIP Push Notification</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex space-x-3 pt-2">
              {userProfile?.priceAlerts?.some((a) => a.vehicleId === alertVehicle.id) && (
                <button
                  type="button"
                  onClick={handleRemovePriceAlert}
                  className="py-3 px-4 rounded-2xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 font-bold text-xs transition"
                >
                  Remove Alert
                </button>
              )}

              <button
                type="button"
                onClick={handleSavePriceAlert}
                className="flex-1 py-3 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider transition shadow-lg shadow-cyan-500/25"
              >
                Confirm & Activate Alert
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRMATION TOAST DIALOG */}
      {confirmationMessage && (
        <div className="fixed bottom-10 right-10 z-50 bg-slate-900 border border-cyan-400/60 shadow-2xl rounded-2xl p-4 max-w-md flex items-center space-x-3 text-xs text-white animate-fade-in backdrop-blur-xl">
          <div className="w-8 h-8 rounded-full bg-cyan-500/20 text-cyan-300 flex items-center justify-center font-bold text-base">
            ✓
          </div>
          <div className="flex-1">
            <p className="font-bold text-cyan-300">Price Alert Subscription Confirmed</p>
            <p className="text-white/80 text-[11px] mt-0.5">{confirmationMessage}</p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmationMessage(null)}
            className="text-white/40 hover:text-white font-bold text-sm px-1"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
};
