import React, { useEffect, useRef, useState } from "react";
import { VehicleModel, ConfiguratorState } from "../../types";
import { getVehicleEngineProfile, DriveModeKey } from "../../utils/engineAudioProfiles";
import { BMWEngineSynthesizer } from "../../utils/bmwEngineSynthesizer";
import { trigger3DHoverHaptic, trigger3DSelectHaptic, triggerHaptic } from "../../utils/haptics";

interface ConfiguratorEngineSoundPanelProps {
  vehicle: VehicleModel;
  config: ConfiguratorState;
  compact?: boolean;
}

export const ConfiguratorEngineSoundPanel: React.FC<ConfiguratorEngineSoundPanelProps> = ({
  vehicle,
  config,
  compact = false,
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [driveMode, setDriveMode] = useState<DriveModeKey>("SPORT_PLUS");
  const [currentRpm, setCurrentRpm] = useState<number>(800);
  const [isTitaniumExhaust, setIsTitaniumExhaust] = useState<boolean>(
    config.exhaustSystem?.includes("Titanium") || false
  );
  const [volume, setVolume] = useState<number>(0.35);

  const engineProfile = getVehicleEngineProfile(vehicle);
  const synthesizerRef = useRef<BMWEngineSynthesizer | null>(null);
  const rpmIntervalRef = useRef<any>(null);

  // Initialize or re-create synthesizer when vehicle or exhaust config changes
  useEffect(() => {
    const isTitanium = config.exhaustSystem?.includes("Titanium") || isTitaniumExhaust;

    const synth = new BMWEngineSynthesizer({
      profile: engineProfile,
      driveMode,
      isTitaniumExhaust: isTitanium,
      isCarbonPackage: config.carbonPackage,
      masterVolume: volume,
    });

    synthesizerRef.current = synth;

    return () => {
      synth.destroy();
      if (rpmIntervalRef.current) clearInterval(rpmIntervalRef.current);
    };
  }, [vehicle.id, engineProfile.id]);

  // Keep synthesizer config synced with component state
  useEffect(() => {
    if (synthesizerRef.current) {
      synthesizerRef.current.updateConfig({
        driveMode,
        isTitaniumExhaust,
        masterVolume: volume,
      });
    }
  }, [driveMode, isTitaniumExhaust, volume]);

  // Sync with prop exhaust system updates
  useEffect(() => {
    if (config.exhaustSystem?.includes("Titanium")) {
      setIsTitaniumExhaust(true);
    }
  }, [config.exhaustSystem]);

  // Track live RPM for UI gauge
  useEffect(() => {
    if (isPlaying) {
      rpmIntervalRef.current = setInterval(() => {
        if (synthesizerRef.current) {
          setCurrentRpm(synthesizerRef.current.getCurrentRpm());
        }
      }, 50);
    } else {
      if (rpmIntervalRef.current) clearInterval(rpmIntervalRef.current);
      setCurrentRpm(engineProfile.idleRpm);
    }
    return () => {
      if (rpmIntervalRef.current) clearInterval(rpmIntervalRef.current);
    };
  }, [isPlaying, engineProfile.idleRpm]);

  // Toggle Engine Start / Stop
  const handleToggleEngine = async () => {
    trigger3DSelectHaptic();
    if (!synthesizerRef.current) return;

    if (isPlaying) {
      synthesizerRef.current.stopEngine();
      setIsPlaying(false);
    } else {
      await synthesizerRef.current.startEngine();
      setIsPlaying(true);
      triggerHaptic("medium");
    }
  };

  // Trigger Throttle Rev Surge
  const handleRevEngine = () => {
    trigger3DSelectHaptic();
    triggerHaptic("heavy");
    if (synthesizerRef.current) {
      if (!isPlaying) {
        handleToggleEngine();
      }
      synthesizerRef.current.triggerThrottleRev();
    }
  };

  // RPM Slider change
  const handleRpmChange = (newRpm: number) => {
    if (synthesizerRef.current) {
      if (!isPlaying) {
        setIsPlaying(true);
        synthesizerRef.current.startEngine();
      }
      synthesizerRef.current.setTargetRpm(newRpm);
    }
  };

  const activeModeSetting = engineProfile.driveModes[driveMode];
  const rpmPct = Math.round(((currentRpm - engineProfile.idleRpm) / (engineProfile.maxRpm - engineProfile.idleRpm)) * 100);

  return (
    <div className="bg-slate-900/90 border border-white/10 rounded-3xl p-5 backdrop-blur-2xl shadow-2xl space-y-4">
      {/* Header Bar */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <div>
          <div className="flex items-center space-x-2 text-cyan-400 text-[10px] font-mono font-bold uppercase tracking-widest">
            <span className={`w-2 h-2 rounded-full ${isPlaying ? "bg-red-500 animate-ping" : "bg-cyan-400"}`} />
            <span>AUDITORY ENGINE PROFILE</span>
          </div>
          <h3 className="text-base font-black text-white uppercase tracking-tight flex items-center space-x-2">
            <span>{engineProfile.name}</span>
          </h3>
        </div>

        {/* Category Badge */}
        <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-extrabold bg-cyan-500/10 border border-cyan-400/30 text-cyan-300">
          {engineProfile.category.toUpperCase()}
        </span>
      </div>

      {/* Acoustic Quote & Specs */}
      <div className="bg-black/40 p-3 rounded-2xl border border-white/5 space-y-1.5 text-xs">
        <p className="text-slate-300 italic text-[11px]">{engineProfile.soundQuote}</p>
        <div className="flex flex-wrap gap-2 text-[10px] font-mono text-slate-400 pt-1">
          <span className="bg-white/5 px-2 py-0.5 rounded-lg border border-white/5">
            Cylinders: <strong className="text-white">{engineProfile.cylinders > 0 ? engineProfile.cylinders : "Electric Motor"}</strong>
          </span>
          <span className="bg-white/5 px-2 py-0.5 rounded-lg border border-white/5">
            Redline: <strong className="text-amber-300">{engineProfile.maxRpm} RPM</strong>
          </span>
          <span className="bg-white/5 px-2 py-0.5 rounded-lg border border-white/5">
            Character: <strong className="text-cyan-300">{engineProfile.acousticCharacter}</strong>
          </span>
        </div>
      </div>

      {/* Main Interactive Controls: Gauge + Ignition Button + Rev Pedal */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
        {/* Left: Digital RPM Gauge */}
        <div className="sm:col-span-5 bg-black/60 p-3.5 rounded-2xl border border-white/10 flex flex-col items-center justify-center relative overflow-hidden">
          <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">Engine Tachometer</span>
          <div className="text-3xl font-black font-mono text-white mt-1 tracking-tighter">
            {currentRpm.toLocaleString()}{" "}
            <span className="text-xs text-cyan-400 font-normal">RPM</span>
          </div>

          {/* Progress Gauge Bar */}
          <div className="w-full h-2 bg-slate-800 rounded-full mt-2.5 overflow-hidden p-0.5 border border-white/10">
            <div
              className={`h-full rounded-full transition-all duration-150 ${
                rpmPct > 80 ? "bg-red-500 shadow-md shadow-red-500" : "bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500"
              }`}
              style={{ width: `${Math.max(4, Math.min(100, rpmPct))}%` }}
            />
          </div>

          <div className="flex justify-between w-full text-[9px] font-mono text-slate-500 mt-1">
            <span>{engineProfile.idleRpm} Idle</span>
            <span>{engineProfile.maxRpm} Redline</span>
          </div>
        </div>

        {/* Right: Ignition Engine Start & Rev Throttle Pedal Buttons */}
        <div className="sm:col-span-7 grid grid-cols-2 gap-2">
          {/* Engine Ignition Button */}
          <button
            onMouseEnter={() => trigger3DHoverHaptic()}
            onClick={handleToggleEngine}
            className={`p-4 rounded-2xl border flex flex-col items-center justify-center font-bold text-xs uppercase transition transform active:scale-95 shadow-xl ${
              isPlaying
                ? "bg-gradient-to-br from-red-600 to-red-800 border-red-400 text-white shadow-red-600/30 font-black animate-pulse"
                : "bg-gradient-to-br from-slate-800 to-slate-900 border-white/20 text-slate-300 hover:text-white hover:border-white/40"
            }`}
          >
            <span className="text-xl mb-1">{isPlaying ? "🛑" : "🏎️"}</span>
            <span className="text-[11px] font-black">{isPlaying ? "STOP ENGINE" : "START IGNITION"}</span>
            <span className="text-[9px] text-white/60 font-mono mt-0.5">{isPlaying ? "Engine Active" : "Click to Start"}</span>
          </button>

          {/* Hold / Click to Rev Button */}
          <button
            onMouseEnter={() => trigger3DHoverHaptic()}
            onClick={handleRevEngine}
            className="p-4 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs uppercase border border-cyan-300 shadow-lg shadow-cyan-500/25 transition transform active:scale-95 flex flex-col items-center justify-center"
          >
            <span className="text-xl mb-1">⚡</span>
            <span className="text-[11px] font-black">THROTTLE REV</span>
            <span className="text-[9px] text-slate-950/70 font-mono mt-0.5">Spool & Overrun</span>
          </button>
        </div>
      </div>

      {/* RPM Drag Slider */}
      <div className="bg-black/30 p-3 rounded-2xl border border-white/5 space-y-1.5">
        <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
          <span>MANUAL THROTTLE MODULATION</span>
          <span className="text-cyan-300 font-bold">{currentRpm} RPM</span>
        </div>
        <input
          type="range"
          min={engineProfile.idleRpm}
          max={engineProfile.maxRpm}
          step={20}
          value={currentRpm}
          onMouseEnter={() => trigger3DHoverHaptic()}
          onChange={(e) => handleRpmChange(Number(e.target.value))}
          className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
        />
      </div>

      {/* Drive Mode Selector & Titanium Exhaust Toggle */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        {/* Drive Modes */}
        <div className="space-y-1.5">
          <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase">
            Drive Acoustic Mode:
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {(["COMFORT", "SPORT", "SPORT_PLUS", "TRACK"] as DriveModeKey[]).map((modeKey) => {
              const setting = engineProfile.driveModes[modeKey];
              const isSelected = driveMode === modeKey;
              return (
                <button
                  key={modeKey}
                  onMouseEnter={() => trigger3DHoverHaptic()}
                  onClick={() => {
                    trigger3DSelectHaptic();
                    setDriveMode(modeKey);
                  }}
                  className={`px-2.5 py-1.5 rounded-xl border text-[10px] font-mono font-bold transition truncate ${
                    isSelected
                      ? "bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-md shadow-cyan-500/20 font-black"
                      : "bg-black/30 border-white/10 text-slate-400 hover:text-white"
                  }`}
                >
                  {setting?.label || modeKey}
                </button>
              );
            })}
          </div>
        </div>

        {/* Exhaust System Audio Switch */}
        <div className="space-y-1.5">
          <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase">
            Acoustic Exhaust System:
          </label>
          <div className="flex space-x-1.5">
            <button
              onMouseEnter={() => trigger3DHoverHaptic()}
              onClick={() => {
                trigger3DSelectHaptic();
                setIsTitaniumExhaust(false);
              }}
              className={`flex-1 py-2 px-3 rounded-xl border text-[10px] font-mono font-bold transition ${
                !isTitaniumExhaust
                  ? "bg-white/10 border-white/30 text-white font-extrabold"
                  : "bg-black/30 border-white/10 text-slate-400 hover:text-white"
              }`}
            >
              Stock M Exhaust
            </button>
            <button
              onMouseEnter={() => trigger3DHoverHaptic()}
              onClick={() => {
                trigger3DSelectHaptic();
                setIsTitaniumExhaust(true);
              }}
              className={`flex-1 py-2 px-3 rounded-xl border text-[10px] font-mono font-bold transition flex items-center justify-center space-x-1 ${
                isTitaniumExhaust
                  ? "bg-purple-500/30 border-purple-400 text-purple-200 font-extrabold shadow-md shadow-purple-500/20"
                  : "bg-black/30 border-white/10 text-slate-400 hover:text-white"
              }`}
            >
              <span>🔥 Titanium Track</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
