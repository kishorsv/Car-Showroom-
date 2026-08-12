import { VehicleModel } from "../types";

export type BMWEngineFamily =
  | "S68_V8_HYBRID"
  | "S63_V8_TWINTURBO"
  | "S58_INLINE_6"
  | "B58_INLINE_6"
  | "B48_INLINE_4"
  | "ICONICSOUNDS_ELECTRIC"
  | "V12_TWINTURBO";

export type DriveModeKey = "COMFORT" | "SPORT" | "SPORT_PLUS" | "TRACK";

export interface EngineHarmonic {
  multiplier: number;
  gain: number;
  type: OscillatorType;
}

export interface EngineAudioProfile {
  id: string;
  engineFamily: BMWEngineFamily;
  name: string;
  category: "V8 Twin-Turbo" | "Inline-6 Turbo" | "Inline-4 Turbo" | "Electric IconicSounds" | "V12 Twin-Turbo";
  idleRpm: number;
  maxRpm: number;
  fundamentalBaseFreq: number; // Hz at idle
  harmonics: EngineHarmonic[];
  subBassFreq: number;
  hasTurboWhistle: boolean;
  hasExhaustPops: boolean;
  popFrequencyRange: [number, number]; // Hz
  cylinders: number;
  description: string;
  acousticCharacter: string;
  soundQuote: string;
  driveModes: {
    [key in DriveModeKey]: {
      label: string;
      gainMultiplier: number;
      filterCutoffMultiplier: number;
      popProbability: number;
      accentColor: string;
    };
  };
}

