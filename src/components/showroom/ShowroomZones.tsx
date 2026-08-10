import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { VehicleModel } from "../../types";
import { ShowroomHero } from "./ShowroomHero";
import { ScrollParallaxShowcase } from "./ScrollParallaxShowcase";
import { EngineSoundSimulator } from "./EngineSoundSimulator";
import { MagneticCard } from "../ui/MagneticCard";
import { VR3DViewer } from "../3d/VR3DViewer";
import { VRModeToggle } from "./VRModeToggle";

interface ShowroomZonesProps {
  vehicles: VehicleModel[];
  onSelectVehicle: (vehicle: VehicleModel) => void;
  onSelectDetailVehicle?: (vehicle: VehicleModel) => void;
}

interface Zone {
  id: string;
  name: string;
  tagline: string;
  image: string;
  description: string;
  featuredVehicleId: string;
}

export const ShowroomZones: React.FC<ShowroomZonesProps> = ({ vehicles, onSelectVehicle, onSelectDetailVehicle }) => {
  const ZONES: Zone[] = [
    {
      id: "m-performance",
      name: "BMW M Performance Pavilion",
      tagline: "The Most Powerful Letter in the World: M",
      image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1600&q=85",
      description: "Step into the heart of BMW Motorsport. Featuring carbon ceramic brakes, Quad exhaust systems, M TwinPower Turbo V8 engines, and track telematics.",
      featuredVehicleId: "bmw-m5-sedan",
    },
    {
      id: "electric-i",
      name: "BMW i Electric Zone",
      tagline: "Forwardism: 100% Electric Sheer Driving Pleasure",
      image: "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1600&q=85",
      description: "Sanctuary for next-generation electric mobility. Discover BMW eDrive technology, fast DC charging speeds up to 195 kW, and Hans Zimmer Soundscapes.",
      featuredVehicleId: "bmw-i7",
    },
    {
      id: "sedan-luxury",
      name: "BMW Luxury Sedan Lounge",
      tagline: "Uncompromising Executive Elegance",
      image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1600&q=85",
      description: "From the nimble 3 Series to the flagship 7 Series featuring 31-inch 8K Theatre Screen, Executive Lounge Seating, and Swarovski Crystal lights.",
      featuredVehicleId: "bmw-7-series",
    },
    {
      id: "suv-x",
      name: "BMW X Series SUV Pavilion",
      tagline: "Sports Activity Vehicles Built for Any Terrain",
      image: "https://images.unsplash.com/photo-1544829099-b9a0c07fad1a?auto=format&fit=crop&w=1600&q=85",
      description: "xDrive intelligent all-wheel drive, adaptive M air suspension, split headlights, and 7-seater luxury options across the X1 to XM range.",
      featuredVehicleId: "bmw-x7",
    },
    {
      id: "individual",
      name: "BMW Individual Bespoke Studio",
      tagline: "Exclusivity Without Boundaries",
      image: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=1600&q=85",
      description: "Select custom BMW Individual paintworks (Frozen Deep Grey, Isle of Man Green, Tanzanite Blue), Merino leather trims, and personalized sill plates.",
      featuredVehicleId: "bmw-m8-competition-coupe",
    },
    {
      id: "delivery-suite",
      name: "BMW Welt VIP Delivery Chamber",
      tagline: "An Unforgettable Handover Ceremony",
      image: "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1600&q=85",
      description: "Experience the iconic Munich delivery unveil ritual complete with illuminated turntable display, laser show, and master product specialist briefing.",
      featuredVehicleId: "bmw-xm-label-red",
    },
  ];

  const [activeZone, setActiveZone] = useState<Zone>(ZONES[0]);
  const [isAudioTourPlaying, setIsAudioTourPlaying] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<"parallax" | "zones">("parallax");

  // VR Mode State
  const [vrVehicle, setVrVehicle] = useState<VehicleModel | null>(null);
  const [isVRActive, setIsVRActive] = useState<boolean>(false);

  const featuredCar = vehicles.find((v) => v.id === activeZone.featuredVehicleId) || vehicles[0];

  return (
    <div className="space-y-12 animate-fade-in">
      {/* Cinematic Entrance Hero Component */}
      <ShowroomHero
        viewMode={viewMode}
        setViewMode={setViewMode}
        featuredVehicle={vehicles[0]}
        onSelectVehicle={onSelectVehicle}
      />

      {/* Storytelling Scroll Showcase View */}
      {viewMode === "parallax" && (
        <ScrollParallaxShowcase vehicles={vehicles} onSelectVehicle={onSelectVehicle} />
      )}

      {/* Architectural Zone Explorer View */}
      {viewMode === "zones" && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5 }}
          className="space-y-8"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <h2 className="text-2xl font-black text-white uppercase tracking-wider flex items-center space-x-3">
                <span>BMW Category Pavilions</span>
                <span className="px-2.5 py-0.5 rounded-full bg-blue-600/30 text-blue-400 text-xs font-mono font-normal">
                  6 SPECIALIZED ZONES
                </span>
              </h2>
              <p className="text-xs text-white/60 mt-1">
                Explore specialized BMW experience zones for M Performance, Electric i, X Series SUVs, and Bespoke Individual customization.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <VRModeToggle vehicle={featuredCar} allVehicles={vehicles} />
              <EngineSoundSimulator vehicleName={featuredCar.name} category={featuredCar.category} />
            </div>
          </div>

          {/* Zone Navigation Pills */}
          <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-none">
            {ZONES.map((zone) => (
              <button
                key={zone.id}
                onClick={() => {
                  setActiveZone(zone);
                  setIsAudioTourPlaying(false);
                }}
                className={`px-5 py-3 rounded-2xl text-xs font-bold whitespace-nowrap transition border ${
                  activeZone.id === zone.id
                    ? "bg-blue-600 border-blue-400 text-white shadow-lg shadow-blue-600/30 font-extrabold"
                    : "bg-white/5 backdrop-blur-md border-white/10 text-white/60 hover:text-white hover:bg-white/10"
                }`}
              >
                {zone.name}
              </button>
            ))}
          </div>

          {/* Immersive Zone Stage Canvas */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeZone.id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
              className="relative h-[500px] w-full rounded-3xl overflow-hidden border border-white/10 shadow-2xl group bg-slate-950 backdrop-blur-2xl"
            >
              <img
                src={activeZone.image}
                alt={activeZone.name}
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />

              {/* Floating Zone Details Overlay */}
              <div className="absolute bottom-8 left-8 right-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                <div className="max-w-xl space-y-2">
                  <span className="inline-block px-3 py-1 bg-blue-500/20 text-blue-300 border border-blue-400/30 font-bold text-[10px] uppercase tracking-widest rounded-full backdrop-blur-md">
                    {activeZone.tagline}
                  </span>
                  <h2 className="text-3xl font-black text-white tracking-tight">{activeZone.name}</h2>
                  <p className="text-xs text-white/70 leading-relaxed">{activeZone.description}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {/* VR Mode Stage Launcher */}
                  {featuredCar && (
                    <button
                      onClick={() => {
                        setVrVehicle(featuredCar);
                        setIsVRActive(true);
                      }}
                      className="px-4 py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-purple-600/30 transition-all border border-purple-400/40 flex items-center space-x-2"
                    >
                      <span>🥽</span>
                      <span>Launch VR 3D Mode</span>
                    </button>
                  )}

                  {/* Audio Tour Button */}
                  <button
                    onClick={() => setIsAudioTourPlaying(!isAudioTourPlaying)}
                    className={`p-3 rounded-2xl border transition flex items-center space-x-2 text-xs font-bold backdrop-blur-xl ${
                      isAudioTourPlaying
                        ? "bg-blue-600/40 text-blue-300 border-blue-400 animate-pulse shadow-lg shadow-blue-500/20"
                        : "bg-white/10 text-white border-white/15 hover:bg-white/20"
                    }`}
                  >
                    <svg className="w-4 h-4 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15.536a5 5 0 001.414 1.414"
                      />
                    </svg>
                    <span>{isAudioTourPlaying ? "BMW Audio Guide Active..." : "Play Audio Guide"}</span>
                  </button>

                  {/* Featured Vehicle Button */}
                  {featuredCar && (
                    <button
                      onClick={() => onSelectVehicle(featuredCar)}
                      className="px-5 py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-blue-600/30 transition-all"
                    >
                      Inspect {featuredCar.name}
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      )}

      {/* Featured BMW Lineup Spotlight Grid */}
      <div className="space-y-6 pt-6">
        <div className="flex justify-between items-end border-b border-white/10 pb-4">
          <div>
            <h3 className="text-xl font-black text-white uppercase tracking-wider">Featured BMW Lineup</h3>
            <p className="text-xs text-white/60 mt-0.5">Click any model to open the interactive 3D configurator & 360° visualizer.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {vehicles.slice(0, 6).map((v) => (
            <MagneticCard
              key={v.id}
              onClick={() => onSelectVehicle(v)}
              className="bg-white/5 backdrop-blur-2xl border border-white/10 hover:border-blue-500/50 p-5 space-y-4 cursor-pointer"
            >
              <div className="relative h-44 rounded-2xl overflow-hidden border border-white/10">
                <img
                  src={v.media.heroImage}
                  alt={v.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute top-3 left-3 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-full text-[9px] font-bold text-blue-400 font-mono border border-blue-500/30">
                  {v.bmwCategory || v.category}
                </span>
                {v.onRoadPriceEstimate && (
                  <span className="absolute top-3 right-3 bg-blue-600/90 text-white px-2 py-0.5 rounded text-[9px] font-mono font-bold">
                    Est. On-Road: ${v.onRoadPriceEstimate.toLocaleString()}
                  </span>
                )}
              </div>

              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] text-blue-400 font-bold uppercase tracking-wider">{v.series}</span>
                  <h4 className="text-base font-bold text-white group-hover:text-blue-400 transition">{v.name}</h4>
                </div>
                <span className="text-xs font-mono font-bold text-white">${v.price.toLocaleString()}</span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-mono bg-black/40 p-2.5 rounded-xl border border-white/10">
                <div>
                  <span className="text-white/40 block">POWER</span>
                  <span className="font-bold text-white">{v.specs.horsepower} HP</span>
                </div>
                <div>
                  <span className="text-white/40 block">0-100</span>
                  <span className="font-bold text-blue-400">{v.specs.acceleration0100 || v.specs.acceleration060}s</span>
                </div>
                <div>
                  <span className="text-white/40 block">TOP</span>
                  <span className="font-bold text-cyan-300">{v.specs.topSpeedKmh} km/h</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => onSelectVehicle(v)}
                  className="w-full py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-[10px] uppercase tracking-wider transition shadow-md shadow-blue-600/20"
                >
                  3D Studio
                </button>
                <button
                  onClick={() => {
                    setVrVehicle(v);
                    setIsVRActive(true);
                  }}
                  className="w-full py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-[10px] uppercase tracking-wider transition shadow-md shadow-purple-600/20 flex items-center justify-center space-x-1"
                >
                  <span>🥽</span>
                  <span>VR Mode</span>
                </button>
                <button
                  onClick={() => {
                    if (onSelectDetailVehicle) onSelectDetailVehicle(v);
                  }}
                  className="w-full py-2 rounded-xl bg-white/10 hover:bg-white/20 text-blue-300 font-bold text-[10px] uppercase tracking-wider border border-blue-400/30 transition backdrop-blur-md"
                >
                  Details
                </button>
              </div>
            </MagneticCard>
          ))}
        </div>
      </div>

      {/* VR 3D Immersive Viewer Modal */}
      {vrVehicle && (
        <VR3DViewer
          vehicle={vrVehicle}
          isOpen={isVRActive}
          onClose={() => {
            setIsVRActive(false);
            setVrVehicle(null);
          }}
        />
      )}
    </div>
  );
};

