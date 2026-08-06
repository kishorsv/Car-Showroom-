import React, { useState, useMemo } from "react";
import * as d3 from "d3";
import { VehicleModel } from "../../types";

interface VehicleRadarComparisonModalProps {
  vehicles: VehicleModel[];
  initialVehicleA?: VehicleModel;
  initialVehicleB?: VehicleModel;
  isOpen: boolean;
  onClose: () => void;
  onSelectConfigure?: (vehicle: VehicleModel) => void;
}

interface RadarMetric {
  key: string;
  label: string;
  unit: string;
  getValue: (v: VehicleModel) => number;
  formatRaw: (v: VehicleModel) => string;
  minDomain: number;
  maxDomain: number;
}

export const VehicleRadarComparisonModal: React.FC<VehicleRadarComparisonModalProps> = ({
  vehicles,
  initialVehicleA,
  initialVehicleB,
  isOpen,
  onClose,
  onSelectConfigure,
}) => {
  // Selected Vehicles for Comparison
  const [vehicleAId, setVehicleAId] = useState<string>(
    initialVehicleA?.id || vehicles[0]?.id || ""
  );
  const [vehicleBId, setVehicleBId] = useState<string>(
    initialVehicleB?.id || vehicles[1]?.id || vehicles[0]?.id || ""
  );

  const vehicleA = useMemo(
    () => vehicles.find((v) => v.id === vehicleAId) || vehicles[0],
    [vehicles, vehicleAId]
  );
  const vehicleB = useMemo(
    () => vehicles.find((v) => v.id === vehicleBId) || vehicles[1] || vehicles[0],
    [vehicles, vehicleBId]
  );

  const [activeHoverMetric, setActiveHoverMetric] = useState<string | null>(null);

  // Compute maximums dynamically across the entire dataset to normalize 0 - 100%
  const maxValues = useMemo(() => {
    return {
      horsepower: d3.max(vehicles, (v: VehicleModel) => v.specs.horsepower) || 800,
      torque: d3.max(vehicles, (v: VehicleModel) => v.specs.torqueNm) || 1000,
      minAccel: d3.min(vehicles, (v: VehicleModel) => v.specs.acceleration0100) || 2.0,
      maxAccel: d3.max(vehicles, (v: VehicleModel) => v.specs.acceleration0100) || 6.5,
      topSpeed: d3.max(vehicles, (v: VehicleModel) => v.specs.topSpeedKmh) || 330,
      minWeight: d3.min(vehicles, (v: VehicleModel) => v.specs.weightKg) || 1400,
      maxWeight: d3.max(vehicles, (v: VehicleModel) => v.specs.weightKg) || 2800,
      bootSpace: d3.max(vehicles, (v: VehicleModel) => v.specs.bootSpaceLiters) || 600,
    };
  }, [vehicles]);

  // Define 6 radar metrics
  const metrics: RadarMetric[] = useMemo(
    () => [
      {
        key: "horsepower",
        label: "Horsepower",
        unit: "HP",
        getValue: (v) => Math.min(100, Math.max(10, (v.specs.horsepower / maxValues.horsepower) * 100)),
        formatRaw: (v) => `${v.specs.horsepower} HP`,
        minDomain: 0,
        maxDomain: maxValues.horsepower,
      },
      {
        key: "torque",
        label: "Torque",
        unit: "Nm",
        getValue: (v) => Math.min(100, Math.max(10, (v.specs.torqueNm / maxValues.torque) * 100)),
        formatRaw: (v) => `${v.specs.torqueNm} Nm`,
        minDomain: 0,
        maxDomain: maxValues.torque,
      },
      {
        key: "acceleration",
        label: "Acceleration",
        unit: "0-100 km/h",
        // Invert so faster acceleration = higher radar score
        getValue: (v) => {
          const accel = v.specs.acceleration0100;
          const normalized = (maxValues.maxAccel - accel) / (maxValues.maxAccel - maxValues.minAccel);
          return Math.min(100, Math.max(15, normalized * 90 + 10));
        },
        formatRaw: (v) => `${v.specs.acceleration0100}s`,
        minDomain: maxValues.maxAccel,
        maxDomain: maxValues.minAccel,
      },
      {
        key: "topSpeed",
        label: "Top Speed",
        unit: "km/h",
        getValue: (v) => Math.min(100, Math.max(10, (v.specs.topSpeedKmh / maxValues.topSpeed) * 100)),
        formatRaw: (v) => `${v.specs.topSpeedKmh} KM/H`,
        minDomain: 0,
        maxDomain: maxValues.topSpeed,
      },
      {
        key: "lightweight",
        label: "Agility (Weight)",
        unit: "kg",
        // Invert weight so lighter = higher agility score
        getValue: (v) => {
          const normalized = (maxValues.maxWeight - v.specs.weightKg) / (maxValues.maxWeight - maxValues.minWeight);
          return Math.min(100, Math.max(15, normalized * 85 + 15));
        },
        formatRaw: (v) => `${v.specs.weightKg} KG`,
        minDomain: maxValues.maxWeight,
        maxDomain: maxValues.minWeight,
      },
      {
        key: "bootSpace",
        label: "Boot Space",
        unit: "L",
        getValue: (v) => Math.min(100, Math.max(10, (v.specs.bootSpaceLiters / maxValues.bootSpace) * 100)),
        formatRaw: (v) => `${v.specs.bootSpaceLiters} L`,
        minDomain: 0,
        maxDomain: maxValues.bootSpace,
      },
    ],
    [maxValues]
  );

  // Radar Chart Layout Geometry Setup
  const svgWidth = 460;
  const svgHeight = 420;
  const centerX = svgWidth / 2;
  const centerY = svgHeight / 2 - 10;
  const radius = 145;

  const numMetrics = metrics.length;
  const angleSlice = (Math.PI * 2) / numMetrics;

  // Linear scale mapping normalized score (0 - 100) to pixel radius
  const rScale = useMemo(() => {
    return d3.scaleLinear().domain([0, 100]).range([0, radius]);
  }, [radius]);

  // Compute point coordinates for a dataset
  const getCoordinates = (vehicle: VehicleModel) => {
    return metrics.map((metric, i) => {
      const score = metric.getValue(vehicle);
      const r = rScale(score);
      const angle = i * angleSlice - Math.PI / 2; // Offset so first axis points straight up
      const x = centerX + r * Math.cos(angle);
      const y = centerY + r * Math.sin(angle);
      return { x, y, score, metric, angle, raw: metric.formatRaw(vehicle) };
    });
  };

  const pointsA = useMemo(() => (vehicleA ? getCoordinates(vehicleA) : []), [vehicleA, metrics, rScale]);
  const pointsB = useMemo(() => (vehicleB ? getCoordinates(vehicleB) : []), [vehicleB, metrics, rScale]);

  // Polygon path string generators using D3 line
  const createPathString = (points: { x: number; y: number }[]) => {
    const lineGenerator = d3
      .line<{ x: number; y: number }>()
      .x((d) => d.x)
      .y((d) => d.y)
      .curve(d3.curveLinearClosed);
    return lineGenerator(points) || "";
  };

  const pathA = useMemo(() => createPathString(pointsA), [pointsA]);
  const pathB = useMemo(() => createPathString(pointsB), [pointsB]);

  // Grid levels (20%, 40%, 60%, 80%, 100%)
  const gridLevels = [20, 40, 60, 80, 100];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-2xl p-3 md:p-6 overflow-y-auto">
      <div className="bg-slate-950 border border-white/15 rounded-3xl w-full max-w-5xl space-y-6 p-6 md:p-8 shadow-2xl relative animate-scale-up my-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 text-white/50 hover:text-white text-lg font-bold w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center transition"
        >
          ✕
        </button>

        {/* Modal Header */}
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-600/20 border border-blue-400/30 text-blue-300 font-mono text-[10px] uppercase font-bold tracking-widest">
            ★ D3 PERFORMANCE RADAR COMPARISON
          </div>
          <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight">
            Side-By-Side Vehicle Radar Analytics
          </h2>
          <p className="text-xs text-white/60">
            Compare horsepower, torque, acceleration dynamics, top speed, and agility metrics on an interactive D3 radar chart.
          </p>
        </div>

        {/* Vehicle Selection Controls Bar */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white/5 border border-white/10 p-4 rounded-2xl backdrop-blur-xl">
          {/* Vehicle A Selector */}
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-blue-500 shadow-md shadow-blue-500/50" />
              <label className="text-xs font-mono font-bold text-blue-400 uppercase">Vehicle A (Primary)</label>
            </div>
            <select
              value={vehicleAId}
              onChange={(e) => setVehicleAId(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-blue-500/40 text-xs font-bold text-white focus:outline-none focus:border-blue-400"
            >
              {vehicles.map((v) => (
                <option key={v.id} value={v.id} className="bg-slate-900 text-white">
                  {v.series} — {v.name} (${v.price.toLocaleString()})
                </option>
              ))}
            </select>
          </div>

          {/* Vehicle B Selector */}
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-rose-500 shadow-md shadow-rose-500/50" />
              <label className="text-xs font-mono font-bold text-rose-400 uppercase">Vehicle B (Challenger)</label>
            </div>
            <select
              value={vehicleBId}
              onChange={(e) => setVehicleBId(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-rose-500/40 text-xs font-bold text-white focus:outline-none focus:border-rose-400"
            >
              {vehicles.map((v) => (
                <option key={v.id} value={v.id} className="bg-slate-900 text-white">
                  {v.series} — {v.name} (${v.price.toLocaleString()})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Main Comparison Area: D3 Chart Left, Spec Cards Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left Column: D3 Radar Chart SVG */}
          <div className="lg:col-span-6 bg-slate-900/60 border border-white/10 p-4 rounded-3xl flex flex-col items-center justify-center relative shadow-inner overflow-hidden">
            <svg width={svgWidth} height={svgHeight} className="overflow-visible">
              <defs>
                {/* Glow Filter Vehicle A */}
                <filter id="glow-blue" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
                {/* Glow Filter Vehicle B */}
                <filter id="glow-rose" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* Concentric Grid Levels */}
              {gridLevels.map((level) => {
                const levelRadius = rScale(level);
                const gridPoints = metrics.map((_, i) => {
                  const angle = i * angleSlice - Math.PI / 2;
                  return {
                    x: centerX + levelRadius * Math.cos(angle),
                    y: centerY + levelRadius * Math.sin(angle),
                  };
                });
                return (
                  <g key={level}>
                    <path
                      d={createPathString(gridPoints)}
                      fill="none"
                      stroke="rgba(255, 255, 255, 0.12)"
                      strokeWidth={1}
                      strokeDasharray={level < 100 ? "3 3" : undefined}
                    />
                    <text
                      x={centerX + 5}
                      y={centerY - levelRadius - 2}
                      fill="rgba(255, 255, 255, 0.35)"
                      fontSize={8}
                      fontFamily="monospace"
                    >
                      {level}%
                    </text>
                  </g>
                );
              })}

              {/* Radial Axis Spokes */}
              {metrics.map((metric, i) => {
                const angle = i * angleSlice - Math.PI / 2;
                const axisX = centerX + radius * Math.cos(angle);
                const axisY = centerY + radius * Math.sin(angle);

                // Label Offsets
                const labelRadius = radius + 28;
                const labelX = centerX + labelRadius * Math.cos(angle);
                const labelY = centerY + labelRadius * Math.sin(angle);

                const isHovered = activeHoverMetric === metric.key;

                return (
                  <g key={metric.key}>
                    <line
                      x1={centerX}
                      y1={centerY}
                      x2={axisX}
                      y2={axisY}
                      stroke={isHovered ? "rgba(59, 130, 246, 0.8)" : "rgba(255, 255, 255, 0.15)"}
                      strokeWidth={isHovered ? 1.8 : 1}
                    />

                    {/* Metric Axis Label */}
                    <text
                      x={labelX}
                      y={labelY}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill={isHovered ? "#60a5fa" : "rgba(255, 255, 255, 0.75)"}
                      fontSize={10}
                      fontWeight={isHovered ? "bold" : "600"}
                      fontFamily="sans-serif"
                      className="cursor-pointer transition-all"
                      onMouseEnter={() => setActiveHoverMetric(metric.key)}
                      onMouseLeave={() => setActiveHoverMetric(null)}
                    >
                      {metric.label}
                    </text>
                  </g>
                );
              })}

              {/* Polygon Area Vehicle B (Rose) */}
              <path
                d={pathB}
                fill="rgba(244, 63, 94, 0.25)"
                stroke="#f43f5e"
                strokeWidth={2.5}
                filter="url(#glow-rose)"
                className="transition-all duration-500"
              />

              {/* Polygon Area Vehicle A (Blue) */}
              <path
                d={pathA}
                fill="rgba(59, 130, 246, 0.30)"
                stroke="#3b82f6"
                strokeWidth={2.5}
                filter="url(#glow-blue)"
                className="transition-all duration-500"
              />

              {/* Vertex Nodes Vehicle B */}
              {pointsB.map((pt) => {
                const isHovered = activeHoverMetric === pt.metric.key;
                return (
                  <circle
                    key={`b-${pt.metric.key}`}
                    cx={pt.x}
                    cy={pt.y}
                    r={isHovered ? 6 : 4}
                    fill="#f43f5e"
                    stroke="#ffffff"
                    strokeWidth={1.5}
                    className="cursor-pointer transition-all"
                    onMouseEnter={() => setActiveHoverMetric(pt.metric.key)}
                    onMouseLeave={() => setActiveHoverMetric(null)}
                  />
                );
              })}

              {/* Vertex Nodes Vehicle A */}
              {pointsA.map((pt) => {
                const isHovered = activeHoverMetric === pt.metric.key;
                return (
                  <circle
                    key={`a-${pt.metric.key}`}
                    cx={pt.x}
                    cy={pt.y}
                    r={isHovered ? 6 : 4}
                    fill="#3b82f6"
                    stroke="#ffffff"
                    strokeWidth={1.5}
                    className="cursor-pointer transition-all"
                    onMouseEnter={() => setActiveHoverMetric(pt.metric.key)}
                    onMouseLeave={() => setActiveHoverMetric(null)}
                  />
                );
              })}
            </svg>

            {/* Radar Legend & Active Hover Tooltip */}
            <div className="flex items-center justify-between w-full pt-2 border-t border-white/10 px-2 text-xs font-mono">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                  <span className="text-white/80 font-bold text-[11px] truncate max-w-[120px]">{vehicleA.name}</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                  <span className="text-white/80 font-bold text-[11px] truncate max-w-[120px]">{vehicleB.name}</span>
                </div>
              </div>

              {activeHoverMetric && (
                <span className="text-[10px] text-blue-300 font-bold animate-pulse">
                  Hovering: {metrics.find((m) => m.key === activeHoverMetric)?.label}
                </span>
              )}
            </div>
          </div>

          {/* Right Column: Detailed Metric Breakdown Table & Lead Badges */}
          <div className="lg:col-span-6 space-y-3">
            <div className="text-xs font-mono font-bold text-white/50 uppercase tracking-wider mb-2">
              Performance Delta Matrix
            </div>

            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1 scrollbar-none">
              {metrics.map((m) => {
                const valA = m.formatRaw(vehicleA);
                const valB = m.formatRaw(vehicleB);
                const scoreA = m.getValue(vehicleA);
                const scoreB = m.getValue(vehicleB);

                const isALead = scoreA > scoreB + 0.1;
                const isBLead = scoreB > scoreA + 0.1;
                const isTie = Math.abs(scoreA - scoreB) <= 0.1;

                return (
                  <div
                    key={m.key}
                    onMouseEnter={() => setActiveHoverMetric(m.key)}
                    onMouseLeave={() => setActiveHoverMetric(null)}
                    className={`p-3 rounded-2xl border transition-all ${
                      activeHoverMetric === m.key
                        ? "bg-blue-600/15 border-blue-400/60 shadow-lg"
                        : "bg-white/5 border-white/10 hover:border-white/20"
                    }`}
                  >
                    <div className="flex justify-between items-center text-xs mb-1.5">
                      <span className="font-bold text-white uppercase text-[11px]">{m.label}</span>
                      <span className="text-[10px] font-mono text-white/40">
                        {isTie ? "Matched" : isALead ? `${vehicleA.name} leads` : `${vehicleB.name} leads`}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                      {/* Vehicle A Spec Box */}
                      <div
                        className={`p-2 rounded-xl border flex justify-between items-center ${
                          isALead
                            ? "bg-blue-600/20 border-blue-500/50 text-blue-300 font-bold"
                            : "bg-black/30 border-white/5 text-white/70"
                        }`}
                      >
                        <span className="text-[10px] text-white/40 uppercase">A</span>
                        <span>{valA}</span>
                        {isALead && <span className="text-[9px] bg-blue-500 text-white px-1.5 py-0.2 rounded font-black">LEAD</span>}
                      </div>

                      {/* Vehicle B Spec Box */}
                      <div
                        className={`p-2 rounded-xl border flex justify-between items-center ${
                          isBLead
                            ? "bg-rose-600/20 border-rose-500/50 text-rose-300 font-bold"
                            : "bg-black/30 border-white/5 text-white/70"
                        }`}
                      >
                        <span className="text-[10px] text-white/40 uppercase">B</span>
                        <span>{valB}</span>
                        {isBLead && <span className="text-[9px] bg-rose-500 text-white px-1.5 py-0.2 rounded font-black">LEAD</span>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quick Action Footer Buttons */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => {
                  onClose();
                  if (onSelectConfigure) onSelectConfigure(vehicleA);
                }}
                className="py-3 px-4 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs uppercase shadow-lg shadow-blue-600/30 transition text-center truncate"
              >
                Configure {vehicleA.series}
              </button>

              <button
                onClick={() => {
                  onClose();
                  if (onSelectConfigure) onSelectConfigure(vehicleB);
                }}
                className="py-3 px-4 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs uppercase shadow-lg shadow-rose-600/30 transition text-center truncate"
              >
                Configure {vehicleB.series}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