export const BMW_ENGINE_PROFILES: Record<BMWEngineFamily, EngineAudioProfile> = {
  S68_V8_HYBRID: {
    id: "S68_V8_HYBRID",
    engineFamily: "S68_V8_HYBRID",
    name: "4.4L M TwinPower Turbo V8 Hybrid (S68)",
    category: "V8 Twin-Turbo",
    idleRpm: 700,
    maxRpm: 7500,
    fundamentalBaseFreq: 38, // Deep cross-plane V8 thrum
    cylinders: 8,
    subBassFreq: 28,
    hasTurboWhistle: true,
    hasExhaustPops: true,
    popFrequencyRange: [120, 280],
    description: "Deep, thunderous V8 rumble enhanced with high-voltage electric motor boost and dramatic quad-exhaust overruns.",
    acousticCharacter: "Guttural V8 roar, metallic wastegate flutter, electric sub-harmonic surge",
    soundQuote: "The ultimate acoustic synthesis of brutal V8 combustion and high-torque electric power.",
    harmonics: [
      { multiplier: 1, gain: 0.8, type: "sawtooth" },
      { multiplier: 2, gain: 0.6, type: "sawtooth" },
      { multiplier: 4, gain: 0.45, type: "triangle" },
      { multiplier: 8, gain: 0.25, type: "sine" },
    ],
    driveModes: {
      COMFORT: { label: "Comfort", gainMultiplier: 0.7, filterCutoffMultiplier: 1.0, popProbability: 0.1, accentColor: "#38bdf8" },
      SPORT: { label: "Sport", gainMultiplier: 0.9, filterCutoffMultiplier: 1.4, popProbability: 0.4, accentColor: "#3b82f6" },
      SPORT_PLUS: { label: "Sport Plus", gainMultiplier: 1.15, filterCutoffMultiplier: 1.9, popProbability: 0.8, accentColor: "#ec4899" },
      TRACK: { label: "Track Unrestricted", gainMultiplier: 1.35, filterCutoffMultiplier: 2.5, popProbability: 0.95, accentColor: "#e11d48" },
    },
  },

  S63_V8_TWINTURBO: {
    id: "S63_V8_TWINTURBO",
    engineFamily: "S63_V8_TWINTURBO",
    name: "4.4L M TwinPower Turbo V8 (S63/N63)",
    category: "V8 Twin-Turbo",
    idleRpm: 720,
    maxRpm: 7200,
    fundamentalBaseFreq: 40,
    cylinders: 8,
    subBassFreq: 30,
    hasTurboWhistle: true,
    hasExhaustPops: true,
    popFrequencyRange: [130, 260],
    description: "Muscular 4.4-liter twin-turbocharged V8 with hot-inside-V turbocharger layout delivering aggressive bass resonance.",
    acousticCharacter: "Deep bass rumble, sharp upshift barks, heavy exhaust crackles",
    soundQuote: "Pure unadulterated high-revving V8 power with iconic M exhaust acoustics.",
    harmonics: [
      { multiplier: 1, gain: 0.75, type: "sawtooth" },
      { multiplier: 2, gain: 0.55, type: "sawtooth" },
      { multiplier: 3.5, gain: 0.35, type: "triangle" },
      { multiplier: 7, gain: 0.2, type: "sine" },
    ],
    driveModes: {
      COMFORT: { label: "Comfort", gainMultiplier: 0.65, filterCutoffMultiplier: 1.0, popProbability: 0.1, accentColor: "#38bdf8" },
      SPORT: { label: "Sport", gainMultiplier: 0.85, filterCutoffMultiplier: 1.35, popProbability: 0.35, accentColor: "#3b82f6" },
      SPORT_PLUS: { label: "Sport Plus", gainMultiplier: 1.1, filterCutoffMultiplier: 1.8, popProbability: 0.75, accentColor: "#ec4899" },
      TRACK: { label: "Track M Mode", gainMultiplier: 1.3, filterCutoffMultiplier: 2.3, popProbability: 0.9, accentColor: "#e11d48" },
    },
  },

  S58_INLINE_6: {
    id: "S58_INLINE_6",
    engineFamily: "S58_INLINE_6",
    name: "3.0L M TwinPower Turbo Inline-6 (S58)",
    category: "Inline-6 Turbo",
    idleRpm: 800,
    maxRpm: 7600,
    fundamentalBaseFreq: 48, // Higher fundamental for 6-cylinder high revs
    cylinders: 6,
    subBassFreq: 36,
    hasTurboWhistle: true,
    hasExhaustPops: true,
    popFrequencyRange: [180, 380],
    description: "Motorsport-derived 3.0-liter twin-turbocharged straight-six with a crisp mechanical rasp and high-RPM crescendo.",
    acousticCharacter: "Metallic mechanical howl, high-frequency turbo spool, sharp overrun crackles",
    soundQuote: "The legendary BMW straight-six acoustic signature honed for high-rpm track performance.",
    harmonics: [
      { multiplier: 1, gain: 0.7, type: "sawtooth" },
      { multiplier: 1.5, gain: 0.6, type: "triangle" },
      { multiplier: 3, gain: 0.4, type: "sawtooth" },
      { multiplier: 6, gain: 0.25, type: "sine" },
    ],
    driveModes: {
      COMFORT: { label: "Efficient", gainMultiplier: 0.65, filterCutoffMultiplier: 1.0, popProbability: 0.1, accentColor: "#38bdf8" },
      SPORT: { label: "Sport", gainMultiplier: 0.85, filterCutoffMultiplier: 1.4, popProbability: 0.4, accentColor: "#3b82f6" },
      SPORT_PLUS: { label: "Sport Plus", gainMultiplier: 1.1, filterCutoffMultiplier: 2.0, popProbability: 0.85, accentColor: "#ec4899" },
      TRACK: { label: "Track Unrestricted", gainMultiplier: 1.3, filterCutoffMultiplier: 2.6, popProbability: 0.98, accentColor: "#e11d48" },
    },
  },

  B58_INLINE_6: {
    id: "B58_INLINE_6",
    engineFamily: "B58_INLINE_6",
    name: "3.0L BMW TwinPower Turbo Inline-6 (B58)",
    category: "Inline-6 Turbo",
    idleRpm: 750,
    maxRpm: 7000,
    fundamentalBaseFreq: 44,
    cylinders: 6,
    subBassFreq: 32,
    hasTurboWhistle: true,
    hasExhaustPops: true,
    popFrequencyRange: [160, 320],
    description: "Velvety smooth straight-six engine with twin-scroll turbocharging and rich harmonic resonance across the rev range.",
    acousticCharacter: "Smooth creamy rasp, deep bass undercurrent, satisfying gearshift pops",
    soundQuote: "Effortless, refined power delivery with unmistakable BMW inline-six acoustics.",
    harmonics: [
      { multiplier: 1, gain: 0.65, type: "sawtooth" },
      { multiplier: 1.5, gain: 0.5, type: "triangle" },
      { multiplier: 3, gain: 0.35, type: "sine" },
      { multiplier: 6, gain: 0.18, type: "sine" },
    ],
    driveModes: {
      COMFORT: { label: "Eco / Comfort", gainMultiplier: 0.6, filterCutoffMultiplier: 1.0, popProbability: 0.05, accentColor: "#38bdf8" },
      SPORT: { label: "Sport", gainMultiplier: 0.8, filterCutoffMultiplier: 1.3, popProbability: 0.3, accentColor: "#3b82f6" },
      SPORT_PLUS: { label: "Sport Plus", gainMultiplier: 1.05, filterCutoffMultiplier: 1.7, popProbability: 0.65, accentColor: "#ec4899" },
      TRACK: { label: "Sport Individual", gainMultiplier: 1.2, filterCutoffMultiplier: 2.1, popProbability: 0.8, accentColor: "#e11d48" },
    },
  },

  B48_INLINE_4: {
    id: "B48_INLINE_4",
    engineFamily: "B48_INLINE_4",
    name: "2.0L BMW TwinPower Turbo Inline-4 (B48)",
    category: "Inline-4 Turbo",
    idleRpm: 820,
    maxRpm: 6500,
    fundamentalBaseFreq: 52,
    cylinders: 4,
    subBassFreq: 40,
    hasTurboWhistle: true,
    hasExhaustPops: false,
    popFrequencyRange: [200, 350],
    description: "Responsive twin-scroll turbocharged four-cylinder engine with a punchy mid-range acoustic growl.",
    acousticCharacter: "Eager high-rev pitch, crisp intake note, tight exhaust pulse",
    soundQuote: "Agile and immediate throttle response with modern turbocharged character.",
    harmonics: [
      { multiplier: 1, gain: 0.6, type: "sawtooth" },
      { multiplier: 2, gain: 0.45, type: "triangle" },
      { multiplier: 4, gain: 0.25, type: "sine" },
    ],
    driveModes: {
      COMFORT: { label: "Comfort", gainMultiplier: 0.55, filterCutoffMultiplier: 1.0, popProbability: 0.0, accentColor: "#38bdf8" },
      SPORT: { label: "Sport", gainMultiplier: 0.75, filterCutoffMultiplier: 1.3, popProbability: 0.15, accentColor: "#3b82f6" },
      SPORT_PLUS: { label: "Sport Plus", gainMultiplier: 0.95, filterCutoffMultiplier: 1.6, popProbability: 0.35, accentColor: "#ec4899" },
      TRACK: { label: "Sport Custom", gainMultiplier: 1.1, filterCutoffMultiplier: 1.9, popProbability: 0.5, accentColor: "#e11d48" },
    },
  },

  ICONICSOUNDS_ELECTRIC: {
    id: "ICONICSOUNDS_ELECTRIC",
    engineFamily: "ICONICSOUNDS_ELECTRIC",
    name: "BMW IconicSounds Electric (Co-created with Hans Zimmer)",
    category: "Electric IconicSounds",
    idleRpm: 0,
    maxRpm: 18000,
    fundamentalBaseFreq: 110, // Dual harmonic pitch swell
    cylinders: 0,
    subBassFreq: 55,
    hasTurboWhistle: false,
    hasExhaustPops: false,
    popFrequencyRange: [0, 0],
    description: "Cinematic, spatial acoustic composition designed with Academy Award winner Hans Zimmer to reflect electric performance.",
    acousticCharacter: "Futuristic pitch swell, deep magnetic sub-bass, harmonic synth resonance",
    soundQuote: "An emotional acoustic bridge between human emotion and instant electric acceleration.",
    harmonics: [
      { multiplier: 1, gain: 0.6, type: "sine" },
      { multiplier: 1.5, gain: 0.4, type: "triangle" },
      { multiplier: 2.25, gain: 0.3, type: "sine" },
      { multiplier: 3.375, gain: 0.2, type: "sine" },
    ],
    driveModes: {
      COMFORT: { label: "Personal / Calm", gainMultiplier: 0.6, filterCutoffMultiplier: 1.0, popProbability: 0.0, accentColor: "#38bdf8" },
      SPORT: { label: "Sport Expression", gainMultiplier: 0.85, filterCutoffMultiplier: 1.5, popProbability: 0.0, accentColor: "#3b82f6" },
      SPORT_PLUS: { label: "Expressive M", gainMultiplier: 1.1, filterCutoffMultiplier: 2.1, popProbability: 0.0, accentColor: "#ec4899" },
      TRACK: { label: "Hyperspace Max", gainMultiplier: 1.35, filterCutoffMultiplier: 2.8, popProbability: 0.0, accentColor: "#e11d48" },
    },
  },

  V12_TWINTURBO: {
    id: "V12_TWINTURBO",
    engineFamily: "V12_TWINTURBO",
    name: "6.6L BMW M Performance TwinPower Turbo V12 (N74)",
    category: "V12 Twin-Turbo",
    idleRpm: 600,
    maxRpm: 7000,
    fundamentalBaseFreq: 32, // Silky dense frequency stack
    cylinders: 12,
    subBassFreq: 24,
    hasTurboWhistle: true,
    hasExhaustPops: true,
    popFrequencyRange: [100, 220],
    description: "Majestic 6.6-liter twin-turbocharged V12 engine delivering flawless velvet turbine power with authoritative exhaust depth.",
    acousticCharacter: "Silky turbine hum at low revs, magnificent crescendo under full acceleration",
    soundQuote: "The pinnacle of flagship luxury performance with twelve cylinders of liquid power.",
    harmonics: [
      { multiplier: 1, gain: 0.85, type: "sine" },
      { multiplier: 2, gain: 0.6, type: "sawtooth" },
      { multiplier: 3, gain: 0.5, type: "triangle" },
      { multiplier: 6, gain: 0.3, type: "sine" },
      { multiplier: 12, gain: 0.15, type: "sine" },
    ],
    driveModes: {
      COMFORT: { label: "Whisper Sanctuary", gainMultiplier: 0.5, filterCutoffMultiplier: 0.9, popProbability: 0.0, accentColor: "#38bdf8" },
      SPORT: { label: "Dynamic", gainMultiplier: 0.75, filterCutoffMultiplier: 1.3, popProbability: 0.2, accentColor: "#3b82f6" },
      SPORT_PLUS: { label: "V12 Unleashed", gainMultiplier: 1.0, filterCutoffMultiplier: 1.8, popProbability: 0.5, accentColor: "#ec4899" },
      TRACK: { label: "Flagship Track", gainMultiplier: 1.25, filterCutoffMultiplier: 2.2, popProbability: 0.7, accentColor: "#e11d48" },
    },
  },
};

