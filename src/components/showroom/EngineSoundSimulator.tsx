import React, { useState, useEffect, useRef } from "react";

interface EngineSoundSimulatorProps {
  vehicleName: string;
  category: string;
}

export const EngineSoundSimulator: React.FC<EngineSoundSimulatorProps> = ({
  vehicleName,
  category,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [rpm, setRpm] = useState(900); // Idle RPM
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const rpmIntervalRef = useRef<any>(null);

  const startSound = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      if (category === "Electric") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(220, ctx.currentTime);
      } else {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(80, ctx.currentTime);
      }

      gain.gain.setValueAtTime(0.08, ctx.currentTime);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();

      oscRef.current = osc;
      gainRef.current = gain;
      setIsPlaying(true);

      // Simulate throttle revs
      let currentRpm = 1000;
      let targetRpm = 7500;
      let revUp = true;

      rpmIntervalRef.current = setInterval(() => {
        if (revUp) {
          currentRpm += 350;
          if (currentRpm >= targetRpm) {
            revUp = false;
          }
        } else {
          currentRpm -= 250;
          if (currentRpm <= 1200) {
            revUp = true;
          }
        }
        setRpm(currentRpm);

        if (oscRef.current && audioCtxRef.current) {
          const freq = category === "Electric" ? currentRpm / 15 + 150 : currentRpm / 30 + 50;
          oscRef.current.frequency.setTargetAtTime(freq, audioCtxRef.current.currentTime, 0.05);
        }
      }, 50);
    } catch (e) {
      console.error("Audio error:", e);
    }
  };

  const stopSound = () => {
    if (rpmIntervalRef.current) {
      clearInterval(rpmIntervalRef.current);
    }
    if (oscRef.current) {
      try {
        oscRef.current.stop();
        oscRef.current.disconnect();
      } catch (e) {}
    }
    if (audioCtxRef.current) {
      try {
        audioCtxRef.current.close();
      } catch (e) {}
    }
    setIsPlaying(false);
    setRpm(900);
  };

  useEffect(() => {
    return () => {
      stopSound();
    };
  }, []);

  return (
    <div className="flex items-center space-x-3 bg-black/40 backdrop-blur-xl px-4 py-2 rounded-2xl border border-white/10 text-xs font-mono">
      <button
        onClick={isPlaying ? stopSound : startSound}
        className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center space-x-2 ${
          isPlaying
            ? "bg-rose-500 text-white shadow-lg shadow-rose-500/30 animate-pulse"
            : "bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 hover:bg-cyan-500/30"
        }`}
      >
        <span>{isPlaying ? "⏹ Mute Engine" : "🔊 Start Engine Rev"}</span>
      </button>

      {isPlaying && (
        <div className="flex items-center space-x-2 text-cyan-300">
          <span className="font-bold">{rpm} RPM</span>
          <div className="w-16 bg-white/10 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-cyan-400 to-rose-500 h-full transition-all duration-75"
              style={{ width: `${Math.min(100, (rpm / 8500) * 100)}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
