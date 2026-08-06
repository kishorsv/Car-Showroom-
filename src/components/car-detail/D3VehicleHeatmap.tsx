import React, { useEffect, useRef, useState, useMemo } from "react";
import * as d3 from "d3";
import { VehicleModel } from "../../types";

interface D3VehicleHeatmapProps {
  currentVehicle: VehicleModel;
  allVehicles: VehicleModel[];
  onSelectVehicle?: (vehicle: VehicleModel) => void;
}

interface MetricDef {
  id: string;
  label: string;
  unit: string;
  higherIsBetter: boolean;
  getValue: (v: VehicleModel) => number;
  formatValue: (val: number, v: VehicleModel) => string;
}

interface CompetitorPreset {
  name: string;
  brand: string;
  horsepower: number;
  torqueNm: number;
  acceleration0100: number;
  topSpeedKmh: number;
  price: number;
  weightKg: number;
  rangeKm: number;
  image: string;
}

export const D3_HEATMAP_METRICS: MetricDef[] = [
  {
    id: "acceleration",
    label: "0-100 km/h Sprint",
    unit: "s",
    higherIsBetter: false,
    getValue: (v) => v.specs.acceleration0100,
    formatValue: (val) => `${val.toFixed(1)} s`,
  },
  {
    id: "horsepower",
    label: "Max Power Output",
    unit: "HP",
    higherIsBetter: true,
    getValue: (v) => v.specs.horsepower,
    formatValue: (val) => `${Math.round(val)} HP`,
  },
  {
    id: "torque",
    label: "Peak Torque",
    unit: "Nm",
    higherIsBetter: true,
    getValue: (v) => v.specs.torqueNm,
    formatValue: (val) => `${Math.round(val)} Nm`,
  },
  {
    id: "topSpeed",
    label: "Top Speed",
    unit: "km/h",
    higherIsBetter: true,
    getValue: (v) => v.specs.topSpeedKmh,
    formatValue: (val) => `${Math.round(val)} km/h`,
  },
  {
    id: "powerToWeight",
    label: "Power-to-Weight",
    unit: "HP/Ton",
    higherIsBetter: true,
    getValue: (v) => (v.specs.horsepower / (v.specs.weightKg || 1800)) * 1000,
    formatValue: (val) => `${Math.round(val)} HP/t`,
  },
  {
    id: "rangeOrEfficiency",
    label: "EV Range / Efficiency",
    unit: "km",
    higherIsBetter: true,
    getValue: (v) => v.specs.batteryCapacityKm || (100 / parseFloat(v.specs.fuelEconomy || "8.0")) * 35,
    formatValue: (val, v) => (v.specs.batteryCapacityKm ? `${Math.round(val)} km` : `${v.specs.fuelEconomy}`),
  },
  {
    id: "price",
    label: "Ex-Showroom Price",
    unit: "$",
    higherIsBetter: false, // lower price is better value
    getValue: (v) => v.price,
    formatValue: (val) => `$${Math.round(val).toLocaleString()}`,
  },
  {
    id: "weight",
    label: "Curb Weight",
    unit: "kg",
    higherIsBetter: false, // lower weight is better agility
    getValue: (v) => v.specs.weightKg || 1800,
    formatValue: (val) => `${Math.round(val)} kg`,
  },
];

