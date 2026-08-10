import React, { useState, useEffect, useRef, useMemo } from "react";
import * as d3 from "d3";
import { VehicleModel } from "../../types";

interface D3PerformanceDashboardProps {
  vehicle: VehicleModel;
}

export interface DynoDataPoint {
  rpm: number;
  horsepower: number;
  torqueNm: number;
  boostBar: number;
}

export interface AccelDataPoint {
  timeSec: number;
  speedKmh: number;
  gForce: number;
}

export const D3PerformanceDashboard: React.FC<D3PerformanceDashboardProps> = ({ vehicle }) => {
  // Mode Controls
  const [driveMode, setDriveMode] = useState<"comfort" | "sport" | "track" | "stage1">("sport");
  const [powerUnit, setPowerUnit] = useState<"hp" | "kw">("hp");
  const [torqueUnit, setTorqueUnit] = useState<"nm" | "lbft">("nm");
  const [xDriveMode, setXDriveMode] = useState<"4wd_comfort" | "4wd_sport" | "2wd_drift">("4wd_sport");

  // Live Throttle / RPM Simulator State
  const [simulatedRpm, setSimulatedRpm] = useState<number>(3500);
  const [isRevving, setIsRevving] = useState<boolean>(false);

  // SVG Chart Container References
  const dynoChartRef = useRef<SVGSVGElement | null>(null);
  const accelChartRef = useRef<SVGSVGElement | null>(null);
  const torqueDistRef = useRef<SVGSVGElement | null>(null);

  // Multipliers based on Drive Mode
  const modeMultiplier = useMemo(() => {
    switch (driveMode) {
      case "comfort":
        return 0.88;
      case "sport":
        return 1.0;
      case "track":
        return 1.12; // M Overboost
      case "stage1":
        return 1.25; // ECU Stage 1 Tune
      default:
        return 1.0;
    }
  }, [driveMode]);

  // Base Specs
  const peakHp = Math.round(vehicle.specs.horsepower * modeMultiplier);
  const peakTorqueNm = Math.round(vehicle.specs.torqueNm * modeMultiplier);
  const zeroToHundred = parseFloat((vehicle.specs.acceleration0100 / (modeMultiplier * 0.98)).toFixed(2));
  const isEV = vehicle.fuelType === "100% Electric" || vehicle.fuelType === "Plug-in Hybrid";

  // ---------------------------------------------------------------------------
  // 1. GENERATE DYNO CURVE DATA POINTS
  // ---------------------------------------------------------------------------
  const dynoData = useMemo<DynoDataPoint[]>(() => {
    const points: DynoDataPoint[] = [];
    const minRpm = isEV ? 0 : 1000;
    const maxRpm = isEV ? 14000 : 7500;
    const step = isEV ? 500 : 250;

    for (let rpm = minRpm; rpm <= maxRpm; rpm += step) {
      let hp = 0;
      let torque = 0;
      let boost = 0;

      if (isEV) {
        // Electric Motor Characteristics: Instant flat max torque up to ~5000 RPM, then power stays flat while torque decays
        if (rpm <= 5000) {
          torque = peakTorqueNm;
          hp = Math.round((torque * rpm) / 9549);
          hp = Math.min(hp, peakHp);
        } else {
          hp = peakHp;
          torque = Math.round((peakHp * 9549) / rpm);
        }
        boost = 0;
      } else {
        // Combustion / Hybrid Turbo Engine Profile
        // Torque Plateau typically between 1800 - 5500 RPM
        const torqueRpmStart = 1800;
        const torqueRpmEnd = 5800;
        const hpPeakRpm = 6200;

        if (rpm < torqueRpmStart) {
          const factor = Math.pow(rpm / torqueRpmStart, 1.2);
          torque = peakTorqueNm * (0.45 + 0.55 * factor);
          boost = 0.5 + 0.9 * factor;
        } else if (rpm <= torqueRpmEnd) {
          torque = peakTorqueNm * (0.98 + 0.02 * Math.sin((rpm / 1000) * Math.PI));
          boost = 1.4 * modeMultiplier;
        } else {
          const decay = Math.pow((maxRpm - rpm) / (maxRpm - torqueRpmEnd), 0.85);
          torque = peakTorqueNm * Math.max(0.35, decay);
          boost = 1.4 * Math.max(0.4, decay);
        }

        // HP = (Torque * RPM) / 9549 (in Metric HP / kW formula approximation)
        hp = Math.round((torque * rpm) / 7120);
        if (rpm > hpPeakRpm) {
          const hpDecay = Math.pow((maxRpm - rpm) / (maxRpm - hpPeakRpm), 0.7);
          hp = Math.round(peakHp * (0.85 + 0.15 * hpDecay));
        } else {
          hp = Math.min(hp, peakHp);
        }
      }

      points.push({
        rpm,
        horsepower: Math.max(10, hp),
        torqueNm: Math.max(20, torque),
        boostBar: parseFloat(boost.toFixed(2)),
      });
    }

    return points;
  }, [peakHp, peakTorqueNm, isEV, modeMultiplier]);

  // ---------------------------------------------------------------------------
  // 2. GENERATE LAUNCH ACCELERATION DATA
  // ---------------------------------------------------------------------------
  const accelData = useMemo<AccelDataPoint[]>(() => {
    const points: AccelDataPoint[] = [];
    const totalDurationSec = Math.max(10, Math.ceil(zeroToHundred * 2.2));
    const step = 0.2;

    for (let t = 0; t <= totalDurationSec; t = parseFloat((t + step).toFixed(1))) {
      let speed = 0;
      let g = 0;

      if (t === 0) {
        speed = 0;
        g = 0;
      } else if (t < 0.4) {
        // Launch Clutch Dump / Torque Converter Bite
        speed = (t / 0.4) * 18;
        g = 1.15 * modeMultiplier;
      } else if (t <= zeroToHundred) {
        // 0 to 100 Phase
        const progress = (t - 0.4) / (zeroToHundred - 0.4);
        speed = 18 + progress * (100 - 18);
        g = 0.95 - progress * 0.35;
      } else {
        // Post 100 km/h acceleration up to top speed ceiling
        const tAfter = t - zeroToHundred;
        speed = 100 + tAfter * 14 * Math.exp(-tAfter * 0.08);
        g = Math.max(0.12, 0.45 * Math.exp(-tAfter * 0.15));
      }

      points.push({
        timeSec: t,
        speedKmh: Math.round(Math.min(vehicle.specs.topSpeedKmh, speed)),
        gForce: parseFloat(g.toFixed(2)),
      });
    }

    return points;
  }, [zeroToHundred, vehicle.specs.topSpeedKmh, modeMultiplier]);

  // Current Animated / Hovered Point
  const activeDynoPoint = useMemo(() => {
    return dynoData.reduce((closest, curr) => {
      return Math.abs(curr.rpm - simulatedRpm) < Math.abs(closest.rpm - simulatedRpm) ? curr : closest;
    }, dynoData[0]);
  }, [dynoData, simulatedRpm]);

  // Conversion utilities
  const formatPower = (hpVal: number) => {
    if (powerUnit === "kw") return `${Math.round(hpVal * 0.7457)} kW`;
    return `${hpVal} HP`;
  };

  const formatTorque = (nmVal: number) => {
    if (torqueUnit === "lbft") return `${Math.round(nmVal * 0.73756)} lb-ft`;
    return `${nmVal} Nm`;
  };

  // ---------------------------------------------------------------------------
  // D3 DRAWING: ENGINE DYNO CHART (HP & TORQUE VS RPM)
  // ---------------------------------------------------------------------------
  useEffect(() => {
    if (!dynoChartRef.current || dynoData.length === 0) return;

    const svg = d3.select(dynoChartRef.current);
    svg.selectAll("*").remove();

    const width = 640;
    const height = 340;
    const margin = { top: 30, right: 65, bottom: 45, left: 65 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    // Scales
    const minRpm = d3.min(dynoData, (d: DynoDataPoint) => d.rpm) ?? 0;
    const maxRpm = d3.max(dynoData, (d: DynoDataPoint) => d.rpm) ?? 8000;
    const xScale = d3
      .scaleLinear()
      .domain([minRpm, maxRpm])
      .range([0, innerWidth]);

    const maxPowerVal = powerUnit === "kw" ? peakHp * 0.75 : peakHp;
    const yScalePower = d3
      .scaleLinear()
      .domain([0, maxPowerVal * 1.15])
      .range([innerHeight, 0]);

    const maxTorqueVal = torqueUnit === "lbft" ? peakTorqueNm * 0.74 : peakTorqueNm;
    const yScaleTorque = d3
      .scaleLinear()
      .domain([0, maxTorqueVal * 1.15])
      .range([innerHeight, 0]);

    // Chart Group
    const g = svg
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    // Gradients
    const defs = svg.append("defs");

    // Power Gradient Fill
    const powerGrad = defs
      .append("linearGradient")
      .attr("id", "powerGrad")
      .attr("x1", "0%")
      .attr("y1", "0%")
      .attr("x2", "0%")
      .attr("y2", "100%");
    powerGrad.append("stop").attr("offset", "0%").attr("stop-color", "#38bdf8").attr("stop-opacity", 0.35);
    powerGrad.append("stop").attr("offset", "100%").attr("stop-color", "#38bdf8").attr("stop-opacity", 0.0);

    // Torque Gradient Fill
    const torqueGrad = defs
      .append("linearGradient")
      .attr("id", "torqueGrad")
      .attr("x1", "0%")
      .attr("y1", "0%")
      .attr("x2", "0%")
      .attr("y2", "100%");
    torqueGrad.append("stop").attr("offset", "0%").attr("stop-color", "#f43f5e").attr("stop-opacity", 0.3);
    torqueGrad.append("stop").attr("offset", "100%").attr("stop-color", "#f43f5e").attr("stop-opacity", 0.0);

    // Gridlines
    const yGrid = d3.axisLeft(yScalePower).ticks(5).tickSize(-innerWidth).tickFormat(() => "");
    g.append("g")
      .attr("class", "grid")
      .call(yGrid)
      .selectAll("line")
      .attr("stroke", "#334155")
      .attr("stroke-opacity", 0.4)
      .attr("stroke-dasharray", "3,3");

    // X Axis
    const xAxis = d3
      .axisBottom(xScale)
      .ticks(6)
      .tickFormat((d) => `${d} RPM`);
    g.append("g")
      .attr("transform", `translate(0,${innerHeight})`)
      .call(xAxis)
      .selectAll("text")
      .attr("fill", "#94a3b8")
      .attr("font-family", "monospace")
      .attr("font-size", "10px");

    // Left Y Axis (Power - Cyan)
    const yAxisLeft = d3
      .axisLeft(yScalePower)
      .ticks(5)
      .tickFormat((d) => `${d} ${powerUnit.toUpperCase()}`);
    g.append("g")
      .call(yAxisLeft)
      .selectAll("text")
      .attr("fill", "#38bdf8")
      .attr("font-family", "monospace")
      .attr("font-size", "10px")
      .attr("font-weight", "bold");

    // Right Y Axis (Torque - Red)
    const yAxisRight = d3
      .axisRight(yScaleTorque)
      .ticks(5)
      .tickFormat((d) => `${d} ${torqueUnit === "lbft" ? "lb-ft" : "Nm"}`);
    g.append("g")
      .attr("transform", `translate(${innerWidth},0)`)
      .call(yAxisRight)
      .selectAll("text")
      .attr("fill", "#f43f5e")
      .attr("font-family", "monospace")
      .attr("font-size", "10px")
      .attr("font-weight", "bold");

    // Line Generators
    const powerLine = d3
      .line<DynoDataPoint>()
      .x((d) => xScale(d.rpm))
      .y((d) => yScalePower(powerUnit === "kw" ? d.horsepower * 0.7457 : d.horsepower))
      .curve(d3.curveMonotoneX);

    const powerArea = d3
      .area<DynoDataPoint>()
      .x((d) => xScale(d.rpm))
      .y0(innerHeight)
      .y1((d) => yScalePower(powerUnit === "kw" ? d.horsepower * 0.7457 : d.horsepower))
      .curve(d3.curveMonotoneX);

    const torqueLine = d3
      .line<DynoDataPoint>()
      .x((d) => xScale(d.rpm))
      .y((d) => yScaleTorque(torqueUnit === "lbft" ? d.torqueNm * 0.73756 : d.torqueNm))
      .curve(d3.curveMonotoneX);

    const torqueArea = d3
      .area<DynoDataPoint>()
      .x((d) => xScale(d.rpm))
      .y0(innerHeight)
      .y1((d) => yScaleTorque(torqueUnit === "lbft" ? d.torqueNm * 0.73756 : d.torqueNm))
      .curve(d3.curveMonotoneX);

    // Draw Areas
    g.append("path").datum(dynoData).attr("fill", "url(#powerGrad)").attr("d", powerArea);
    g.append("path").datum(dynoData).attr("fill", "url(#torqueGrad)").attr("d", torqueArea);

    // Draw Power Line (Cyan)
    g.append("path")
      .datum(dynoData)
      .attr("fill", "none")
      .attr("stroke", "#38bdf8")
      .attr("stroke-width", 3)
      .attr("d", powerLine);

    // Draw Torque Line (Red)
    g.append("path")
      .datum(dynoData)
      .attr("fill", "none")
      .attr("stroke", "#f43f5e")
      .attr("stroke-width", 3)
      .attr("d", torqueLine);

    // Interactive Vertical Cursor Line matching simulatedRpm
    const activeX = xScale(simulatedRpm);
    g.append("line")
      .attr("x1", activeX)
      .attr("x2", activeX)
      .attr("y1", 0)
      .attr("y2", innerHeight)
      .attr("stroke", "#06b6d4")
      .attr("stroke-width", 2)
      .attr("stroke-dasharray", "4,4");

    // Power Dot on Line
    const curHp = powerUnit === "kw" ? activeDynoPoint.horsepower * 0.7457 : activeDynoPoint.horsepower;
    g.append("circle")
      .attr("cx", activeX)
      .attr("cy", yScalePower(curHp))
      .attr("r", 6)
      .attr("fill", "#0284c7")
      .attr("stroke", "#ffffff")
      .attr("stroke-width", 2);

    // Torque Dot on Line
    const curTorque = torqueUnit === "lbft" ? activeDynoPoint.torqueNm * 0.73756 : activeDynoPoint.torqueNm;
    g.append("circle")
      .attr("cx", activeX)
      .attr("cy", yScaleTorque(curTorque))
      .attr("r", 6)
      .attr("fill", "#e11d48")
      .attr("stroke", "#ffffff")
      .attr("stroke-width", 2);

    // Mouse / Touch Event Overlay for Interactive Inspection
    svg
      .append("rect")
      .attr("width", innerWidth)
      .attr("height", innerHeight)
      .attr("transform", `translate(${margin.left},${margin.top})`)
      .attr("fill", "transparent")
      .attr("cursor", "crosshair")
      .on("mousemove touchmove", (event) => {
        const [mouseX] = d3.pointer(event);
        const hoveredRpm = xScale.invert(mouseX);
        const clampedRpm = Math.max(
          dynoData[0].rpm,
          Math.min(dynoData[dynoData.length - 1].rpm, Math.round(hoveredRpm / 100) * 100)
        );
        setSimulatedRpm(clampedRpm);
      });
  }, [dynoData, simulatedRpm, powerUnit, torqueUnit, peakHp, peakTorqueNm, activeDynoPoint]);

  // ---------------------------------------------------------------------------
  // D3 DRAWING: LAUNCH ACCELERATION & G-FORCE CHART
  // ---------------------------------------------------------------------------
  useEffect(() => {
    if (!accelChartRef.current || accelData.length === 0) return;

    const svg = d3.select(accelChartRef.current);
    svg.selectAll("*").remove();

    const width = 640;
    const height = 240;
    const margin = { top: 25, right: 65, bottom: 40, left: 60 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

    const maxTime = d3.max(accelData, (d: AccelDataPoint) => d.timeSec) ?? 10;
    const xScale = d3
      .scaleLinear()
      .domain([0, maxTime])
      .range([0, innerWidth]);

    const yScaleSpeed = d3
      .scaleLinear()
      .domain([0, Math.ceil(vehicle.specs.topSpeedKmh * 0.85)])
      .range([innerHeight, 0]);

    const yScaleG = d3
      .scaleLinear()
      .domain([0, 1.5])
      .range([innerHeight, 0]);

    // Grid
    g.append("g")
      .call(d3.axisLeft(yScaleSpeed).ticks(4).tickSize(-innerWidth).tickFormat(() => ""))
      .selectAll("line")
      .attr("stroke", "#334155")
      .attr("stroke-opacity", 0.3)
      .attr("stroke-dasharray", "2,2");

    // X Axis
    g.append("g")
      .attr("transform", `translate(0,${innerHeight})`)
      .call(
        d3
          .axisBottom(xScale)
          .ticks(8)
          .tickFormat((d) => `${d}s`)
      )
      .selectAll("text")
      .attr("fill", "#94a3b8")
      .attr("font-family", "monospace")
      .attr("font-size", "10px");

    // Left Y Axis (Speed - Emerald)
    g.append("g")
      .call(
        d3
          .axisLeft(yScaleSpeed)
          .ticks(4)
          .tickFormat((d) => `${d} km/h`)
      )
      .selectAll("text")
      .attr("fill", "#10b981")
      .attr("font-family", "monospace")
      .attr("font-size", "10px");

    // Right Y Axis (G-Force - Amber)
    g.append("g")
      .attr("transform", `translate(${innerWidth},0)`)
      .call(
        d3
          .axisRight(yScaleG)
          .ticks(3)
          .tickFormat((d) => `${d} G`)
      )
      .selectAll("text")
      .attr("fill", "#f59e0b")
      .attr("font-family", "monospace")
      .attr("font-size", "10px");

    // Speed Line Generator
    const speedLine = d3
      .line<AccelDataPoint>()
      .x((d) => xScale(d.timeSec))
      .y((d) => yScaleSpeed(d.speedKmh))
      .curve(d3.curveMonotoneX);

    // G-Force Area
    const gArea = d3
      .area<AccelDataPoint>()
      .x((d) => xScale(d.timeSec))
      .y0(innerHeight)
      .y1((d) => yScaleG(d.gForce))
      .curve(d3.curveMonotoneX);

    // G Area fill
    g.append("path").datum(accelData).attr("fill", "rgba(245, 158, 11, 0.15)").attr("d", gArea);

    // Speed Line
    g.append("path")
      .datum(accelData)
      .attr("fill", "none")
      .attr("stroke", "#10b981")
      .attr("stroke-width", 3)
      .attr("d", speedLine);

    // 0-100 km/h Marker Reference Line
    const x100 = xScale(zeroToHundred);
    g.append("line")
      .attr("x1", x100)
      .attr("x2", x100)
      .attr("y1", 0)
      .attr("y2", innerHeight)
      .attr("stroke", "#e11d48")
      .attr("stroke-width", 1.5)
      .attr("stroke-dasharray", "3,3");

    g.append("text")
      .attr("x", x100 + 4)
      .attr("y", 16)
      .attr("fill", "#f43f5e")
      .attr("font-family", "monospace")
      .attr("font-size", "9px")
      .attr("font-weight", "bold")
      .text(`0-100: ${zeroToHundred}s`);
  }, [accelData, zeroToHundred, vehicle.specs.topSpeedKmh]);

  // ---------------------------------------------------------------------------
  // D3 DRAWING: XDRIVE TORQUE VECTORING AXLE SPLIT RADAR / DONUT CHART
  // ---------------------------------------------------------------------------
  useEffect(() => {
    if (!torqueDistRef.current) return;

    const svg = d3.select(torqueDistRef.current);
    svg.selectAll("*").remove();

    const width = 260;
    const height = 220;
    const radius = Math.min(width, height) / 2 - 20;

    let frontPct = 40;
    let rearPct = 60;

    if (xDriveMode === "4wd_sport") {
      frontPct = 30;
      rearPct = 70;
    } else if (xDriveMode === "2wd_drift") {
      frontPct = 0;
      rearPct = 100;
    }

    const data = [
      { axle: "Front Axle", pct: frontPct, color: "#38bdf8" },
      { axle: "Rear Axle", pct: rearPct, color: "#f43f5e" },
    ];

    const g = svg.append("g").attr("transform", `translate(${width / 2},${height / 2})`);

    const pie = d3
      .pie<{ axle: string; pct: number; color: string }>()
      .value((d) => d.pct)
      .sort(null);

    const arc = d3
      .arc<d3.PieArcDatum<{ axle: string; pct: number; color: string }>>()
      .innerRadius(radius * 0.55)
      .outerRadius(radius);

    g.selectAll("path")
      .data(pie(data))
      .enter()
      .append("path")
      .attr("d", arc)
      .attr("fill", (d) => d.data.color)
      .attr("stroke", "#0f172a")
      .attr("stroke-width", 3);

    // Center Text
    g.append("text")
      .attr("text-anchor", "middle")
      .attr("dy", "-0.2em")
      .attr("fill", "#ffffff")
      .attr("font-family", "monospace")
      .attr("font-size", "14px")
      .attr("font-weight", "900")
      .text(`${frontPct}:${rearPct}`);

    g.append("text")
      .attr("text-anchor", "middle")
      .attr("dy", "1.2em")
      .attr("fill", "#94a3b8")
      .attr("font-family", "monospace")
      .attr("font-size", "9px")
      .text("F:R SPLIT");
  }, [xDriveMode]);

  // Live Rev Engine Animation Simulation
  const handleRevEngine = () => {
    if (isRevving) return;
    setIsRevving(true);

    let start = 1200;
    let peak = isEV ? 12000 : 7200;

    const revInterval = setInterval(() => {
      start += 350;
      if (start >= peak) {
        clearInterval(revInterval);
        const decInterval = setInterval(() => {
          start -= 400;
          if (start <= 2000) {
            clearInterval(decInterval);
            setSimulatedRpm(2000);
            setIsRevving(false);
          } else {
            setSimulatedRpm(start);
          }
        }, 30);
      } else {
        setSimulatedRpm(start);
      }
    }, 25);
  };

  return (
    <div className="bg-slate-950/80 border border-cyan-500/30 rounded-3xl p-6 md:p-8 space-y-8 backdrop-blur-2xl shadow-2xl relative overflow-hidden font-sans">
      {/* Background Lighting Effect */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header Banner */}
      <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-white/10 pb-6">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 font-mono text-[10px] uppercase font-bold tracking-widest mb-2">
            <span>⚡ D3.JS PERFORMANCE TELEMETRY ENGINE</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight">
            Dynamometer & Powertrain Analytics
          </h2>
          <p className="text-xs text-white/70 max-w-2xl mt-1">
            Real-time D3 engine power curves, launch acceleration G-force telemetry, and xDrive torque vectoring split visualizer for the {vehicle.name}.
          </p>
        </div>

        {/* Rev Engine Button */}
        <button
          onClick={handleRevEngine}
          disabled={isRevving}
          className={`px-6 py-3 rounded-2xl font-mono font-black text-xs uppercase tracking-wider transition flex items-center space-x-2 shadow-lg ${
            isRevving
              ? "bg-rose-600 text-white animate-pulse"
              : "bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 shadow-cyan-500/30"
          }`}
        >
          <span>🏎️</span>
          <span>{isRevving ? "REV ENGINE IN PROGRESS..." : "REV THROTTLE SIMULATOR"}</span>
        </button>
      </div>

      {/* MODE SELECTOR TOOLBAR */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-900/80 p-4 rounded-2xl border border-white/10 font-mono text-xs">
        {/* Drive Mode Selection */}
        <div className="space-y-1.5">
          <span className="text-white/50 text-[10px] uppercase font-bold block">Drive Profile & Map</span>
          <div className="grid grid-cols-4 gap-1 bg-black/40 p-1 rounded-xl border border-white/10">
            {(
              [
                { id: "comfort", label: "Comfort" },
                { id: "sport", label: "Sport" },
                { id: "track", label: "Track" },
                { id: "stage1", label: "Stage 1" },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                onClick={() => setDriveMode(m.id)}
                className={`py-1.5 rounded-lg text-[10px] font-bold transition ${
                  driveMode === m.id
                    ? "bg-cyan-500 text-slate-950 font-black shadow-md"
                    : "text-white/60 hover:text-white"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Power & Torque Unit Toggles */}
        <div className="space-y-1.5">
          <span className="text-white/50 text-[10px] uppercase font-bold block">Unit Displays</span>
          <div className="flex space-x-2">
            <div className="flex-1 flex bg-black/40 p-1 rounded-xl border border-white/10">
              <button
                onClick={() => setPowerUnit("hp")}
                className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold transition ${
                  powerUnit === "hp" ? "bg-blue-600 text-white" : "text-white/60"
                }`}
              >
                HP
              </button>
              <button
                onClick={() => setPowerUnit("kw")}
                className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold transition ${
                  powerUnit === "kw" ? "bg-blue-600 text-white" : "text-white/60"
                }`}
              >
                kW
              </button>
            </div>

            <div className="flex-1 flex bg-black/40 p-1 rounded-xl border border-white/10">
              <button
                onClick={() => setTorqueUnit("nm")}
                className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold transition ${
                  torqueUnit === "nm" ? "bg-rose-600 text-white" : "text-white/60"
                }`}
              >
                Nm
              </button>
              <button
                onClick={() => setTorqueUnit("lbft")}
                className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold transition ${
                  torqueUnit === "lbft" ? "bg-rose-600 text-white" : "text-white/60"
                }`}
              >
                lb-ft
              </button>
            </div>
          </div>
        </div>

        {/* Live RPM Gauge Display & Manual Slider */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center text-[10px]">
            <span className="text-white/50 uppercase font-bold">Engine Speed Gauge</span>
            <span className="text-cyan-400 font-bold">{simulatedRpm} RPM</span>
          </div>
          <input
            type="range"
            min={isEV ? 0 : 1000}
            max={isEV ? 14000 : 7500}
            step={100}
            value={simulatedRpm}
            onChange={(e) => setSimulatedRpm(Number(e.target.value))}
            className="w-full accent-cyan-400 cursor-pointer"
          />
        </div>
      </div>

      {/* MAIN GRID: D3 DYNO CHART & LIVE TELEMETRY READOUTS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative z-10">
        {/* LEFT / CENTER: D3 DYNO POWER & TORQUE GRAPH */}
        <div className="lg:col-span-8 bg-slate-900/80 border border-white/10 rounded-3xl p-6 space-y-4 shadow-xl">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 font-mono text-xs border-b border-white/10 pb-3">
            <div className="flex items-center space-x-3">
              <h3 className="font-bold text-white uppercase tracking-wider">Engine Power & Torque Curve</h3>
              <span className="text-cyan-400 text-[10px] bg-cyan-500/10 px-2.5 py-0.5 rounded-full border border-cyan-400/30">
                Live D3.js Render
              </span>
            </div>

            {/* Legend */}
            <div className="flex items-center space-x-4 text-[10px]">
              <span className="flex items-center space-x-1.5">
                <span className="w-3 h-3 rounded-full bg-cyan-400 inline-block" />
                <span className="text-cyan-300 font-bold">Power ({powerUnit.toUpperCase()})</span>
              </span>
              <span className="flex items-center space-x-1.5">
                <span className="w-3 h-3 rounded-full bg-rose-500 inline-block" />
                <span className="text-rose-400 font-bold">Torque ({torqueUnit})</span>
              </span>
            </div>
          </div>

          {/* D3 SVG Canvas */}
          <div className="w-full overflow-x-auto">
            <svg
              ref={dynoChartRef}
              viewBox="0 0 640 340"
              className="w-full h-auto min-w-[550px] drop-shadow-lg"
            />
          </div>

          {/* Crosshair Readout Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-black/40 p-3 rounded-2xl border border-white/10 font-mono text-xs">
            <div>
              <span className="text-white/40 text-[9px] block uppercase">Current RPM</span>
              <span className="text-white font-bold">{activeDynoPoint.rpm} RPM</span>
            </div>
            <div>
              <span className="text-white/40 text-[9px] block uppercase">Power Output</span>
              <span className="text-cyan-300 font-bold">{formatPower(activeDynoPoint.horsepower)}</span>
            </div>
            <div>
              <span className="text-white/40 text-[9px] block uppercase">Torque Output</span>
              <span className="text-rose-400 font-bold">{formatTorque(activeDynoPoint.torqueNm)}</span>
            </div>
            <div>
              <span className="text-white/40 text-[9px] block uppercase">Manifold Boost</span>
              <span className="text-amber-300 font-bold">{activeDynoPoint.boostBar} bar</span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: LAUNCH TELEMETRY & XDRIVE AXLE SPLIT */}
        <div className="lg:col-span-4 space-y-6">
          {/* Launch Control Speed & G-Force Graph */}
          <div className="bg-slate-900/80 border border-white/10 rounded-3xl p-5 space-y-3 shadow-xl">
            <div className="flex justify-between items-center font-mono text-xs border-b border-white/10 pb-2">
              <h3 className="font-bold text-white uppercase tracking-wider">Launch Telemetry</h3>
              <span className="text-emerald-400 text-[10px]">0-100: {zeroToHundred}s</span>
            </div>

            <div className="w-full overflow-x-auto">
              <svg ref={accelChartRef} viewBox="0 0 640 240" className="w-full h-auto min-w-[280px]" />
            </div>

            <div className="flex justify-between text-[10px] font-mono text-white/60 bg-black/40 p-2 rounded-xl">
              <span>Peak Launch G: 1.15 G</span>
              <span>Top Speed: {vehicle.specs.topSpeedKmh} km/h</span>
            </div>
          </div>

          {/* xDrive Torque Vectoring Axle Split */}
          <div className="bg-slate-900/80 border border-white/10 rounded-3xl p-5 space-y-3 shadow-xl">
            <div className="flex justify-between items-center font-mono text-xs border-b border-white/10 pb-2">
              <h3 className="font-bold text-white uppercase tracking-wider">xDrive Torque Vectoring</h3>
              <span className="text-cyan-400 text-[10px]">{vehicle.specs.drivetrain}</span>
            </div>

            {/* Mode selector for AWD split */}
            <div className="grid grid-cols-3 gap-1 bg-black/40 p-1 rounded-xl text-[9px] font-mono">
              <button
                onClick={() => setXDriveMode("4wd_comfort")}
                className={`py-1 rounded-lg transition ${
                  xDriveMode === "4wd_comfort" ? "bg-cyan-500 text-slate-950 font-bold" : "text-white/60"
                }`}
              >
                4WD Comfort
              </button>
              <button
                onClick={() => setXDriveMode("4wd_sport")}
                className={`py-1 rounded-lg transition ${
                  xDriveMode === "4wd_sport" ? "bg-cyan-500 text-slate-950 font-bold" : "text-white/60"
                }`}
              >
                4WD Sport
              </button>
              <button
                onClick={() => setXDriveMode("2wd_drift")}
                className={`py-1 rounded-lg transition ${
                  xDriveMode === "2wd_drift" ? "bg-rose-600 text-white font-bold" : "text-white/60"
                }`}
              >
                2WD Drift
              </button>
            </div>

            {/* Donut Chart */}
            <div className="flex justify-center">
              <svg ref={torqueDistRef} width={260} height={200} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
