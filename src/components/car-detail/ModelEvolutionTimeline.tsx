import React, { useState } from "react";
import { VehicleModel } from "../../types";

export interface GenerationData {
  genCode: string; // e.g. "E46"
  genName: string; // e.g. "3rd Generation"
  years: string; // e.g. "2000–2006"
  yearInt: number; // e.g. 2000
  image: string;
  horsepower: number;
  zeroToSixtySec: number;
  topSpeedKmh: number;
  curbWeightKg: number;
  engine: string;
  transmission: string;
  keyInnovations: string[];
  designHighlight: string;
  historicalTagline: string;
  originalMsrpUsd: number;
}

export const HERITAGE_TIMELINES: Record<string, GenerationData[]> = {
  m3: [
    {
      genCode: "E30",
      genName: "1st Generation M3",
      years: "1986–1991",
      yearInt: 1986,
      image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1000&q=80",
      horsepower: 192,
      zeroToSixtySec: 6.7,
      topSpeedKmh: 235,
      curbWeightKg: 1200,
      engine: "2.3L S14 Naturally Aspirated Inline-4",
      transmission: "5-Speed Dogleg Manual",
      keyInnovations: [
        "Homologation special for DTM Touring Car Championship",
        "Box flares & aggressive rear wing aerodynamics",
        "High-revving S14 engine derived from BMW M1 supercar"
      ],
      designHighlight: "Widened box fenders and prominent bootlid spoiler.",
      historicalTagline: "The raw born-on-track icon that started the legend.",
      originalMsrpUsd: 34000
    },
    {
      genCode: "E36",
      genName: "2nd Generation M3",
      years: "1992–1999",
      yearInt: 1992,
      image: "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1000&q=80",
      horsepower: 321,
      zeroToSixtySec: 5.4,
      topSpeedKmh: 250,
      curbWeightKg: 1460,
      engine: "3.2L S50B32 Dual VANOS Inline-6",
      transmission: "6-Speed Manual / 1st Gen SMG",
      keyInnovations: [
        "First 6-cylinder engine in an M3",
        "Dual VANOS variable valve timing",
        "Introduction of SMG sequential automated gearbox"
      ],
      designHighlight: "Streamlined aerodynamic side mirrors & M-Technic bumpers.",
      historicalTagline: "Smooth inline-six symphony meets everyday refinement.",
      originalMsrpUsd: 39800
    },
    {
      genCode: "E46",
      genName: "3rd Generation M3",
      years: "2000–2006",
      yearInt: 2000,
      image: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=1000&q=80",
      horsepower: 338,
      zeroToSixtySec: 5.1,
      topSpeedKmh: 250,
      curbWeightKg: 1549,
      engine: "3.2L S54 Naturally Aspirated Inline-6 (8,000 RPM)",
      transmission: "6-Speed Manual / SMG II Drivelogic",
      keyInnovations: [
        "Legendary 8,000 RPM S54 motor with individual throttle bodies",
        "M Variable Differential Lock",
        "Lightweight CSL version with carbon fiber roof & intake"
      ],
      designHighlight: "Powerdome bonnet bulge and quad chrome exhaust pipes.",
      historicalTagline: "Worshipped by purists as the ultimate analog sports coupe.",
      originalMsrpUsd: 46500
    },
    {
      genCode: "E90 / E92",
      genName: "4th Generation M3",
      years: "2007–2013",
      yearInt: 2007,
      image: "https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&w=1000&q=80",
      horsepower: 414,
      zeroToSixtySec: 4.6,
      topSpeedKmh: 280,
      curbWeightKg: 1655,
      engine: "4.0L S65 Naturally Aspirated V8 (8,300 RPM)",
      transmission: "6-Speed Manual / 7-Speed M-DCT Dual Clutch",
      keyInnovations: [
        "First and only V8 engine in M3 history",
        "Carbon-fiber reinforced plastic (CFRP) roof standard on coupe",
        "EDC Electronic Damper Control"
      ],
      designHighlight: "Aggressive front apron with massive air intakes and V8 powerdome.",
      historicalTagline: "An 8,300 RPM V8 masterpiece singing an unforgettable roar.",
      originalMsrpUsd: 56500
    },
    {
      genCode: "F80",
      genName: "5th Generation M3",
      years: "2014–2019",
      yearInt: 2014,
      image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=80",
      horsepower: 425,
      zeroToSixtySec: 4.1,
      topSpeedKmh: 280,
      curbWeightKg: 1595,
      engine: "3.0L S55 TwinPower Turbo Inline-6",
      transmission: "6-Speed Manual / 7-Speed M-DCT Dual Clutch",
      keyInnovations: [
        "Shift to twin-turbocharging for immense low-end torque",
        "Carbon-fiber drive shaft & aluminum chassis bracing",
        "Active M Differential with electronic lock"
      ],
      designHighlight: "Muscular rear arches and carbon-fiber strut tower brace.",
      historicalTagline: "Turbocharged explosive boost combined with razor precision.",
      originalMsrpUsd: 62000
    },
    {
      genCode: "G80",
      genName: "6th Generation M3",
      years: "2020–2026",
      yearInt: 2020,
      image: "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1000&q=80",
      horsepower: 523,
      zeroToSixtySec: 3.4,
      topSpeedKmh: 290,
      curbWeightKg: 1780,
      engine: "3.0L S58 Twin-Turbo Inline-6 + M xDrive",
      transmission: "6-Speed Manual / 8-Speed M Steptronic",
      keyInnovations: [
        "First M xDrive all-wheel drive system with 2WD Drift Mode",
        "M Carbon Bucket Seats & M Traction Control with 10 stages",
        "BMW Curved Display with M iDrive OS 8.5"
      ],
      designHighlight: "Frameless vertical BMW kidney grille and aggressive aero diffusers.",
      historicalTagline: "Dominant all-weather supercar performance in a 4-door body.",
      originalMsrpUsd: 76000
    }
  ],
  m5: [
    {
      genCode: "E28",
      genName: "1st Generation M5",
      years: "1985–1988",
      yearInt: 1985,
      image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1000&q=80",
      horsepower: 282,
      zeroToSixtySec: 6.2,
      topSpeedKmh: 245,
      curbWeightKg: 1430,
      engine: "3.5L M88/3 Inline-6 (From M1 Supercar)",
      transmission: "5-Speed Getrag Manual",
      keyInnovations: [
        "Hand-assembled at BMW Motorsport GmbH in Garching",
        "World's fastest production sedan upon release",
        "Discreet Q-car sleeper styling with supercar speed"
      ],
      designHighlight: "Shark-nose front styling and BBS cross-spoke alloy wheels.",
      historicalTagline: "The founding father of the executive super-sedan class.",
      originalMsrpUsd: 48000
    },
    {
      genCode: "E34",
      genName: "2nd Generation M5",
      years: "1988–1995",
      yearInt: 1988,
      image: "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1000&q=80",
      horsepower: 335,
      zeroToSixtySec: 5.7,
      topSpeedKmh: 250,
      curbWeightKg: 1650,
      engine: "3.8L S38B38 Naturally Aspirated Inline-6",
      transmission: "5-Speed / 6-Speed Manual",
      keyInnovations: [
        "Adaptive M Suspension EDC",
        "M System 'Turbine' fan wheels for brake cooling",
        "First M5 Touring wagon variant created"
      ],
      designHighlight: "Classic quad round headlights and low-slung stance.",
      historicalTagline: "Precision handcraftsmanship meeting high-RPM endurance.",
      originalMsrpUsd: 58000
    },
    {
      genCode: "E39",
      genName: "3rd Generation M5",
      years: "1998–2003",
      yearInt: 1998,
      image: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=1000&q=80",
      horsepower: 400,
      zeroToSixtySec: 4.8,
      topSpeedKmh: 250,
      curbWeightKg: 1795,
      engine: "4.9L S62 V8 Engine (8 Throttle Bodies)",
      transmission: "6-Speed Getrag Manual Only",
      keyInnovations: [
        "First V8 powered M5",
        "Individual throttle bodies per cylinder with Sport mode",
        "Aluminum intensive front & rear suspension"
      ],
      designHighlight: "Angel Eye halo daytime running lights and quad exhaust tips.",
      historicalTagline: "Universally acclaimed as one of the finest sports sedans ever built.",
      originalMsrpUsd: 69400
    },
    {
      genCode: "E60",
      genName: "4th Generation M5",
      years: "2005–2010",
      yearInt: 2005,
      image: "https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&w=1000&q=80",
      horsepower: 500,
      zeroToSixtySec: 4.4,
      topSpeedKmh: 305,
      curbWeightKg: 1830,
      engine: "5.0L S85 V10 Naturally Aspirated (8,250 RPM Formula 1 Derived)",
      transmission: "7-Speed SMG III Drivelogic / 6-Speed Manual",
      keyInnovations: [
        "Formula 1 inspired 8,250 RPM V10 engine",
        "11-stage SMG III gearbox drivelogic settings",
        "M Dynamic Button (P400 to P500 mode switch)"
      ],
      designHighlight: "Bangle-era flame-surfacing design and aggressive side gills.",
      historicalTagline: "F1 race engine screaming in a 500 HP luxury saloon.",
      originalMsrpUsd: 82000
    },
    {
      genCode: "F10 / F90",
      genName: "5th & 6th Gen M5",
      years: "2011–2023",
      yearInt: 2011,
      image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=80",
      horsepower: 617,
      zeroToSixtySec: 3.1,
      topSpeedKmh: 305,
      curbWeightKg: 1865,
      engine: "4.4L TwinPower Turbo V8 + M xDrive",
      transmission: "8-Speed M Steptronic",
      keyInnovations: [
        "M xDrive AWD with disconnectable 2WD rear-drive mode",
        "Carbon ceramic brakes & carbon roof",
        "M5 CS ultralight competition variant"
      ],
      designHighlight: "Carbon fiber kidney surround and quad titanium exhaust.",
      historicalTagline: "Explosive launch acceleration crushing supercar benchmarks.",
      originalMsrpUsd: 105000
    },
    {
      genCode: "G90",
      genName: "7th Generation M5 (Hybrid)",
      years: "2024–2026",
      yearInt: 2024,
      image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1000&q=80",
      horsepower: 717,
      zeroToSixtySec: 3.4,
      topSpeedKmh: 305,
      curbWeightKg: 2435,
      engine: "4.4L V8 TwinPower Turbo + High-Performance Electric Motor",
      transmission: "8-Speed M Steptronic Hybrid",
      keyInnovations: [
        "M HYBRID system with 25.7 kWh battery for EV city cruising",
        "717 HP combined power output with 1,000 Nm torque",
        "Active Roll Stabilization and Integral Active 4-Wheel Steering"
      ],
      designHighlight: "Iconic Glow kidney grille contour lighting and widebody stance.",
      historicalTagline: "Electrified V8 hyper-sedan defining the modern era.",
      originalMsrpUsd: 119500
    }
  ],
  i7: [
    {
      genCode: "E23",
      genName: "1st Generation 7 Series",
      years: "1977–1986",
      yearInt: 1977,
      image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1000&q=80",
      horsepower: 248,
      zeroToSixtySec: 7.8,
      topSpeedKmh: 225,
      curbWeightKg: 1580,
      engine: "3.4L Turbocharged M102 Inline-6",
      transmission: "4-Speed Automatic / 5-Speed Manual",
      keyInnovations: [
        "First electronic climate control in luxury automotive",
        "Check control diagnostic computer panel",
        "ABS Anti-lock Braking System introduced"
      ],
      designHighlight: "Classic forward-leaning sharknose front fascia.",
      historicalTagline: "BMW's inaugural flagship luxury liner.",
      originalMsrpUsd: 32000
    },
    {
      genCode: "E38",
      genName: "3rd Generation 7 Series",
      years: "1994–2001",
      yearInt: 1994,
      image: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=1000&q=80",
      horsepower: 322,
      zeroToSixtySec: 6.2,
      topSpeedKmh: 250,
      curbWeightKg: 1980,
      engine: "5.4L M73 V12 / 4.4L M62 V8",
      transmission: "5-Speed Steptronic Automatic",
      keyInnovations: [
        "First European car with integrated satellite GPS navigation",
        "Curtain head airbags for front & rear occupants",
        "Famous James Bond 007 vehicle in 'Tomorrow Never Dies'"
      ],
      designHighlight: "Timeless sleek low beltline and elegant proportional stance.",
      historicalTagline: "The golden proportion standard of executive luxury.",
      originalMsrpUsd: 62000
    },
    {
      genCode: "E65 / F01",
      genName: "4th & 5th Gen 7 Series",
      years: "2002–2015",
      yearInt: 2002,
      image: "https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&w=1000&q=80",
      horsepower: 445,
      zeroToSixtySec: 4.8,
      topSpeedKmh: 250,
      curbWeightKg: 2050,
      engine: "6.0L Twin-Turbo V12 / 4.4L V8",
      transmission: "6-Speed / 8-Speed Automatic",
      keyInnovations: [
        "First introduction of BMW iDrive rotary control system",
        "Active Roll Stabilization & night vision thermal camera",
        "Active hybrid luxury variant introduced"
      ],
      designHighlight: "Avant-garde rear decklid design and LED halo headlights.",
      historicalTagline: "Pioneering the digital infotainment revolution.",
      originalMsrpUsd: 85000
    },
    {
      genCode: "G70 (i7)",
      genName: "7th Generation i7 EV Flagship",
      years: "2023–2026",
      yearInt: 2023,
      image: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=1000&q=80",
      horsepower: 536,
      zeroToSixtySec: 4.5,
      topSpeedKmh: 240,
      curbWeightKg: 2640,
      engine: "Dual Electric Motors (xDrive60) 101.7 kWh Battery",
      transmission: "Single-Speed Direct Drive Electric",
      keyInnovations: [
        "31.3-inch 8K BMW Theatre Screen with built-in Fire TV",
        "Automatic opening & closing power doors with touch sensors",
        "Executive Lounge seating with calf rest and massage massage"
      ],
      designHighlight: "Split Swarovski crystal headlights and illuminated Iconic Glow grille.",
      historicalTagline: "The pinnacle of zero-emission futuristic luxury mobility.",
      originalMsrpUsd: 124200
    }
  ]
};