// Fallback benchmark competitors for realistic segment comparison
const SEGMENT_BENCHMARK_PRESETS: Record<string, CompetitorPreset[]> = {
  "M Performance": [
    {
      name: "Porsche Taycan Turbo S",
      brand: "Porsche",
      horsepower: 750,
      torqueNm: 1050,
      acceleration0100: 2.8,
      topSpeedKmh: 260,
      price: 194900,
      weightKg: 2295,
      rangeKm: 450,
      image: "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=600&q=80",
    },
    {
      name: "Mercedes-AMG C63 S E Performance",
      brand: "Mercedes-AMG",
      horsepower: 671,
      torqueNm: 1020,
      acceleration0100: 3.4,
      topSpeedKmh: 280,
      price: 95000,
      weightKg: 2165,
      rangeKm: 420,
      image: "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=600&q=80",
    },
    {
      name: "Audi RS e-tron GT",
      brand: "Audi",
      horsepower: 637,
      torqueNm: 830,
      acceleration0100: 3.3,
      topSpeedKmh: 250,
      price: 147100,
      weightKg: 2345,
      rangeKm: 472,
      image: "https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&w=600&q=80",
    },
  ],
  "Electric (i Series)": [
    {
      name: "Tesla Model S Plaid",
      brand: "Tesla",
      horsepower: 1020,
      torqueNm: 1420,
      acceleration0100: 2.1,
      topSpeedKmh: 322,
      price: 89990,
      weightKg: 2162,
      rangeKm: 600,
      image: "https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=600&q=80",
    },
    {
      name: "Porsche Taycan 4S",
      brand: "Porsche",
      horsepower: 522,
      torqueNm: 640,
      acceleration0100: 4.0,
      topSpeedKmh: 250,
      price: 118500,
      weightKg: 2215,
      rangeKm: 480,
      image: "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=600&q=80",
    },
    {
      name: "Lucid Air Grand Touring",
      brand: "Lucid Motors",
      horsepower: 819,
      torqueNm: 1200,
      acceleration0100: 3.0,
      topSpeedKmh: 270,
      price: 110900,
      weightKg: 2360,
      rangeKm: 750,
      image: "https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&w=600&q=80",
    },
  ],
  "SUV (X Series)": [
    {
      name: "Porsche Cayenne Turbo GT",
      brand: "Porsche",
      horsepower: 650,
      torqueNm: 850,
      acceleration0100: 3.3,
      topSpeedKmh: 300,
      price: 196300,
      weightKg: 2220,
      rangeKm: 480,
      image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=600&q=80",
    },
    {
      name: "Mercedes-AMG GLE 63 S Coupe",
      brand: "Mercedes-AMG",
      horsepower: 603,
      torqueNm: 850,
      acceleration0100: 3.8,
      topSpeedKmh: 280,
      price: 127700,
      weightKg: 2450,
      rangeKm: 450,
      image: "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=600&q=80",
    },
    {
      name: "Range Rover Sport SV",
      brand: "Land Rover",
      horsepower: 626,
      torqueNm: 750,
      acceleration0100: 3.8,
      topSpeedKmh: 290,
      price: 180300,
      weightKg: 2485,
      rangeKm: 460,
      image: "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=600&q=80",
    },
  ],
};

