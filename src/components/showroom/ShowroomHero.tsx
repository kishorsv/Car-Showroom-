import React from "react";
import { motion } from "motion/react";
import { VehicleModel } from "../../types";
import { VRModeToggle } from "./VRModeToggle";

interface ShowroomHeroProps {
  viewMode: "parallax" | "zones";
  setViewMode: (mode: "parallax" | "zones") => void;
  featuredVehicle: VehicleModel;
  onSelectVehicle: (v: VehicleModel) => void;
}

export const ShowroomHero: React.FC<ShowroomHeroProps> = ({
  viewMode,
  setViewMode,
  featuredVehicle,
  onSelectVehicle,
}) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 25 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="relative rounded-3xl p-8 md:p-12 overflow-hidden border border-white/10 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 backdrop-blur-2xl shadow-2xl"
    >
      {/* BMW Signature Glowing Accents */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* BMW M Stripes Accent bar */}
      <div className="absolute top-0 left-0 right-0 h-1 flex">
        <div className="w-1/3 bg-sky-400" />
        <div className="w-1/3 bg-blue-700" />
        <div className="w-1/3 bg-rose-600" />
      </div>

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Column: BMW Hero Content */}
        <div className="lg:col-span-7 space-y-6">
          <motion.div variants={itemVariants} className="flex items-center space-x-3">
            {/* Animated BMW Roundel Logo */}
            <div className="w-9 h-9 rounded-full bg-slate-900 border border-white/20 p-1 flex items-center justify-center shadow-lg shadow-blue-500/20 group hover:scale-110 transition">
              <div className="w-full h-full rounded-full border border-cyan-400/50 flex items-center justify-center overflow-hidden relative">
                <div className="absolute top-0 left-0 w-1/2 h-1/2 bg-blue-600" />
                <div className="absolute bottom-0 right-0 w-1/2 h-1/2 bg-blue-600" />
                <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-white" />
                <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-white" />
                <div className="w-3 h-3 rounded-full bg-slate-950 z-10 border border-white/40" />
              </div>
            </div>

            <span className="px-3.5 py-1 rounded-full bg-blue-500/20 border border-blue-400/40 text-blue-300 font-extrabold text-[10px] uppercase tracking-widest font-mono">
              BMW VIRTUAL SHOWROOM 2026
            </span>
            <span className="text-xs text-white/50 font-mono">SHEER DRIVING PLEASURE</span>
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="text-4xl md:text-6xl font-black text-white uppercase tracking-tight leading-none"
          >
            THE ULTIMATE <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-sky-300 to-cyan-300 underline decoration-blue-500/50 underline-offset-8">
              DRIVING MACHINE
            </span>
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="text-sm md:text-base text-white/70 leading-relaxed max-w-xl font-sans"
          >
            Explore the complete BMW model line-up—from luxury sedans and powerful M Performance cars to groundbreaking 100% electric BMW i series. Configure in high definition with interactive 360° views and genuine BMW accessories.
          </motion.p>

          {/* Interactive Mode Tabs & VR Mode Toggle */}
          <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-3 pt-2">
            <div className="bg-black/50 backdrop-blur-xl p-1.5 rounded-2xl border border-white/10 flex space-x-2">
              <button
                onClick={() => setViewMode("parallax")}
                className={`px-5 py-2.5 rounded-xl text-xs font-bold transition ${
                  viewMode === "parallax"
                    ? "bg-blue-600 text-white font-extrabold shadow-lg shadow-blue-500/30"
                    : "text-white/60 hover:text-white"
                }`}
              >
                🎬 Storytelling Scroll
              </button>

              <button
                onClick={() => setViewMode("zones")}
                className={`px-5 py-2.5 rounded-xl text-xs font-bold transition ${
                  viewMode === "zones"
                    ? "bg-blue-600 text-white font-extrabold shadow-lg shadow-blue-500/30"
                    : "text-white/60 hover:text-white"
                }`}
              >
                🏛 BMW Category Pavilions
              </button>
            </div>

            <VRModeToggle vehicle={featuredVehicle} />
          </motion.div>
        </div>

        {/* Right Column: Featured BMW Teaser */}
        <motion.div
          variants={itemVariants}
          className="lg:col-span-5 bg-black/60 backdrop-blur-xl border border-white/15 p-6 rounded-3xl space-y-4 shadow-2xl relative group overflow-hidden"
        >
          <div className="relative h-52 rounded-2xl overflow-hidden border border-white/10">
            <img
              src={featuredVehicle.media.heroImage}
              alt={featuredVehicle.name}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
            <span className="absolute bottom-3 left-3 text-[10px] font-mono text-cyan-300 font-bold bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-md border border-cyan-400/30 flex items-center space-x-1">
              <span>⚡ {featuredVehicle.specs.horsepower} HP</span>
              <span>•</span>
              <span>0-100: {featuredVehicle.specs.acceleration0100 || 3.4}s</span>
            </span>
          </div>

          <div className="flex justify-between items-center">
            <div>
              <span className="text-[10px] text-blue-400 font-bold uppercase tracking-wider">{featuredVehicle.series}</span>
              <h3 className="text-lg font-black text-white">{featuredVehicle.name}</h3>
              <p className="text-xs text-white/60 font-mono">From ${featuredVehicle.price.toLocaleString()}</p>
            </div>

            <button
              onClick={() => onSelectVehicle(featuredVehicle)}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs uppercase shadow-lg shadow-blue-600/30 transition"
            >
              Explore Model
            </button>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

