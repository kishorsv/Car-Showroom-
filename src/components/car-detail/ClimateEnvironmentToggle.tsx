import React, { useState } from "react";
import { trigger3DHoverHaptic, trigger3DSelectHaptic } from "../../utils/haptics";

export type ClimateMode = "clear" | "sun" | "rain" | "snow" | "fog" | "night";

export interface ClimatePreset {
  id: ClimateMode;
  label: string;
  icon: string;
  temp: string;
  humidity: string;
  description: string;
  filterStyle: React.CSSProperties;
  badgeColor: string;
}

export const CLIMATE_PRESETS: ClimatePreset[] = [
  {
    id: "clear",
    label: "Studio Clear",
    icon: "🏁",
    temp: "22°C",
    humidity: "45%",
    description: "Neutral studio lighting with crisp highlights and true color accuracy.",
    filterStyle: {
      filter: "brightness(1) contrast(1) saturate(1)",
    },
    badgeColor: "bg-blue-500/20 text-blue-300 border-blue-400/30",
  },
  {
    id: "sun",
    label: "Golden Sun",
    icon: "☀️",
    temp: "32°C",
    humidity: "30%",
    description: "Warm high-noon sunlight with intense reflections and golden glow.",
    filterStyle: {
      filter: "brightness(1.12) contrast(1.08) saturate(1.35) sepia(0.18) hue-rotate(-8deg)",
    },
    badgeColor: "bg-amber-500/20 text-amber-300 border-amber-400/30",
  },
  {
    id: "rain",
    label: "Monsoon Rain",
    icon: "🌧️",
    temp: "16°C",
    humidity: "95%",
    description: "Dark moody storm clouds, cool blue undertones, wet asphalt sheen.",
    filterStyle: {
      filter: "brightness(0.82) contrast(1.22) saturate(0.85) hue-rotate(170deg) sepia(0.1)",
    },
    badgeColor: "bg-cyan-500/20 text-cyan-300 border-cyan-400/30",
  },
  {
    id: "snow",
    label: "Alpine Snow",
    icon: "❄️",
    temp: "-6°C",
    humidity: "80%",
    description: "Icy frost, high key white light, desaturated crisp winter finish.",
    filterStyle: {
      filter: "brightness(1.18) contrast(0.95) saturate(0.65) hue-rotate(190deg)",
    },
    badgeColor: "bg-sky-400/20 text-sky-200 border-sky-300/30",
  },
  {
    id: "fog",
    label: "Mist & Fog",
    icon: "🌫️",
    temp: "11°C",
    humidity: "98%",
    description: "Volumetric fog, diffuse atmospheric haze, muted contrast.",
    filterStyle: {
      filter: "brightness(0.88) contrast(0.82) saturate(0.6) blur(0.4px)",
    },
    badgeColor: "bg-slate-500/20 text-slate-300 border-slate-400/30",
  },
  {
    id: "night",
    label: "Cyber Night",
    icon: "🌙",
    temp: "19°C",
    humidity: "60%",
    description: "Deep darkness, high contrast neon reflections, futuristic shadow tint.",
    filterStyle: {
      filter: "brightness(0.72) contrast(1.35) saturate(1.45) hue-rotate(210deg)",
    },
    badgeColor: "bg-purple-500/20 text-purple-300 border-purple-400/30",
  },
];

interface ClimateEnvironmentToggleProps {
  currentMode: ClimateMode;
  intensity: number; // 0 to 100
  onModeChange: (mode: ClimateMode) => void;
  onIntensityChange: (intensity: number) => void;
  compact?: boolean;
}

