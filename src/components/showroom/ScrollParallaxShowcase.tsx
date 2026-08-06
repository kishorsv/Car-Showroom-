import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { VehicleModel } from "../../types";
import { EngineSoundSimulator } from "./EngineSoundSimulator";

gsap.registerPlugin(ScrollTrigger);

interface ScrollParallaxShowcaseProps {
  vehicles: VehicleModel[];
  onSelectVehicle: (vehicle: VehicleModel) => void;
}

export const ScrollParallaxShowcase: React.FC<ScrollParallaxShowcaseProps> = ({
  vehicles,
  onSelectVehicle,
}) => {
  const showcaseVehicles = vehicles.slice(0, 5); // Top 5 BMW flagship vehicles
  const [activeVehicleIndex, setActiveVehicleIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const imageRefs = useRef<(HTMLImageElement | null)[]>([]);
  const contentRefs = useRef<(HTMLDivElement | null)[]>([]);
  const specRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Parallax scroll effect for each featured vehicle section
      showcaseVehicles.forEach((_, index) => {
        const img = imageRefs.current[index];
        const content = contentRefs.current[index];
        const spec = specRefs.current[index];

        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.25, y: -40, filter: "brightness(0.7)" },
            {
              scale: 1.0,
              y: 40,
              filter: "brightness(1.0)",
              ease: "none",
              scrollTrigger: {
                trigger: img.parentElement,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.8,
              },
            }
          );
        }

        if (content) {
          gsap.fromTo(
            content,
            { y: 80, opacity: 0 },
            {
              y: -20,
              opacity: 1,
              ease: "power2.out",
              scrollTrigger: {
                trigger: content,
                start: "top 85%",
                end: "top 35%",
                scrub: 0.5,
              },
            }
          );
        }

        if (spec) {
          gsap.fromTo(
            spec,
            { scale: 0.85, opacity: 0, rotateX: 15 },
            {
              scale: 1.0,
              opacity: 1,
              rotateX: 0,
              duration: 1,
              ease: "back.out(1.4)",
              scrollTrigger: {
                trigger: spec,
                start: "top 80%",
                toggleActions: "play reverse play reverse",
              },
            }
          );
        }
      });
    }, containerRef);

    return () => {
      ctx.revert();
    };
  }, [showcaseVehicles]);

  return (
    <div ref={containerRef} className="space-y-16 py-8">
      {/* GSAP Header Intro Banner */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="text-center max-w-3xl mx-auto space-y-4 relative"
      >
        <div className="inline-flex items-center space-x-2 px-4 py-1.5 bg-gradient-to-r from-blue-600/20 via-sky-500/20 to-indigo-500/20 border border-blue-400/40 rounded-full backdrop-blur-xl">
          <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
          <span className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-blue-300">
            CINEMATIC BMW SHOWCASE
          </span>
        </div>

        <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight uppercase">
          Engineered for <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-sky-300 to-cyan-300">Absolute Mastery</span>
        </h2>

        <p className="text-xs md:text-sm text-white/70 leading-relaxed font-sans">
          Scroll through featured BMW flagships with GSAP parallax depth, acoustic engine notes, and detailed engineering specifications.
        </p>

        {/* Quick Vehicle Selectors */}
        <div className="flex justify-center space-x-2 pt-2 flex-wrap gap-2">
          {showcaseVehicles.map((v, i) => (
            <button
              key={v.id}
              onClick={() => {
                setActiveVehicleIndex(i);
                contentRefs.current[i]?.scrollIntoView({ behavior: "smooth", block: "center" });
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition border ${
                activeVehicleIndex === i
                  ? "bg-blue-600 border-blue-400 text-white shadow-lg shadow-blue-600/30 font-black"
                  : "bg-white/5 border-white/10 text-white/60 hover:text-white hover:bg-white/10"
              }`}
            >
              {v.name}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Parallax Featured Vehicles Cards Stream */}
      <div className="space-y-24">
        {showcaseVehicles.map((vehicle, index) => {
          const isEven = index % 2 === 0;

          return (
            <div
              key={vehicle.id}
              className="relative rounded-3xl overflow-hidden border border-white/15 bg-white/5 backdrop-blur-2xl shadow-2xl group transition-all duration-500 hover:border-blue-500/50"
            >
              {/* Background Parallax Canvas */}
              <div className="relative h-[520px] md:h-[620px] w-full overflow-hidden">
                <img
                  ref={(el) => { imageRefs.current[index] = el; }}
                  src={vehicle.media.heroImage}
                  alt={vehicle.name}
                  className="w-full h-full object-cover transform origin-center transition-opacity duration-700"
                />

                {/* Gradient vignette overlays */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/40 to-transparent" />

                {/* Floating Spec Badges Top Right */}
                <div className="absolute top-6 right-6 z-20 flex items-center space-x-3">
                  <span className="px-3 py-1.5 bg-black/70 backdrop-blur-xl rounded-full border border-white/20 text-[10px] font-extrabold text-blue-300 tracking-wider uppercase font-mono">
                    {vehicle.bmwCategory || vehicle.category}
                  </span>
                  <EngineSoundSimulator vehicleName={vehicle.name} category={vehicle.category} />
                </div>

                {/* Content HUD Container */}
                <div
                  ref={(el) => { contentRefs.current[index] = el; }}
                  className={`absolute inset-0 p-6 md:p-12 flex flex-col justify-end z-10 ${
                    isEven ? "items-start" : "items-start md:items-end md:text-right"
                  }`}
                >
                  <div className="max-w-2xl space-y-4">
                    {/* Brand & Tagline */}
                    <motion.div
                      initial={{ opacity: 0, x: isEven ? -20 : 20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: 0.2 }}
                      className="space-y-1"
                    >
                      <span className="text-xs font-mono font-bold text-blue-400 uppercase tracking-widest block">
                        {vehicle.brand} • {vehicle.series}
                      </span>
                      <h3 className="text-3xl md:text-6xl font-black text-white tracking-tight leading-none uppercase">
                        {vehicle.name}
                      </h3>
                      <p className="text-sm md:text-base text-sky-200/80 font-medium italic">
                        "{vehicle.tagline}"
                      </p>
                    </motion.div>

                    {/* Telemetry Stat Cards Grid */}
                    <div
                      ref={(el) => { specRefs.current[index] = el; }}
                      className="grid grid-cols-2 md:grid-cols-4 gap-3 py-2 font-mono"
                    >
                      <div className="bg-black/60 backdrop-blur-xl border border-white/15 p-3 rounded-2xl space-y-0.5">
                        <span className="text-[9px] text-white/50 uppercase block">Horsepower</span>
                        <span className="text-xl font-bold text-blue-400">{vehicle.specs.horsepower} HP</span>
                      </div>

                      <div className="bg-black/60 backdrop-blur-xl border border-white/15 p-3 rounded-2xl space-y-0.5">
                        <span className="text-[9px] text-white/50 uppercase block">0-100 KM/H</span>
                        <span className="text-xl font-bold text-cyan-300">{vehicle.specs.acceleration0100 || vehicle.specs.acceleration060}s</span>
                      </div>

                      <div className="bg-black/60 backdrop-blur-xl border border-white/15 p-3 rounded-2xl space-y-0.5">
                        <span className="text-[9px] text-white/50 uppercase block">Top Speed</span>
                        <span className="text-xl font-bold text-emerald-300">{vehicle.specs.topSpeedKmh} KM/H</span>
                      </div>

                      <div className="bg-black/60 backdrop-blur-xl border border-white/15 p-3 rounded-2xl space-y-0.5">
                        <span className="text-[9px] text-white/50 uppercase block">Base Price</span>
                        <span className="text-xl font-bold text-white">${vehicle.price.toLocaleString()}</span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center space-x-4 pt-2 flex-wrap gap-3">
                      <button
                        onClick={() => onSelectVehicle(vehicle)}
                        className="px-6 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-blue-600/30 transition transform hover:scale-105 active:scale-95"
                      >
                        Launch 3D Configurator Studio
                      </button>

                      <div className="text-xs font-mono text-white/60">
                        Est. Monthly <span className="text-blue-400 font-bold">${vehicle.financeMonthlyFrom.toLocaleString()}</span> / mo
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