export const D3VehicleHeatmap: React.FC<D3VehicleHeatmapProps> = ({
  currentVehicle,
  allVehicles,
  onSelectVehicle,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  // States
  const [viewMode, setViewMode] = useState<"heatmap" | "scoreBar" | "delta">("heatmap");
  const [sortByMetric, setSortByMetric] = useState<string>("overall");
  const [selectedCompetitorIds, setSelectedCompetitorIds] = useState<string[]>([]);
  const [tooltipData, setTooltipData] = useState<{
    x: number;
    y: number;
    vehicleName: string;
    metricLabel: string;
    rawValueStr: string;
    score: number;
    rank: number;
    total: number;
    deltaStr: string;
  } | null>(null);

  // Pick default competitors from same category/series in BMW catalog + preset external rivals
  const comparisonList = useMemo(() => {
    // 1. Same-brand peer BMW vehicles
    const sameSeriesPeers = allVehicles
      .filter((v) => v.id !== currentVehicle.id && (v.category === currentVehicle.category || v.series === currentVehicle.series))
      .slice(0, 3);

    const bmwVehicles = [currentVehicle, ...sameSeriesPeers];

    // 2. Preset external benchmark competitors if available
    const presets = SEGMENT_BENCHMARK_PRESETS[currentVehicle.category] || SEGMENT_BENCHMARK_PRESETS["M Performance"];
    const externalPeers: VehicleModel[] = presets.map((p, idx) => ({
      id: `ext-bench-${idx}-${p.name.toLowerCase().replace(/[^a-z0-9]/g, "-")}`,
      brand: "BMW", // placeholder interface compatibility
      series: p.brand,
      name: p.name,
      tagline: `Benchmark Rival from ${p.brand}`,
      price: p.price,
      onRoadPriceEstimate: Math.round(p.price * 1.1),
      financeMonthlyFrom: Math.round(p.price * 0.011),
      category: currentVehicle.category,
      bodyType: currentVehicle.bodyType,
      fuelType: currentVehicle.fuelType,
      year: 2026,
      specs: {
        engine: `High-Performance ${p.brand} Powertrain`,
        horsepower: p.horsepower,
        torqueNm: p.torqueNm,
        acceleration0100: p.acceleration0100,
        topSpeedKmh: p.topSpeedKmh,
        fuelEconomy: "9.5 L/100km",
        batteryCapacityKm: p.rangeKm,
        chargingTimeMins: 30,
        transmission: "Sport Automatic / Single-Speed",
        drivetrain: "xDrive AWD",
        weightKg: p.weightKg,
        dimensions: "4800mm L x 1900mm W x 1450mm H",
        seatingCapacity: 5,
        bootSpaceLiters: 450,
      },
      media: {
        heroImage: p.image,
        exteriorImages: [p.image],
        interiorImages: [p.image],
      },
      colors: [],
      wheelOptions: [],
      interiorOptions: [],
      packages: [],
      safetyFeatures: [],
      adasFeatures: [],
      techFeatures: [],
      warranty: "3 Years",
      rating: 4.8,
      ratingBreakdown: { performance: 4.8, comfort: 4.7, safety: 4.9, valueForMoney: 4.5 },
      reviewsCount: 50,
      expertReviewSummary: `${p.name} benchmark specification reference.`,
      availableInStock: true,
      deliveryWeeks: 4,
    }));

    return [...bmwVehicles, ...externalPeers];
  }, [currentVehicle, allVehicles]);

  // Compute metric scores & matrix values
  const matrixData = useMemo(() => {
    // 1. Calculate min & max for each metric across comparison list
    const metricStats: Record<string, { min: number; max: number }> = {};

    D3_HEATMAP_METRICS.forEach((m) => {
      const vals = comparisonList.map((v) => m.getValue(v));
      const min = Math.min(...vals);
      const max = Math.max(...vals);
      metricStats[m.id] = { min, max: max === min ? min + 1 : max };
    });

    // 2. Compute normalized scores (0 to 100) for each vehicle and metric
    const vehiclesWithScores = comparisonList.map((veh) => {
      const isSelectedBMW = veh.id === currentVehicle.id;
      const scores: Record<string, number> = {};
      const rawValues: Record<string, number> = {};
      let totalScoreSum = 0;

      D3_HEATMAP_METRICS.forEach((m) => {
        const val = m.getValue(veh);
        rawValues[m.id] = val;
        const { min, max } = metricStats[m.id];

        let score = 0;
        if (m.higherIsBetter) {
          score = ((val - min) / (max - min)) * 100;
        } else {
          score = ((max - val) / (max - min)) * 100;
        }

        // Clamp 0-100
        score = Math.max(0, Math.min(100, score));
        scores[m.id] = score;
        totalScoreSum += score;
      });

      const overallScore = Math.round(totalScoreSum / D3_HEATMAP_METRICS.length);

      return {
        vehicle: veh,
        isSelectedBMW,
        scores,
        rawValues,
        overallScore,
      };
    });

    // 3. Sort vehicles based on selected metric or overall score
    let sorted = [...vehiclesWithScores];
    if (sortByMetric === "overall") {
      sorted.sort((a, b) => b.overallScore - a.overallScore);
    } else {
      const metricDef = D3_HEATMAP_METRICS.find((m) => m.id === sortByMetric);
      if (metricDef) {
        sorted.sort((a, b) => {
          if (metricDef.higherIsBetter) {
            return b.rawValues[metricDef.id] - a.rawValues[metricDef.id];
          } else {
            return a.rawValues[metricDef.id] - b.rawValues[metricDef.id];
          }
        });
      }
    }

    return {
      vehicles: sorted,
      metricStats,
    };
  }, [comparisonList, currentVehicle, sortByMetric]);

  // Render D3 Heatmap
  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); // clear previous renders

    const containerWidth = containerRef.current.clientWidth || 800;
    const margin = { top: 90, right: 30, bottom: 40, left: 160 };

    const rowCount = D3_HEATMAP_METRICS.length;
    const colCount = matrixData.vehicles.length;

    const cellHeight = 44;
    const cellWidth = Math.max(110, (containerWidth - margin.left - margin.right) / colCount);

    const width = margin.left + margin.right + cellWidth * colCount;
    const height = margin.top + margin.bottom + cellHeight * rowCount;

    svg.attr("width", width).attr("height", height);

    const g = svg.append("g").attr("transform", `translate(${margin.left}, ${margin.top})`);

    // X Scale (Vehicles)
    const xScale = d3
      .scaleBand<string>()
      .domain(matrixData.vehicles.map((v) => v.vehicle.id))
      .range([0, cellWidth * colCount])
      .padding(0.08);

    // Y Scale (Metrics)
    const yScale = d3
      .scaleBand<string>()
      .domain(D3_HEATMAP_METRICS.map((m) => m.id))
      .range([0, cellHeight * rowCount])
      .padding(0.08);

    // Color Interpolator: Dark Navy -> Deep Blue -> Vibrant Cyan -> Electric Emerald
    const colorScale = d3
      .scaleSequential()
      .domain([0, 100])
      .interpolator(d3.interpolateRgbBasis(["#0f172a", "#1e3a8a", "#0284c7", "#06b6d4", "#10b981"]));

    // Render Y Axis Labels (Metric names)
    const yAxisGroup = g.append("g").attr("class", "y-axis");

    D3_HEATMAP_METRICS.forEach((m) => {
      const y = (yScale(m.id) || 0) + yScale.bandwidth() / 2;

      const labelG = yAxisGroup.append("g").attr("transform", `translate(-12, ${y})`);

      labelG
        .append("text")
        .attr("text-anchor", "end")
        .attr("dominant-baseline", "middle")
        .attr("fill", "#cbd5e1")
        .attr("font-size", "11px")
        .attr("font-family", "monospace")
        .attr("font-weight", "bold")
        .text(m.label);
    });

    // Render X Axis Labels (Vehicle Headers)
    const xAxisGroup = g.append("g").attr("class", "x-axis");

    matrixData.vehicles.forEach((item) => {
      const x = (xScale(item.vehicle.id) || 0) + xScale.bandwidth() / 2;

      const colHeaderG = xAxisGroup.append("g").attr("transform", `translate(${x}, -12)`);

      // Selected Vehicle Highlight Badge behind header
      if (item.isSelectedBMW) {
        colHeaderG
          .append("rect")
          .attr("x", -xScale.bandwidth() / 2)
          .attr("y", -70)
          .attr("width", xScale.bandwidth())
          .attr("height", 65)
          .attr("rx", 10)
          .attr("fill", "#1e40af")
          .attr("fill-opacity", 0.3)
          .attr("stroke", "#60a5fa")
          .attr("stroke-width", 1.5);
      }

      // Brand/Model short label
      colHeaderG
        .append("text")
        .attr("text-anchor", "middle")
        .attr("y", -45)
        .attr("fill", item.isSelectedBMW ? "#60a5fa" : "#94a3b8")
        .attr("font-size", "10px")
        .attr("font-family", "sans-serif")
        .attr("font-weight", item.isSelectedBMW ? "900" : "bold")
        .text(item.isSelectedBMW ? "⭐ YOUR BMW" : item.vehicle.series);

      colHeaderG
        .append("text")
        .attr("text-anchor", "middle")
        .attr("y", -30)
        .attr("fill", "#f8fafc")
        .attr("font-size", "11px")
        .attr("font-family", "sans-serif")
        .attr("font-weight", "bold")
        .text(item.vehicle.name.replace(/BMW /i, "").substring(0, 16));

      // Overall Score Pill
      colHeaderG
        .append("rect")
        .attr("x", -28)
        .attr("y", -20)
        .attr("width", 56)
        .attr("height", 16)
        .attr("rx", 8)
        .attr("fill", item.isSelectedBMW ? "#2563eb" : "#334155");

      colHeaderG
        .append("text")
        .attr("text-anchor", "middle")
        .attr("y", -8)
        .attr("fill", "#ffffff")
        .attr("font-size", "9px")
        .attr("font-family", "monospace")
        .attr("font-weight", "bold")
        .text(`Score: ${item.overallScore}`);
    });

    // Render Heatmap Cells
    D3_HEATMAP_METRICS.forEach((m) => {
      const y = yScale(m.id) || 0;

      // Find current selected vehicle's raw value for delta calculations
      const currentBMWData = matrixData.vehicles.find((v) => v.isSelectedBMW);
      const currentBMWRawVal = currentBMWData ? currentBMWData.rawValues[m.id] : 0;

      matrixData.vehicles.forEach((item) => {
        const x = xScale(item.vehicle.id) || 0;
        const score = item.scores[m.id];
        const rawVal = item.rawValues[m.id];
        const rawValStr = m.formatValue(rawVal, item.vehicle);

        // Compute rank for this metric
        const allMetricVals = matrixData.vehicles.map((v) => v.rawValues[m.id]);
        let rank = 1;
        allMetricVals.forEach((otherVal) => {
          if (m.higherIsBetter && otherVal > rawVal) rank++;
          if (!m.higherIsBetter && otherVal < rawVal) rank++;
        });

        // Delta vs BMW
        let deltaStr = "Benchmark";
        if (!item.isSelectedBMW && currentBMWRawVal) {
          const diffPct = Math.round(((rawVal - currentBMWRawVal) / currentBMWRawVal) * 100);
          if (diffPct === 0) deltaStr = "Equal to BMW";
          else if (diffPct > 0) deltaStr = `${diffPct > 0 ? "+" : ""}${diffPct}% vs BMW`;
          else deltaStr = `${diffPct}% vs BMW`;
        } else if (item.isSelectedBMW) {
          deltaStr = "Target Model";
        }

        const cellGroup = g.append("g").attr("class", "heatmap-cell");

        // Cell Background Rect
        const rect = cellGroup
          .append("rect")
          .attr("x", x)
          .attr("y", y)
          .attr("width", xScale.bandwidth())
          .attr("height", yScale.bandwidth())
          .attr("rx", 6)
          .attr("fill", viewMode === "heatmap" ? colorScale(score) : "#1e293b")
          .attr("stroke", item.isSelectedBMW ? "#60a5fa" : "#334155")
          .attr("stroke-width", item.isSelectedBMW ? 1.5 : 0.8)
          .style("cursor", "pointer")
          .style("transition", "all 0.2s ease");

        // If Score Bar Mode, render mini progress bar inside cell
        if (viewMode === "scoreBar") {
          cellGroup
            .append("rect")
            .attr("x", x + 4)
            .attr("y", y + 4)
            .attr("width", ((xScale.bandwidth() - 8) * score) / 100)
            .attr("height", yScale.bandwidth() - 8)
            .attr("rx", 4)
            .attr("fill", colorScale(score))
            .attr("opacity", 0.85);
        }

        // Display Text inside cell
        let displayText = rawValStr;
        if (viewMode === "delta" && !item.isSelectedBMW) {
          displayText = deltaStr;
        }

        cellGroup
          .append("text")
          .attr("x", x + xScale.bandwidth() / 2)
          .attr("y", y + yScale.bandwidth() / 2 + 1)
          .attr("text-anchor", "middle")
          .attr("dominant-baseline", "middle")
          .attr("fill", score > 70 ? "#ffffff" : score > 35 ? "#f1f5f9" : "#cbd5e1")
          .attr("font-size", viewMode === "delta" ? "10px" : "11px")
          .attr("font-family", "monospace")
          .attr("font-weight", item.isSelectedBMW ? "900" : "bold")
          .style("pointer-events", "none")
          .text(displayText);

        // Rank Badge Icon on cell top right
        if (rank === 1) {
          cellGroup
            .append("text")
            .attr("x", x + xScale.bandwidth() - 6)
            .attr("y", y + 10)
            .attr("text-anchor", "end")
            .attr("fill", "#f59e0b")
            .attr("font-size", "9px")
            .style("pointer-events", "none")
            .text("👑 #1");
        }

        // Interactive Hover Events
        cellGroup
          .on("mouseenter", (event) => {
            rect.attr("stroke", "#38bdf8").attr("stroke-width", 2.5).attr("fill-opacity", 0.9);

            const [mouseX, mouseY] = d3.pointer(event, containerRef.current);

            setTooltipData({
              x: mouseX,
              y: mouseY - 10,
              vehicleName: item.vehicle.name,
              metricLabel: m.label,
              rawValueStr: rawValStr,
              score: Math.round(score),
              rank: rank,
              total: matrixData.vehicles.length,
              deltaStr: deltaStr,
            });
          })
          .on("mouseleave", () => {
            rect
              .attr("stroke", item.isSelectedBMW ? "#60a5fa" : "#334155")
              .attr("stroke-width", item.isSelectedBMW ? 1.5 : 0.8)
              .attr("fill-opacity", 1);

            setTooltipData(null);
          })
          .on("click", () => {
            if (onSelectVehicle && item.vehicle.id !== currentVehicle.id && !item.vehicle.id.startsWith("ext-")) {
              onSelectVehicle(item.vehicle);
            }
          });
      });
    });

    // Render D3 Heatmap Color Scale Legend Bar at Bottom
    const legendG = svg.append("g").attr("transform", `translate(${margin.left}, ${height - 20})`);

    const legendWidth = 240;
    const legendHeight = 10;

    const legendScale = d3.scaleLinear().domain([0, 100]).range([0, legendWidth]);

    // Gradient Def
    const defs = svg.append("defs");
    const linearGradient = defs
      .append("linearGradient")
      .attr("id", "heatmap-legend-gradient")
      .attr("x1", "0%")
      .attr("y1", "0%")
      .attr("x2", "100%")
      .attr("y2", "0%");

    [0, 25, 50, 75, 100].forEach((pct) => {
      linearGradient
        .append("stop")
        .attr("offset", `${pct}%`)
        .attr("stop-color", colorScale(pct));
    });

    legendG
      .append("rect")
      .attr("width", legendWidth)
      .attr("height", legendHeight)
      .attr("rx", 5)
      .style("fill", "url(#heatmap-legend-gradient)");

    legendG
      .append("text")
      .attr("x", -10)
      .attr("y", 8)
      .attr("text-anchor", "end")
      .attr("fill", "#94a3b8")
      .attr("font-size", "9px")
      .attr("font-family", "monospace")
      .text("Lower Rank (0%)");

    legendG
      .append("text")
      .attr("x", legendWidth + 10)
      .attr("y", 8)
      .attr("text-anchor", "start")
      .attr("fill", "#10b981")
      .attr("font-size", "9px")
      .attr("font-family", "monospace")
      .attr("font-weight", "bold")
      .text("Top Benchmark (100%)");
  }, [matrixData, viewMode, onSelectVehicle, currentVehicle]);

  return (
    <div className="bg-slate-900/90 border border-blue-500/20 p-6 rounded-3xl backdrop-blur-2xl shadow-2xl space-y-6 relative overflow-hidden">
      {/* Background Subtle Gradient Glow */}
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-1 rounded-lg bg-blue-500/20 text-blue-300 border border-blue-400/30 text-[10px] font-mono font-bold uppercase">
              D3.js Dynamic Heatmap
            </span>
            <span className="text-xs text-white/50 font-mono">
              Segment Category: <strong className="text-white">{currentVehicle.category}</strong>
            </span>
          </div>
          <h2 className="text-xl font-black text-white tracking-tight mt-1 flex items-center space-x-2">
            <span>🔥 Competitor Benchmark Matrix</span>
          </h2>
        </div>

        {/* Display Mode & Sort Selectors */}
        <div className="flex flex-wrap items-center gap-3">
          {/* View Mode Toggle Buttons */}
          <div className="flex bg-slate-800/90 border border-white/10 p-1 rounded-2xl">
            <button
              onClick={() => setViewMode("heatmap")}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition ${
                viewMode === "heatmap" ? "bg-blue-600 text-white shadow-md" : "text-white/60 hover:text-white"
              }`}
            >
              Heatmap
            </button>
            <button
              onClick={() => setViewMode("scoreBar")}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition ${
                viewMode === "scoreBar" ? "bg-blue-600 text-white shadow-md" : "text-white/60 hover:text-white"
              }`}
            >
              Score Bars
            </button>
            <button
              onClick={() => setViewMode("delta")}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition ${
                viewMode === "delta" ? "bg-blue-600 text-white shadow-md" : "text-white/60 hover:text-white"
              }`}
            >
              Delta %
            </button>
          </div>

          {/* Sort By Dropdown */}
          <div className="flex items-center space-x-2 bg-slate-800/90 border border-white/10 px-3 py-1.5 rounded-2xl text-xs font-mono">
            <span className="text-white/50">Sort By:</span>
            <select
              value={sortByMetric}
              onChange={(e) => setSortByMetric(e.target.value)}
              className="bg-transparent text-blue-300 font-bold focus:outline-none cursor-pointer"
            >
              <option value="overall" className="bg-slate-900 text-white">
                Overall Score
              </option>
              {D3_HEATMAP_METRICS.map((m) => (
                <option key={m.id} value={m.id} className="bg-slate-900 text-white">
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* SVG Container */}
      <div ref={containerRef} className="w-full overflow-x-auto scrollbar-thin scrollbar-thumb-blue-500/30 pb-2">
        <svg ref={svgRef} className="mx-auto block" />
      </div>

      {/* Floating Interactive D3 Tooltip */}
      {tooltipData && (
        <div
          className="absolute z-50 pointer-events-none transform -translate-x-1/2 -translate-y-full bg-slate-950/95 border border-blue-400/40 p-3 rounded-2xl shadow-2xl backdrop-blur-md text-xs font-mono space-y-1 w-60"
          style={{ left: `${tooltipData.x}px`, top: `${tooltipData.y}px` }}
        >
          <div className="flex items-center justify-between text-blue-300 font-bold border-b border-white/10 pb-1">
            <span className="truncate">{tooltipData.vehicleName}</span>
            <span className="px-1.5 py-0.5 rounded bg-blue-500/20 text-[10px] text-blue-200">
              Rank #{tooltipData.rank}/{tooltipData.total}
            </span>
          </div>

          <div className="flex justify-between items-center text-white/80 pt-1">
            <span className="text-white/50">{tooltipData.metricLabel}:</span>
            <span className="font-bold text-white text-sm">{tooltipData.rawValueStr}</span>
          </div>

          <div className="flex justify-between items-center text-white/80">
            <span className="text-white/50">Percentile Score:</span>
            <span className="font-bold text-emerald-400">{tooltipData.score}/100</span>
          </div>

          <div className="flex justify-between items-center text-white/80 text-[10px]">
            <span className="text-white/50">Comparison:</span>
            <span className="font-mono text-cyan-300">{tooltipData.deltaStr}</span>
          </div>
        </div>
      )}

      {/* Summary Insights Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white/5 border border-white/10 p-4 rounded-2xl text-xs">
        <div className="flex items-start space-x-3">
          <div className="w-8 h-8 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-300 text-lg font-bold">
            ⚡
          </div>
          <div>
            <h4 className="font-mono font-bold text-white uppercase text-[11px]">Performance Standing</h4>
            <p className="text-white/70 text-[11px] leading-snug mt-0.5">
              The <strong className="text-blue-300">{currentVehicle.name}</strong> delivers{" "}
              <strong>{currentVehicle.specs.horsepower} HP</strong> with a 0-100 sprint of{" "}
              <strong>{currentVehicle.specs.acceleration0100}s</strong>.
            </p>
          </div>
        </div>

        <div className="flex items-start space-x-3">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300 text-lg font-bold">
            🏆
          </div>
          <div>
            <h4 className="font-mono font-bold text-white uppercase text-[11px]">Benchmark Advantages</h4>
            <p className="text-white/70 text-[11px] leading-snug mt-0.5">
              Engineered with signature BMW chassis dynamics, delivering superior power-to-weight ratio and precise handling.
            </p>
          </div>
        </div>

        <div className="flex items-start space-x-3">
          <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-purple-300 text-lg font-bold">
            📊
          </div>
          <div>
            <h4 className="font-mono font-bold text-white uppercase text-[11px]">Dynamic Heatmap Scale</h4>
            <p className="text-white/70 text-[11px] leading-snug mt-0.5">
              Color intensity scales dynamically using D3.js sequential color maps across relative segment metrics.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