export const ClimateEnvironmentToggle: React.FC<ClimateEnvironmentToggleProps> = ({
  currentMode,
  intensity,
  onModeChange,
  onIntensityChange,
  compact = false,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(!compact);
  const activePreset = CLIMATE_PRESETS.find((p) => p.id === currentMode) || CLIMATE_PRESETS[0];

  return (
    <div className="bg-slate-900/90 border border-white/15 rounded-2xl p-3.5 backdrop-blur-xl shadow-2xl space-y-3">
      {/* Header Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="text-base animate-pulse">{activePreset.icon}</span>
          <div>
            <div className="flex items-center space-x-2">
              <h4 className="text-xs font-black text-white uppercase tracking-wider">Climate & Environment</h4>
              <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-extrabold border ${activePreset.badgeColor}`}>
                {activePreset.label.toUpperCase()}
              </span>
            </div>
            <p className="text-[10px] font-mono text-slate-400">
              Temp: <span className="text-cyan-300 font-bold">{activePreset.temp}</span> • Humidity: <span className="text-blue-300 font-bold">{activePreset.humidity}</span>
            </p>
          </div>
        </div>

        {compact && (
          <button
            onMouseEnter={() => trigger3DHoverHaptic()}
            onClick={() => {
              trigger3DSelectHaptic();
              setIsExpanded(!isExpanded);
            }}
            className="text-[10px] font-mono font-bold text-cyan-400 hover:text-cyan-300 bg-cyan-500/10 border border-cyan-400/30 px-2.5 py-1 rounded-lg transition"
          >
            {isExpanded ? "Collapse ▲" : "Weather Controls ▼"}
          </button>
        )}
      </div>

      {/* Expanded Controls */}
      {isExpanded && (
        <div className="space-y-3 pt-2 border-t border-white/10 animate-fade-in">
          {/* Weather Mode Buttons Grid */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
            {CLIMATE_PRESETS.map((preset) => {
              const isSelected = preset.id === currentMode;
              return (
                <button
                  key={preset.id}
                  onMouseEnter={() => trigger3DHoverHaptic()}
                  onClick={() => {
                    trigger3DSelectHaptic();
                    onModeChange(preset.id);
                  }}
                  className={`flex flex-col items-center justify-center p-2 rounded-xl border text-center transition-all transform active:scale-95 ${
                    isSelected
                      ? "bg-gradient-to-b from-cyan-500/30 to-blue-600/30 border-cyan-400 text-white font-black shadow-lg shadow-cyan-500/20 scale-105"
                      : "bg-black/40 border-white/10 text-slate-400 hover:text-white hover:border-white/30 hover:bg-black/60"
                  }`}
                >
                  <span className="text-base mb-0.5">{preset.icon}</span>
                  <span className="text-[10px] font-mono font-bold leading-none truncate w-full">{preset.label.split(" ")[0]}</span>
                </button>
              );
            })}
          </div>

          {/* Description & Intensity Slider */}
          <div className="bg-black/30 p-2.5 rounded-xl border border-white/5 space-y-2">
            <p className="text-[11px] text-slate-300 leading-tight italic">{activePreset.description}</p>

            <div className="flex items-center space-x-3 pt-1">
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">Atmosphere Intensity:</span>
              <input
                type="range"
                min={0}
                max={100}
                value={intensity}
                onMouseEnter={() => trigger3DHoverHaptic()}
                onChange={(e) => onIntensityChange(Number(e.target.value))}
                className="flex-1 h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
              <span className="text-[11px] font-mono font-bold text-cyan-300 w-8 text-right">{intensity}%</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Animated Weather Particle & Filter Overlay Component for 3D Preview Frame
 */
export const ClimateOverlay: React.FC<{ mode: ClimateMode; intensity: number }> = ({ mode, intensity }) => {
  if (mode === "clear") return null;

  const opacityRatio = intensity / 100;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-10 rounded-3xl">
      {/* Sun Golden Flare Effect */}
      {mode === "sun" && (
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{ opacity: 0.8 * opacityRatio }}
        >
          {/* Sun Ray Beam */}
          <div className="absolute -top-20 -left-20 w-96 h-96 bg-gradient-radial from-amber-300/40 via-yellow-500/10 to-transparent rounded-full blur-2xl animate-pulse" />
          <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-tr from-amber-500/10 via-amber-300/5 to-transparent mix-blend-screen" />
        </div>
      )}

      {/* Monsoon Rain Raindrops Overlay */}
      {mode === "rain" && (
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{ opacity: 0.9 * opacityRatio }}
        >
          {/* Animated Rain Lines */}
          <div className="absolute inset-0 bg-gradient-to-b from-blue-950/30 via-slate-900/20 to-black/40" />
          <div className="absolute inset-0 opacity-60 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px] animate-[ping_1.5s_infinite]" />
          <div className="absolute inset-0 flex justify-between px-4 opacity-40">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="w-0.5 bg-gradient-to-b from-transparent via-cyan-300 to-transparent rounded-full animate-bounce"
                style={{
                  height: `${40 + (i % 5) * 20}%`,
                  animationDuration: `${0.6 + (i % 3) * 0.3}s`,
                  animationDelay: `${i * 0.1}s`,
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Alpine Snow Snowflakes Overlay */}
      {mode === "snow" && (
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{ opacity: 0.95 * opacityRatio }}
        >
          {/* Frost vignette */}
          <div className="absolute inset-0 border-[16px] border-sky-200/20 rounded-3xl blur-md" />
          <div className="absolute inset-0 bg-sky-950/10 mix-blend-overlay" />
          {/* Falling Snow Particles */}
          <div className="absolute inset-0 flex justify-around opacity-75">
            {Array.from({ length: 15 }).map((_, i) => (
              <div
                key={i}
                className="w-1.5 h-1.5 bg-white/90 rounded-full shadow-sm shadow-white animate-pulse"
                style={{
                  transform: `translateY(${(i * 20) % 100}px)`,
                  animationDuration: `${1.2 + (i % 4) * 0.4}s`,
                  animationDelay: `${i * 0.15}s`,
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Mist & Fog Volumetric Haze Overlay */}
      {mode === "fog" && (
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{ opacity: 0.85 * opacityRatio }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-slate-200/20 via-slate-400/10 to-slate-900/40 mix-blend-screen backdrop-blur-[1px]" />
          <div className="absolute bottom-0 w-full h-1/2 bg-gradient-to-t from-slate-300/30 to-transparent blur-xl animate-pulse" />
        </div>
      )}

      {/* Cyber Night Neon Reflections Overlay */}
      {mode === "night" && (
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{ opacity: 0.9 * opacityRatio }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-purple-950/40 via-blue-950/20 to-black/60" />
          {/* Neon Streak Sheen */}
          <div className="absolute top-1/3 -left-10 w-3/4 h-2 bg-purple-500/60 blur-md transform -rotate-12 animate-pulse" />
          <div className="absolute bottom-1/4 -right-10 w-3/4 h-2 bg-cyan-400/60 blur-md transform -rotate-12 animate-pulse" />
        </div>
      )}
    </div>
  );
};

/**
 * Calculates CSS filter object combining base preset filter and intensity slider
 */
export const getClimateFilterStyle = (mode: ClimateMode, intensity: number = 100): React.CSSProperties => {
  const preset = CLIMATE_PRESETS.find((p) => p.id === mode) || CLIMATE_PRESETS[0];
  if (mode === "clear" || intensity === 0) {
    return { filter: "none", transition: "filter 0.5s ease-in-out" };
  }

  const factor = intensity / 100;

  switch (mode) {
    case "sun":
      return {
        filter: `brightness(${1 + 0.12 * factor}) contrast(${1 + 0.08 * factor}) saturate(${1 + 0.35 * factor}) sepia(${0.18 * factor}) hue-rotate(${-8 * factor}deg)`,
        transition: "filter 0.5s ease-in-out",
      };
    case "rain":
      return {
        filter: `brightness(${1 - 0.18 * factor}) contrast(${1 + 0.22 * factor}) saturate(${1 - 0.15 * factor}) hue-rotate(${170 * factor}deg)`,
        transition: "filter 0.5s ease-in-out",
      };
    case "snow":
      return {
        filter: `brightness(${1 + 0.18 * factor}) contrast(${1 - 0.05 * factor}) saturate(${1 - 0.35 * factor}) hue-rotate(${190 * factor}deg)`,
        transition: "filter 0.5s ease-in-out",
      };
    case "fog":
      return {
        filter: `brightness(${1 - 0.12 * factor}) contrast(${1 - 0.18 * factor}) saturate(${1 - 0.4 * factor}) blur(${0.4 * factor}px)`,
        transition: "filter 0.5s ease-in-out",
      };
    case "night":
      return {
        filter: `brightness(${1 - 0.28 * factor}) contrast(${1 + 0.35 * factor}) saturate(${1 + 0.45 * factor}) hue-rotate(${210 * factor}deg)`,
        transition: "filter 0.5s ease-in-out",
      };
    default:
      return { filter: "none", transition: "filter 0.5s ease-in-out" };
  }
};
