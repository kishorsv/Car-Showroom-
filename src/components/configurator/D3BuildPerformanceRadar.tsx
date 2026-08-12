import React, { useMemo, useState } from "react";
import * as d3 from "d3";
import { VehicleModel, ConfiguratorState } from "../../types";
import { trigger3DHoverHaptic, trigger3DSelectHaptic } from "../../utils/haptics";

interface D3BuildPerformanceRadarProps {
  vehicle: VehicleModel;
  config: ConfiguratorState;
  compact?: boolean;
}

export interface MetricSpec {
  key: string;
  label: string;
  unit: string;
  baseRaw: number;
  customRaw: number;
  formatRaw: (val: number) => string;
  deltaFormat: (delta: number) => string;
  isLowerBetter?: boolean;
  maxScale: number;
}

export const D3BuildPerformanceRadar: React.FC<D3BuildPerformanceRadarProps> = ({
  vehicle,
  config,
  compact = false,
}) => {
  const [hoveredMetric, setHoveredMetric] = useState<MetricSpec | null>(null);

  // Compute calculated base vs custom specs dynamically from vehicle and config
  const metricsData = useMemo(() => {
    const baseHp = vehicle.specs.horsepower;
    const baseTopSpeed = vehicle.specs.topSpeedKmh;
    const baseAccel = vehicle.specs.acceleration0100;
    const baseWeight = vehicle.specs.weightKg;

    // Derived base downforce & cornering Gs based on vehicle category
    const baseDownforce = vehicle.category === "M Performance" || vehicle.category === "iX / Electric" ? 160 : 280;
    const baseCorneringG = vehicle.category === "M Performance" ? 1.25 : 1.15;
    const basePowerToWeight = Math.round((baseHp / (baseWeight / 1000)));

    // Calculate Custom Gains / Modifications from config
    let hpBonus = 0;
    let topSpeedBonus = 0;
    let accelBonus = 0; // Negative is faster (better)
    let weightBonus = 0; // Negative is lighter (better)
    let downforceBonus = 0;
    let corneringGBonus = 0;

    // Carbon Package
    if (config.carbonPackage) {
      hpBonus += 25;
      weightBonus -= 45;
      accelBonus -= 0.12;
      downforceBonus += 40;
      corneringGBonus += 0.06;
    }

    // Exhaust System
    if (config.exhaustSystem?.includes("Titanium")) {
      hpBonus += 35;
      weightBonus -= 15;
      topSpeedBonus += 8;
      accelBonus -= 0.08;
    } else if (config.exhaustSystem?.includes("Sport")) {
      hpBonus += 15;
      topSpeedBonus += 4;
    }

    // Aerodynamics (Wing, Splitter, Diffuser, Side Skirts)
    if (config.rearWing && config.rearWing !== "None") {
      downforceBonus += 75;
      corneringGBonus += 0.08;
    }
    if (config.frontSplitter) {
      downforceBonus += 35;
      corneringGBonus += 0.04;
    }
    if (config.rearDiffuser) {
      downforceBonus += 30;
      topSpeedBonus += 3;
    }
    if (config.sideSkirts) {
      downforceBonus += 20;
    }

    // Wheels & Suspension
    if (config.wheelSize >= 21) {
      corneringGBonus += 0.05;
    }
    if (config.suspensionHeight === "lowered" || config.suspensionHeight === "track") {
      corneringGBonus += 0.09;
      accelBonus -= 0.05;
      downforceBonus += 15;
    }

    // Calculate Custom Final Specs
    const customHp = baseHp + hpBonus;
    const customTopSpeed = baseTopSpeed + topSpeedBonus;
    const customAccel = Math.max(1.8, Number((baseAccel + accelBonus).toFixed(2)));
    const customWeight = baseWeight + weightBonus;
    const customDownforce = baseDownforce + downforceBonus;
    const customCorneringG = Number((baseCorneringG + corneringGBonus).toFixed(2));
    const customPowerToWeight = Math.round((customHp / (customWeight / 1000)));

    const specsList: MetricSpec[] = [
      {
        key: "horsepower",
        label: "Engine Power",
        unit: "HP",
        baseRaw: baseHp,
        customRaw: customHp,
        formatRaw: (v) => `${Math.round(v)} HP`,
        deltaFormat: (d) => `${d >= 0 ? "+" : ""}${Math.round(d)} HP`,
        maxScale: Math.max(1000, baseHp * 1.35),
      },
      {
        key: "accel",
        label: "0-100 Accel",
        unit: "s",
        baseRaw: baseAccel,
        customRaw: customAccel,
        formatRaw: (v) => `${v.toFixed(2)}s`,
        deltaFormat: (d) => `${d <= 0 ? "" : "+"}${d.toFixed(2)}s`,
        isLowerBetter: true,
        maxScale: 6.0,
      },
      {
        key: "topSpeed",
        label: "Top Speed",
        unit: "km/h",
        baseRaw: baseTopSpeed,
        customRaw: customTopSpeed,
        formatRaw: (v) => `${Math.round(v)} km/h`,
        deltaFormat: (d) => `${d >= 0 ? "+" : ""}${Math.round(d)} km/h`,
        maxScale: Math.max(380, baseTopSpeed * 1.25),
      },
      {
        key: "downforce",
        label: "Aero Downforce",
        unit: "kg",
        baseRaw: baseDownforce,
        customRaw: customDownforce,
        formatRaw: (v) => `${Math.round(v)} kg`,
        deltaFormat: (d) => `${d >= 0 ? "+" : ""}${Math.round(d)} kg`,
        maxScale: Math.max(500, baseDownforce * 2),
      },
      {
        key: "cornering",
        label: "Lateral Stability",
        unit: "G",
        baseRaw: baseCorneringG,
        customRaw: customCorneringG,
        formatRaw: (v) => `${v.toFixed(2)} G`,
        deltaFormat: (d) => `${d >= 0 ? "+" : ""}${d.toFixed(2)} G`,
        maxScale: 2.0,
      },
      {
        key: "powerToWeight",
        label: "Power/Weight",
        unit: "hp/t",
        baseRaw: basePowerToWeight,
        customRaw: customPowerToWeight,
        formatRaw: (v) => `${Math.round(v)} hp/t`,
        deltaFormat: (d) => `${d >= 0 ? "+" : ""}${Math.round(d)} hp/t`,
        maxScale: Math.max(700, basePowerToWeight * 1.4),
      },
    ];

    return specsList;
  }, [vehicle, config]);

  // Geometry dimensions for SVG radar chart
  const svgSize = compact ? 280 : 340;
  const centerX = svgSize / 2;
  const centerY = svgSize / 2;
  const radius = compact ? 95 : 115;
  const numMetrics = metricsData.length;
  const angleSlice = (Math.PI * 2) / numMetrics;

  // D3 Scale to map metric score (0 - 100) to radial distance
  const rScale = useMemo(() => {
    return d3.scaleLinear().domain([0, 100]).range([0, radius]);
  }, [radius]);

  // Normalize raw spec values to 0 - 100 score scale
  const normalizeScore = (metric: MetricSpec, rawVal: number) => {
    if (metric.isLowerBetter) {
      // For acceleration 0-100: 1.5s = 100 pts, 6.0s = 20 pts
      const minPossible = 1.5;
      const maxPossible = metric.maxScale;
      const score = 100 - ((rawVal - minPossible) / (maxPossible - minPossible)) * 80;
      return Math.min(100, Math.max(10, score));
    } else {
      const score = (rawVal / metric.maxScale) * 100;
      return Math.min(100, Math.max(10, score));
    }
  };

  // Compute D3 coordinates for Base vs Custom Spec polygons
  const basePoints = useMemo(() => {
    return metricsData.map((m, i) => {
      const score = normalizeScore(m, m.baseRaw);
      const r = rScale(score);
      const angle = i * angleSlice - Math.PI / 2;
      return {
        x: centerX + r * Math.cos(angle),
        y: centerY + r * Math.sin(angle),
        angle,
        score,
        metric: m,
      };
    });
  }, [metricsData, rScale, centerX, centerY, angleSlice]);

  const customPoints = useMemo(() => {
    return metricsData.map((m, i) => {
      const score = normalizeScore(m, m.customRaw);
      const r = rScale(score);
      const angle = i * angleSlice - Math.PI / 2;
      return {
        x: centerX + r * Math.cos(angle),
        y: centerY + r * Math.sin(angle),
        angle,
        score,
        metric: m,
      };
    });
  }, [metricsData, rScale, centerX, centerY, angleSlice]);

  // Generate SVG polygon path strings with D3 line generator
  const createPathString = (points: { x: number; y: number }[]) => {
    const lineGenerator = d3
      .line<{ x: number; y: number }>()
      .x((d) => d.x)
      .y((d) => d.y)
      .curve(d3.curveLinearClosed);
    return lineGenerator(points) || "";
  };

  const basePathString = useMemo(() => createPathString(basePoints), [basePoints]);
  const customPathString = useMemo(() => createPathString(customPoints), [customPoints]);

  const gridLevels = [20, 40, 60, 80, 100];

  return (
    <div className="bg-slate-900/90 border border-white/10 rounded-3xl p-5 backdrop-blur-2xl shadow-2xl space-y-4">
      {/* Title & Legend */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <div>
          <div className="flex items-center space-x-2 text-cyan-400 text-[10px] font-mono font-bold uppercase tracking-widest">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span>D3 REAL-TIME BUILD DYNAMICS</span>
          </div>
          <h3 className="text-base font-black text-white uppercase tracking-tight">
            Build Performance Radar
          </h3>
        </div>

        {/* Legend Badges */}
        <div className="flex items-center space-x-3 text-[10px] font-mono font-bold">
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full border border-cyan-400/80 bg-cyan-500/20" />
            <span className="text-cyan-300">Stock Factory</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full border border-purple-400 bg-purple-500/80 shadow-sm shadow-purple-500" />
            <span className="text-purple-300">Custom Spec</span>
          </div>
        </div>
      </div>

      {/* Radar SVG Chart Canvas */}
      <div className="relative flex justify-center items-center py-1">
        <svg
          width={svgSize}
          height={svgSize}
          className="overflow-visible select-none"
        >
          {/* Radial Grid Web Rings */}
          {gridLevels.map((level) => {
            const levelR = rScale(level);
            const levelPoints = metricsData.map((_, i) => {
              const angle = i * angleSlice - Math.PI / 2;
              return {
                x: centerX + levelR * Math.cos(angle),
                y: centerY + levelR * Math.sin(angle),
              };
            });
            return (
              <polygon
                key={level}
                points={levelPoints.map((p) => `${p.x},${p.y}`).join(" ")}
                fill="none"
                stroke="rgba(255, 255, 255, 0.08)"
                strokeDasharray={level === 100 ? "none" : "2,2"}
                strokeWidth={level === 100 ? "1.5" : "1"}
              />
            );
          })}

          {/* Radial Spokes / Axis Lines */}
          {metricsData.map((m, i) => {
            const angle = i * angleSlice - Math.PI / 2;
            const lineX = centerX + radius * Math.cos(angle);
            const lineY = centerY + radius * Math.sin(angle);
            return (
              <line
                key={m.key}
                x1={centerX}
                y1={centerY}
                x2={lineX}
                y2={lineY}
                stroke="rgba(255, 255, 255, 0.12)"
                strokeWidth="1"
              />
            );
          })}

          {/* Polygon 1: Factory Base Spec (Cyan Dashed) */}
          <path
            d={basePathString}
            fill="rgba(6, 182, 212, 0.12)"
            stroke="#06b6d4"
            strokeWidth="1.8"
            strokeDasharray="4,3"
            className="transition-all duration-500 ease-out"
          />

          {/* Polygon 2: Custom Spec Build (Glow Purple Solid) */}
          <path
            d={customPathString}
            fill="rgba(168, 85, 247, 0.28)"
            stroke="#a855f7"
            strokeWidth="2.5"
            className="transition-all duration-500 ease-out filter drop-shadow-[0_0_8px_rgba(168,85,247,0.6)]"
          />

          {/* Base Spec Points */}
          {basePoints.map((p, i) => (
            <circle
              key={`base-pt-${i}`}
              cx={p.x}
              cy={p.y}
              r="3.5"
              fill="#06b6d4"
              stroke="#090a0f"
              strokeWidth="1"
              className="transition-all duration-500"
            />
          ))}

          {/* Custom Spec Interactive Hover Vertices */}
          {customPoints.map((p, i) => {
            const isHovered = hoveredMetric?.key === p.metric.key;
            return (
              <g key={`custom-pt-${i}`}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isHovered ? "7" : "5"}
                  fill="#a855f7"
                  stroke="#ffffff"
                  strokeWidth="2"
                  className="cursor-pointer transition-all duration-300 transform active:scale-125"
                  onMouseEnter={() => {
                    trigger3DHoverHaptic();
                    setHoveredMetric(p.metric);
                  }}
                  onMouseLeave={() => setHoveredMetric(null)}
                />
              </g>
            );
          })}

          {/* Axis Labels Around Radar Perimeter */}
          {metricsData.map((m, i) => {
            const angle = i * angleSlice - Math.PI / 2;
            const labelDist = radius + (compact ? 22 : 28);
            const lx = centerX + labelDist * Math.cos(angle);
            const ly = centerY + labelDist * Math.sin(angle);

            // Determine text anchor based on position
            let textAnchor = "middle";
            if (Math.abs(Math.cos(angle)) > 0.3) {
              textAnchor = Math.cos(angle) > 0 ? "start" : "end";
            }

            const isHovered = hoveredMetric?.key === m.key;

            return (
              <text
                key={`label-${m.key}`}
                x={lx}
                y={ly}
                textAnchor={textAnchor}
                dominantBaseline="central"
                onMouseEnter={() => {
                  trigger3DHoverHaptic();
                  setHoveredMetric(m);
                }}
                onMouseLeave={() => setHoveredMetric(null)}
                className={`text-[10px] font-mono font-bold cursor-pointer transition-colors ${
                  isHovered ? "fill-purple-300 font-black text-xs" : "fill-slate-300 hover:fill-white"
                }`}
              >
                {m.label}
              </text>
            );
          })}
        </svg>

        {/* Hover Floating Tooltip */}
        {hoveredMetric && (
          <div className="absolute top-2 left-1/2 transform -translate-x-1/2 bg-slate-950/95 border border-purple-400/50 p-2.5 rounded-xl shadow-2xl backdrop-blur-md text-center pointer-events-none z-20 animate-fade-in min-w-[180px]">
            <span className="text-[10px] font-mono text-purple-400 uppercase font-bold tracking-wider block">
              {hoveredMetric.label}
            </span>
            <div className="flex items-center justify-center space-x-3 mt-1 text-xs font-mono font-bold">
              <span className="text-cyan-400">Base: {hoveredMetric.formatRaw(hoveredMetric.baseRaw)}</span>
              <span className="text-white">→</span>
              <span className="text-purple-300 font-extrabold">
                Custom: {hoveredMetric.formatRaw(hoveredMetric.customRaw)}
              </span>
            </div>
            <div className="mt-1 pt-1 border-t border-white/10 text-[10px] font-mono font-extrabold text-emerald-400">
              Delta: {hoveredMetric.deltaFormat(
                hoveredMetric.isLowerBetter
                  ? hoveredMetric.customRaw - hoveredMetric.baseRaw
                  : hoveredMetric.customRaw - hoveredMetric.baseRaw
              )}
            </div>
          </div>
        )}
      </div>

      {/* Performance Delta Stat Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-white/10">
        {metricsData.map((m) => {
          const rawDelta = m.customRaw - m.baseRaw;
          const isImproved = m.isLowerBetter ? rawDelta < 0 : rawDelta > 0;
          const isNeutral = Math.abs(rawDelta) < 0.001;

          return (
            <div
              key={m.key}
              onMouseEnter={() => trigger3DHoverHaptic()}
              className={`p-2.5 rounded-2xl border transition-all ${
                hoveredMetric?.key === m.key
                  ? "bg-purple-900/40 border-purple-400 shadow-md shadow-purple-500/20"
                  : "bg-black/30 border-white/5 hover:border-white/20"
              }`}
            >
              <span className="text-[10px] font-mono text-slate-400 block truncate">{m.label}</span>
              <div className="flex items-baseline justify-between mt-1">
                <span className="text-xs font-black text-white font-mono">
                  {m.formatRaw(m.customRaw)}
                </span>
                {!isNeutral && (
                  <span
                    className={`text-[10px] font-mono font-extrabold px-1.5 py-0.5 rounded-full ${
                      isImproved
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                    }`}
                  >
                    {m.deltaFormat(rawDelta)}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
