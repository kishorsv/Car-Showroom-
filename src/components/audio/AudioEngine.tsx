import React, { useEffect, useRef, useState } from "react";

interface AudioEngineProps {
  activeTab: string;
}

export type SoundscapeMode = "off" | "engine" | "jazz" | "electric";

export const AudioEngine: React.FC<AudioEngineProps> = ({ activeTab }) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [mode, setMode] = useState<SoundscapeMode>("engine");
  const [volume, setVolume] = useState<number>(0.25);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const prevTabRef = useRef<string>(activeTab);

  // Soundscape node references
  const nodesRef = useRef<{
    oscillators: OscillatorNode[];
    gains: GainNode[];
    filters: BiquadFilterNode[];
    intervalId?: any;
  }>({
    oscillators: [],
    gains: [],
    filters: [],
  });

  // Ensure AudioContext is initialized
  const initAudioCtx = () => {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(volume, ctx.currentTime);
        masterGain.connect(ctx.destination);

        audioCtxRef.current = ctx;
        masterGainRef.current = masterGain;
      }
    } else if (audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume();
    }
  };

  // Play sleek tab transition sound effect
  const playTransitionSound = () => {
    if (!audioCtxRef.current || masterGainRef.current == null) return;
    try {
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      const now = ctx.currentTime;

      // Frequency sweep from 220Hz up to 580Hz for sleek futuristic UI feedback
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.08);

      gain.gain.setValueAtTime(volume * 0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      osc.connect(gain);
      gain.connect(masterGainRef.current);

      osc.start(now);
      osc.stop(now + 0.12);
    } catch (e) {
      console.error("Audio transition error", e);
    }
  };

  // Stop active soundscape nodes
  const stopSoundscape = () => {
    if (nodesRef.current.intervalId) {
      clearInterval(nodesRef.current.intervalId);
      nodesRef.current.intervalId = undefined;
    }
    nodesRef.current.oscillators.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch (e) {}
    });
    nodesRef.current.gains.forEach((g) => {
      try {
        g.disconnect();
      } catch (e) {}
    });
    nodesRef.current.filters.forEach((f) => {
      try {
        f.disconnect();
      } catch (e) {}
    });

    nodesRef.current.oscillators = [];
    nodesRef.current.gains = [];
    nodesRef.current.filters = [];
  };

  // Start soundscape based on current mode
  const startSoundscape = (targetMode: SoundscapeMode) => {
    stopSoundscape();
    if (targetMode === "off" || !audioCtxRef.current || !masterGainRef.current) return;

    const ctx = audioCtxRef.current;
    if (ctx.state === "suspended") ctx.resume();

    const now = ctx.currentTime;

    if (targetMode === "engine") {
      // V8 / V12 Idle Engine Sound Synthesis
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc1.type = "sawtooth";
      osc2.type = "sine";

      osc1.frequency.setValueAtTime(42, now); // Low fundamental cylinder pulse
      osc2.frequency.setValueAtTime(84, now); // Sub harmonic

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(180, now);

      gain.gain.setValueAtTime(0.18, now);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(masterGainRef.current);

      osc1.start(now);
      osc2.start(now);

      nodesRef.current.oscillators.push(osc1, osc2);
      nodesRef.current.gains.push(gain);
      nodesRef.current.filters.push(filter);

      // Modulate RPM subtly for realistic engine pulse
      let t = 0;
      nodesRef.current.intervalId = setInterval(() => {
        if (!audioCtxRef.current || osc1 == null) return;
        t += 0.1;
        const modFreq = 42 + Math.sin(t) * 4 + Math.cos(t * 0.5) * 2;
        osc1.frequency.setTargetAtTime(modFreq, audioCtxRef.current.currentTime, 0.1);
      }, 100);
    } else if (targetMode === "electric") {
      // Futuristic High-Voltage Hum
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = "sine";
      osc2.type = "sine";

      osc1.frequency.setValueAtTime(110, now);
      osc2.frequency.setValueAtTime(220.5, now);

      gain.gain.setValueAtTime(0.12, now);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(masterGainRef.current);

      osc1.start(now);
      osc2.start(now);

      nodesRef.current.oscillators.push(osc1, osc2);
      nodesRef.current.gains.push(gain);
    } else if (targetMode === "jazz") {
      // Soft Luxury Lounge Ambient Chord (Cmaj9 / Fmaj7 morphing)
      const freqs = [130.81, 164.81, 196.0, 246.94, 293.66]; // C E G B D
      const oscs: OscillatorNode[] = [];
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(320, now);
      gain.gain.setValueAtTime(0.08, now);

      freqs.forEach((f) => {
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, now);
        osc.connect(filter);
        osc.start(now);
        oscs.push(osc);
      });

      filter.connect(gain);
      gain.connect(masterGainRef.current);

      nodesRef.current.oscillators = oscs;
      nodesRef.current.gains.push(gain);
      nodesRef.current.filters.push(filter);
    }
  };

  // React on tab changes to trigger transition sound
  useEffect(() => {
    if (prevTabRef.current !== activeTab) {
      if (isPlaying) {
        playTransitionSound();
      }
      prevTabRef.current = activeTab;
    }
  }, [activeTab, isPlaying]);

  // Update master volume
  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current) {
      masterGainRef.current.gain.setTargetAtTime(
        volume,
        audioCtxRef.current.currentTime,
        0.05
      );
    }
  }, [volume]);

  // Toggle master sound
  const handleToggleSound = () => {
    initAudioCtx();
    if (isPlaying) {
      stopSoundscape();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      startSoundscape(mode);
      playTransitionSound();
    }
  };

  // Change soundscape mode
  const handleChangeMode = (newMode: SoundscapeMode) => {
    setMode(newMode);
    if (isPlaying) {
      startSoundscape(newMode);
    }
  };

  return (
    <div className="fixed bottom-6 left-6 z-50">
      {/* Audio Engine Widget Pill */}
      <div className="bg-slate-950/80 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl p-2.5 flex items-center space-x-3 text-slate-100 font-mono transition-all">
        {/* Toggle Sound Button */}
        <button
          onClick={handleToggleSound}
          className={`flex items-center space-x-2 px-3 py-2 rounded-xl text-xs font-bold transition ${
            isPlaying
              ? "bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20 font-black"
              : "bg-white/5 hover:bg-white/10 text-white/60 hover:text-white"
          }`}
        >
          <span className="text-sm">{isPlaying ? "🔊" : "🔇"}</span>
          <span className="uppercase text-[10px] tracking-wider hidden sm:inline">
            {isPlaying ? "Audio Active" : "Sound Muted"}
          </span>
        </button>

        {/* Mode Selector Pill */}
        {isPlaying && (
          <div className="flex items-center space-x-1.5 bg-black/40 p-1 rounded-xl border border-white/10 text-[10px]">
            {[
              { id: "engine", label: "V8 Rumble" },
              { id: "electric", label: "EV Cyber" },
              { id: "jazz", label: "Luxury Lounge" },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => handleChangeMode(m.id as SoundscapeMode)}
                className={`px-2.5 py-1 rounded-lg font-bold transition whitespace-nowrap ${
                  mode === m.id
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/40"
                    : "text-white/40 hover:text-white"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        )}

        {/* Expand / Volume Control Button */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition text-xs"
          title="Audio Engine Settings"
        >
          ⚙️
        </button>
      </div>

      {/* Expanded Volume Slider Popover */}
      {isExpanded && (
        <div className="mt-2 p-3 bg-slate-950/90 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl space-y-2 text-xs font-mono w-48 animate-fade-in">
          <div className="flex justify-between items-center text-[10px] text-white/60">
            <span>MASTER VOLUME</span>
            <span className="text-cyan-300 font-bold">{Math.round(volume * 100)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="0.8"
            step="0.02"
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="w-full accent-cyan-400 bg-white/10 rounded-lg h-1.5 cursor-pointer"
          />
        </div>
      )}
    </div>
  );
};