interface ModelEvolutionTimelineProps {
  vehicle: VehicleModel;
}

export const ModelEvolutionTimeline: React.FC<ModelEvolutionTimelineProps> = ({ vehicle }) => {
  // Select matching heritage timeline or fallback
  const getHeritageData = (): GenerationData[] => {
    const nameLower = vehicle.name.toLowerCase();
    const idLower = vehicle.id.toLowerCase();

    if (nameLower.includes("m3") || nameLower.includes("3 series") || idLower.includes("m3") || idLower.includes("3-series")) {
      return HERITAGE_TIMELINES.m3;
    }
    if (nameLower.includes("m5") || nameLower.includes("5 series") || idLower.includes("m5") || idLower.includes("5-series")) {
      return HERITAGE_TIMELINES.m5;
    }
    if (nameLower.includes("7") || nameLower.includes("i7") || idLower.includes("i7") || idLower.includes("7-series")) {
      return HERITAGE_TIMELINES.i7;
    }

    // Default adaptive 5-gen timeline created for any BMW model
    return [
      {
        genCode: "GEN 1",
        genName: `1st Generation ${vehicle.series}`,
        years: "1999–2006",
        yearInt: 1999,
        image: vehicle.media.heroImage,
        horsepower: Math.round(vehicle.specs.horsepower * 0.55),
        zeroToSixtySec: parseFloat((vehicle.specs.acceleration0100 + 2.8).toFixed(1)),
        topSpeedKmh: 220,
        curbWeightKg: 1450,
        engine: "Naturally Aspirated Straight-Six",
        transmission: "5-Speed Manual / Steptronic",
        keyInnovations: [
          "Original founding platform layout",
          "Balanced 50:50 weight distribution",
          "M Driver Package suspension engineering"
        ],
        designHighlight: "Classic quad headlights and kidney grille.",
        historicalTagline: "The pioneer model that established the lineage.",
        originalMsrpUsd: Math.round(vehicle.price * 0.45)
      },
      {
        genCode: "GEN 2",
        genName: `2nd Generation ${vehicle.series}`,
        years: "2007–2013",
        yearInt: 2007,
        image: vehicle.media.exteriorImages[0] || vehicle.media.heroImage,
        horsepower: Math.round(vehicle.specs.horsepower * 0.7),
        zeroToSixtySec: parseFloat((vehicle.specs.acceleration0100 + 1.6).toFixed(1)),
        topSpeedKmh: 250,
        curbWeightKg: 1600,
        engine: "TwinPower Turbocharged V8 / I6",
        transmission: "6-Speed Manual / 7-Speed Dual Clutch",
        keyInnovations: [
          "BMW iDrive cockpit operating interface",
          "Lightweight chassis architecture",
          "Electronic Damper Control suspension"
        ],
        designHighlight: "Aerodynamic wing mirrors and LED light bars.",
        historicalTagline: "Introducing high-RPM turbo performance.",
        originalMsrpUsd: Math.round(vehicle.price * 0.6)
      },
      {
        genCode: "GEN 3",
        genName: `3rd Generation ${vehicle.series}`,
        years: "2014–2020",
        yearInt: 2014,
        image: vehicle.media.exteriorImages[1] || vehicle.media.heroImage,
        horsepower: Math.round(vehicle.specs.horsepower * 0.85),
        zeroToSixtySec: parseFloat((vehicle.specs.acceleration0100 + 0.7).toFixed(1)),
        topSpeedKmh: 280,
        curbWeightKg: 1680,
        engine: "TwinPower Turbo 3.0L / 4.4L + xDrive",
        transmission: "8-Speed Steptronic Automatic",
        keyInnovations: [
          "BMW xDrive intelligent all-wheel drive option",
          "Carbon-fiber reinforced body structures",
          "BMW Head-Up Display & Laserlight technology"
        ],
        designHighlight: "3D sculpted LED tail lights and widebody flares.",
        historicalTagline: "High precision speed merged with luxury digital cockpit.",
        originalMsrpUsd: Math.round(vehicle.price * 0.78)
      },
      {
        genCode: "CURRENT",
        genName: `Latest Generation ${vehicle.name}`,
        years: "2021–2026",
        yearInt: 2021,
        image: vehicle.media.heroImage,
        horsepower: vehicle.specs.horsepower,
        zeroToSixtySec: vehicle.specs.acceleration0100,
        topSpeedKmh: vehicle.specs.topSpeedKmh,
        curbWeightKg: 1780,
        engine: vehicle.specs.engine,
        transmission: vehicle.specs.transmission,
        keyInnovations: [
          "BMW Curved Display with Operating System 8.5",
          "M xDrive with active rear-differential lock",
          "ADAS Level 2+ Autonomous Driving Assistant"
        ],
        designHighlight: "Frameless iconic kidney grille with LED contour illumination.",
        historicalTagline: "The absolute zenith of performance, intelligence, and luxury.",
        originalMsrpUsd: vehicle.price
      }
    ];
  };

  const generations = getHeritageData();

  // Selected Generation Index State
  const [selectedGenIdx, setSelectedGenIdx] = useState<number>(generations.length - 1);
  const activeGen = generations[selectedGenIdx];

  // Head-To-Head Comparison Mode State
  const [isCompareMode, setIsCompareMode] = useState<boolean>(false);
  const [compareGenIdx, setCompareGenIdx] = useState<number>(0);
  const compareGen = generations[compareGenIdx];

  // Calculate maximum values for charts
  const maxHp = Math.max(...generations.map((g) => g.horsepower));
  const minZeroSixty = Math.min(...generations.map((g) => g.zeroToSixtySec));
  const maxZeroSixty = Math.max(...generations.map((g) => g.zeroToSixtySec));

  return (
    <div className="bg-slate-950/80 border border-cyan-500/30 rounded-3xl p-6 md:p-8 space-y-8 backdrop-blur-2xl shadow-2xl relative overflow-hidden font-sans">
      {/* Background Ambient Glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header Title Section */}
      <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 font-mono text-[10px] uppercase font-bold tracking-widest mb-2">
            <span>📜 HERITAGE ARCHIVE & MODEL EVOLUTION</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight">
            Evolution of the {vehicle.name}
          </h2>
          <p className="text-xs text-white/70 max-w-2xl mt-1">
            Trace the generational progression, mechanical breakthroughs, horsepower growth, and design evolution across the history of this iconic BMW series.
          </p>
        </div>

        {/* Head-to-Head Compare Toggle */}
        <button
          onClick={() => setIsCompareMode(!isCompareMode)}
          className={`px-4 py-2.5 rounded-2xl border font-mono text-xs font-bold transition flex items-center space-x-2 ${
            isCompareMode
              ? "bg-cyan-500 text-slate-950 border-cyan-400 shadow-lg shadow-cyan-500/20"
              : "bg-white/10 text-white border-white/20 hover:bg-white/20"
          }`}
        >
          <span>⚖️</span>
          <span>{isCompareMode ? "Exit Gen-vs-Gen Comparison" : "Compare Two Generations Side-by-Side"}</span>
        </button>
      </div>

      {/* TIMELINE RIBBON NAVIGATOR */}
      <div className="space-y-3 relative z-10">
        <div className="flex justify-between items-center text-xs font-mono text-white/60">
          <span className="text-cyan-400 font-bold uppercase tracking-wider">
            ★ SELECT GENERATION ERA ({generations.length} GENERATIONS)
          </span>
          <span>Click era node to inspect historical specs</span>
        </div>

        {/* Horizontal Timeline Bar */}
        <div className="relative pt-4 pb-2">
          {/* Connecting Line */}
          <div className="absolute top-8 left-6 right-6 h-1 bg-gradient-to-r from-blue-900 via-cyan-500 to-indigo-600 rounded-full" />

          {/* Nodes */}
          <div className="relative z-10 flex justify-between items-center overflow-x-auto scrollbar-none px-2">
            {generations.map((gen, idx) => {
              const isSelected = selectedGenIdx === idx;
              const isCompareSelected = isCompareMode && compareGenIdx === idx;

              return (
                <button
                  key={gen.genCode}
                  onClick={() => {
                    if (isCompareMode && selectedGenIdx !== idx) {
                      setCompareGenIdx(idx);
                    } else {
                      setSelectedGenIdx(idx);
                    }
                  }}
                  className="flex flex-col items-center group focus:outline-none min-w-[90px]"
                >
                  {/* Node Circle */}
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center font-mono font-black text-xs transition-all duration-300 border-2 ${
                      isSelected
                        ? "bg-cyan-400 border-white text-slate-950 scale-125 shadow-lg shadow-cyan-500/50 ring-4 ring-cyan-400/30"
                        : isCompareSelected
                        ? "bg-purple-500 border-white text-white scale-110 shadow-lg shadow-purple-500/50"
                        : "bg-slate-900 border-cyan-500/50 text-white/70 group-hover:border-cyan-400 group-hover:scale-105"
                    }`}
                  >
                    {gen.genCode}
                  </div>

                  {/* Year & Name */}
                  <span
                    className={`text-[10px] font-mono font-bold mt-2 transition ${
                      isSelected ? "text-cyan-300" : isCompareSelected ? "text-purple-300" : "text-white/60 group-hover:text-white"
                    }`}
                  >
                    {gen.years}
                  </span>
                  <span className="text-[9px] text-white/40 font-mono truncate max-w-[80px]">
                    {gen.horsepower} HP
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* COMPARISON MODE VIEW */}
      {isCompareMode ? (
        <div className="space-y-6 relative z-10 animate-fade-in">
          <div className="p-4 bg-slate-900/80 border border-purple-500/40 rounded-2xl flex flex-col sm:flex-row justify-between items-center text-xs font-mono gap-4">
            <span className="text-purple-300 font-bold uppercase flex items-center space-x-2">
              <span>⚖️ Side-by-Side Generational Delta</span>
            </span>
            <div className="flex items-center space-x-4">
              <span className="text-cyan-300">Base: {activeGen.genCode} ({activeGen.years})</span>
              <span className="text-white/40">vs</span>
              <span className="text-purple-300">Compare: {compareGen.genCode} ({compareGen.years})</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Base Generation Card */}
            <div className="bg-slate-900/90 border-2 border-cyan-400/60 p-6 rounded-3xl space-y-4 shadow-xl">
              <div className="flex justify-between items-start">
                <div>
                  <span className="px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/50 text-cyan-300 font-mono text-[10px] font-bold uppercase">
                    PRIMARY SELECTION
                  </span>
                  <h3 className="text-xl font-black text-white mt-1">{activeGen.genName} ({activeGen.genCode})</h3>
                  <p className="text-xs text-cyan-400 font-mono font-bold">{activeGen.years}</p>
                </div>
                <div className="text-right font-mono">
                  <span className="text-2xl font-black text-white">{activeGen.horsepower} HP</span>
                </div>
              </div>

              <div className="h-44 rounded-2xl overflow-hidden border border-white/10 relative">
                <img src={activeGen.image} alt={activeGen.genName} className="w-full h-full object-cover" />
                <div className="absolute bottom-2 left-2 bg-black/80 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-mono text-white">
                  0-100: {activeGen.zeroToSixtySec}s • Top Speed: {activeGen.topSpeedKmh} km/h
                </div>
              </div>

              <div className="space-y-2 text-xs font-mono">
                <div className="flex justify-between py-1 border-b border-white/10">
                  <span className="text-white/50">Engine Powertrain</span>
                  <span className="text-white font-bold">{activeGen.engine}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-white/10">
                  <span className="text-white/50">Transmission</span>
                  <span className="text-white font-bold">{activeGen.transmission}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-white/10">
                  <span className="text-white/50">Curb Weight</span>
                  <span className="text-white font-bold">{activeGen.curbWeightKg} kg</span>
                </div>
                <div className="flex justify-between py-1 border-b border-white/10">
                  <span className="text-white/50">Original MSRP (USD)</span>
                  <span className="text-cyan-300 font-bold">${activeGen.originalMsrpUsd.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Compare Generation Card */}
            <div className="bg-slate-900/90 border-2 border-purple-400/60 p-6 rounded-3xl space-y-4 shadow-xl">
              <div className="flex justify-between items-start">
                <div>
                  <span className="px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/50 text-purple-300 font-mono text-[10px] font-bold uppercase">
                    COMPARISON TARGET
                  </span>
                  <h3 className="text-xl font-black text-white mt-1">{compareGen.genName} ({compareGen.genCode})</h3>
                  <p className="text-xs text-purple-400 font-mono font-bold">{compareGen.years}</p>
                </div>
                <div className="text-right font-mono">
                  <span className="text-2xl font-black text-white">{compareGen.horsepower} HP</span>
                </div>
              </div>

              <div className="h-44 rounded-2xl overflow-hidden border border-white/10 relative">
                <img src={compareGen.image} alt={compareGen.genName} className="w-full h-full object-cover" />
                <div className="absolute bottom-2 left-2 bg-black/80 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-mono text-white">
                  0-100: {compareGen.zeroToSixtySec}s • Top Speed: {compareGen.topSpeedKmh} km/h
                </div>
              </div>

              <div className="space-y-2 text-xs font-mono">
                <div className="flex justify-between py-1 border-b border-white/10">
                  <span className="text-white/50">Engine Powertrain</span>
                  <span className="text-white font-bold">{compareGen.engine}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-white/10">
                  <span className="text-white/50">Transmission</span>
                  <span className="text-white font-bold">{compareGen.transmission}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-white/10">
                  <span className="text-white/50">Curb Weight</span>
                  <span className="text-white font-bold">{compareGen.curbWeightKg} kg</span>
                </div>
                <div className="flex justify-between py-1 border-b border-white/10">
                  <span className="text-white/50">Original MSRP (USD)</span>
                  <span className="text-purple-300 font-bold">${compareGen.originalMsrpUsd.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Delta Highlights Banner */}
          <div className="p-6 rounded-3xl bg-gradient-to-r from-blue-950 via-slate-900 to-purple-950 border border-white/10 grid grid-cols-1 md:grid-cols-3 gap-4 text-center font-mono">
            <div className="p-3 bg-white/5 rounded-2xl border border-white/10">
              <span className="text-white/50 text-[10px] block uppercase">Power Output Delta</span>
              <span className="text-xl font-black text-cyan-300 block">
                {activeGen.horsepower >= compareGen.horsepower ? "+" : ""}
                {activeGen.horsepower - compareGen.horsepower} HP
              </span>
              <span className="text-[9px] text-white/60">
                ({(((activeGen.horsepower - compareGen.horsepower) / compareGen.horsepower) * 100).toFixed(0)}% Change)
              </span>
            </div>

            <div className="p-3 bg-white/5 rounded-2xl border border-white/10">
              <span className="text-white/50 text-[10px] block uppercase">0-100 km/h Acceleration Delta</span>
              <span className="text-xl font-black text-emerald-400 block">
                {(compareGen.zeroToSixtySec - activeGen.zeroToSixtySec).toFixed(1)}s Faster
              </span>
              <span className="text-[9px] text-white/60">
                ({activeGen.zeroToSixtySec < compareGen.zeroToSixtySec ? "Improved Quickness" : "Slower Acceleration"})
              </span>
            </div>

            <div className="p-3 bg-white/5 rounded-2xl border border-white/10">
              <span className="text-white/50 text-[10px] block uppercase">Weight Difference</span>
              <span className="text-xl font-black text-amber-300 block">
                {activeGen.curbWeightKg - compareGen.curbWeightKg > 0 ? "+" : ""}
                {activeGen.curbWeightKg - compareGen.curbWeightKg} kg
              </span>
              <span className="text-[9px] text-white/60">
                {activeGen.curbWeightKg > compareGen.curbWeightKg ? "Increased Tech/Safety Mass" : "Lighter Construction"}
              </span>
            </div>
          </div>
        </div>
      ) : (
        /* STANDARD DETAILED GENERATION FEATURE SHOWCASE */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative z-10 animate-fade-in">
          {/* Left Column: Image & Highlights */}
          <div className="lg:col-span-6 space-y-6">
            {/* Active Generation Image Card */}
            <div className="relative group rounded-3xl overflow-hidden border border-white/15 bg-slate-900 shadow-2xl h-80">
              <img
                src={activeGen.image}
                alt={activeGen.genName}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent p-6 flex flex-col justify-end">
                <span className="text-cyan-400 font-mono text-xs font-bold uppercase tracking-widest">
                  CHASSIS CODE: {activeGen.genCode} ({activeGen.years})
                </span>
                <h3 className="text-2xl font-black text-white uppercase tracking-tight">
                  {activeGen.genName}
                </h3>
                <p className="text-xs text-white/80 italic mt-1 bg-black/50 p-2.5 rounded-xl border border-white/10 backdrop-blur-md">
                  "{activeGen.historicalTagline}"
                </p>
              </div>
            </div>

            {/* Key Innovations Checklist */}
            <div className="bg-slate-900/60 border border-white/10 p-6 rounded-3xl space-y-3">
              <h4 className="text-xs font-mono font-bold text-cyan-300 uppercase tracking-wider flex items-center space-x-2">
                <span>⚡ Key Engineering Innovations ({activeGen.genCode})</span>
              </h4>
              <ul className="space-y-2 text-xs text-white/80 font-sans">
                {activeGen.keyInnovations.map((item, i) => (
                  <li key={i} className="flex items-start space-x-2 bg-white/5 p-2.5 rounded-xl border border-white/10">
                    <span className="text-cyan-400 font-mono font-bold">0{i + 1}.</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column: Spec Metrics & Evolution Progression Charts */}
          <div className="lg:col-span-6 space-y-6">
            {/* Metrics Quick Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono text-xs">
              <div className="bg-slate-900/80 border border-white/10 p-3.5 rounded-2xl space-y-1">
                <span className="text-white/40 text-[9px] uppercase block">Horsepower</span>
                <span className="text-xl font-black text-cyan-400 block">{activeGen.horsepower} HP</span>
                <span className="text-[9px] text-white/50 block truncate">{activeGen.engine}</span>
              </div>

              <div className="bg-slate-900/80 border border-white/10 p-3.5 rounded-2xl space-y-1">
                <span className="text-white/40 text-[9px] uppercase block">0-100 km/h</span>
                <span className="text-xl font-black text-rose-400 block">{activeGen.zeroToSixtySec}s</span>
                <span className="text-[9px] text-white/50 block">Acceleration</span>
              </div>

              <div className="bg-slate-900/80 border border-white/10 p-3.5 rounded-2xl space-y-1">
                <span className="text-white/40 text-[9px] uppercase block">Top Speed</span>
                <span className="text-xl font-black text-purple-400 block">{activeGen.topSpeedKmh} KM/H</span>
                <span className="text-[9px] text-white/50 block">Track Limited</span>
              </div>

              <div className="bg-slate-900/80 border border-white/10 p-3.5 rounded-2xl space-y-1">
                <span className="text-white/40 text-[9px] uppercase block">Curb Weight</span>
                <span className="text-lg font-bold text-white block">{activeGen.curbWeightKg} KG</span>
                <span className="text-[9px] text-white/50 block">Unladen</span>
              </div>

              <div className="bg-slate-900/80 border border-white/10 p-3.5 rounded-2xl space-y-1">
                <span className="text-white/40 text-[9px] uppercase block">Gearbox</span>
                <span className="text-xs font-bold text-white block truncate">{activeGen.transmission}</span>
                <span className="text-[9px] text-white/50 block">Driveline</span>
              </div>

              <div className="bg-slate-900/80 border border-white/10 p-3.5 rounded-2xl space-y-1">
                <span className="text-white/40 text-[9px] uppercase block">Historical MSRP</span>
                <span className="text-lg font-bold text-amber-300 block">${activeGen.originalMsrpUsd.toLocaleString()}</span>
                <span className="text-[9px] text-white/50 block">Original Base</span>
              </div>
            </div>

            {/* Visual Horsepower & Acceleration Progression Bar Chart */}
            <div className="bg-slate-900/80 border border-white/10 p-6 rounded-3xl space-y-4">
              <div className="flex justify-between items-center font-mono text-xs">
                <h4 className="font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                  <span>📊 Power Output Growth Across Eras</span>
                </h4>
                <span className="text-cyan-400 text-[10px]">HP Progression Bar Chart</span>
              </div>

              {/* Bar Chart Rows */}
              <div className="space-y-3 font-mono text-xs">
                {generations.map((g, idx) => {
                  const hpPct = Math.round((g.horsepower / maxHp) * 100);
                  const isSelected = selectedGenIdx === idx;

                  return (
                    <div key={g.genCode} className="space-y-1">
                      <div className="flex justify-between text-[11px] text-white/80">
                        <span className={`font-bold ${isSelected ? "text-cyan-300" : "text-white/70"}`}>
                          {g.genCode} ({g.years})
                        </span>
                        <span className="font-bold">{g.horsepower} HP • 0-100: {g.zeroToSixtySec}s</span>
                      </div>

                      {/* Visual Bar Container */}
                      <div className="w-full h-3 rounded-full bg-black/60 border border-white/10 overflow-hidden flex">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ${
                            isSelected
                              ? "bg-gradient-to-r from-cyan-500 to-blue-500 shadow-md shadow-cyan-500/50"
                              : "bg-slate-700/80"
                          }`}
                          style={{ width: `${hpPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