/**
 * Resolves the precise BMW Engine Audio Profile for any vehicle model
 */
export function getVehicleEngineProfile(vehicle: {
  id?: string;
  name?: string;
  category?: string;
  engine?: string;
  fuelType?: string;
}): EngineAudioProfile {
  const id = (vehicle.id || "").toLowerCase();
  const name = (vehicle.name || "").toLowerCase();
  const engine = (vehicle.engine || "").toLowerCase();
  const category = (vehicle.category || "").toLowerCase();
  const fuelType = (vehicle.fuelType || "").toLowerCase();

  // 1. Check for 100% Electric Models (i4, i5, i7, iX, etc.)
  if (
    fuelType.includes("electric") ||
    id.startsWith("bmw-i") ||
    name.includes("i4") ||
    name.includes("i5") ||
    name.includes("i7") ||
    name.includes("ix")
  ) {
    return BMW_ENGINE_PROFILES.ICONICSOUNDS_ELECTRIC;
  }

  // 2. High-Performance M Twin-Turbo V8 Models (XM, M5, M8, X5 M, X6 M)
  if (
    id.includes("xm") ||
    id.includes("m5") ||
    id.includes("m8") ||
    id.includes("x5-m") ||
    id.includes("x6-m") ||
    engine.includes("v8") ||
    name.includes("v8") ||
    name.includes("xm")
  ) {
    if (id.includes("xm") || engine.includes("hybrid") || engine.includes("s68")) {
      return BMW_ENGINE_PROFILES.S68_V8_HYBRID;
    }
    return BMW_ENGINE_PROFILES.S63_V8_TWINTURBO;
  }

  // 3. High-Revving M Twin-Turbo Straight-6 (M2, M3, M4, X3 M, X4 M)
  if (
    id.includes("bmw-m2") ||
    id.includes("bmw-m3") ||
    id.includes("bmw-m4") ||
    id.includes("x3-m") ||
    id.includes("x4-m") ||
    engine.includes("s58")
  ) {
    return BMW_ENGINE_PROFILES.S58_INLINE_6;
  }

  // 4. M Performance / Luxury Inline-6 (M340i, M240i, M440i, 540i, 740i, X5 M60i / B58)
  if (
    id.includes("m340") ||
    id.includes("m240") ||
    id.includes("m440") ||
    id.includes("m50") ||
    id.includes("m60") ||
    engine.includes("inline-6") ||
    engine.includes("straight-6") ||
    engine.includes("b58") ||
    name.includes("3.0l")
  ) {
    return BMW_ENGINE_PROFILES.B58_INLINE_6;
  }

  // 5. Four Cylinder Models (1 Series, 2 Series, 330i, X1, X2)
  if (
    id.includes("x1") ||
    id.includes("x2") ||
    id.includes("1-series") ||
    id.includes("2-series") ||
    engine.includes("2.0l") ||
    engine.includes("inline-4")
  ) {
    return BMW_ENGINE_PROFILES.B48_INLINE_4;
  }

  // Default fallback based on category or name
  if (category.includes("m performance") || category.includes("m power")) {
    return BMW_ENGINE_PROFILES.S58_INLINE_6;
  }

  return BMW_ENGINE_PROFILES.B58_INLINE_6;
}
