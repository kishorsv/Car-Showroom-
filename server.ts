import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Initialize Gemini Client server-side
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY is missing. Gemini AI features will run in fallback smart mode.");
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// API Endpoint 1: AI Vehicle Designer (Natural Language Customizer)
app.post("/api/ai-designer", async (req, res) => {
  try {
    const { prompt, baseModel } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const ai = getGeminiClient();
    if (!ai) {
      // Intelligent fallback structured specs generator if key is missing
      return res.json({
        success: true,
        designName: "Aurex Custom Apex AI Edition",
        paintColor: "#0f172a",
        paintFinish: "matte",
        wheelDesign: "Forged Carbon Aerodisc",
        wheelSize: 22,
        caliperColor: "#e11d48",
        carbonPackage: true,
        rearWing: "Track Carbon Wing",
        interiorColor: "#1e293b",
        accentColor: "#38bdf8",
        ambientLighting: "#38bdf8",
        exhaustNote: "Track Titanium Unrestricted",
        suspensionHeight: "lowered",
        explanation: `Custom design created based on: "${prompt}". Applied aggressive aerodynamic styling, dark stealth finish with high-contrast accent highlights.`,
      });
    }

    const systemInstruction = `You are the lead luxury automotive designer for AUREX MOTORS AI. 
Analyze the user's natural language request and return ONLY a valid JSON object matching this EXACT schema:
{
  "designName": "string (a sleek, luxury model custom name)",
  "paintColor": "hex string e.g. #0a0a0c or #d97706 or #0284c7 or #15803d",
  "paintFinish": "gloss | matte | pearlescent | satin",
  "wheelDesign": "Forged Aero-Turbine | Multi-Spoke Platinum | Monoblock Stealth | Lightweight Track Star",
  "wheelSize": 20 | 21 | 22 | 23,
  "caliperColor": "hex string or color name like #e11d48 or #eab308 or #06b6d4 or #10b981",
  "carbonPackage": boolean,
  "rearWing": "None | Active Aero Spoiler | Carbon Fiber GT Wing | Ducktail Lip",
  "interiorColor": "hex string or dark tone like #18181b or #451a03 or #022c22 or #1e1b4b",
  "accentColor": "hex string like #f59e0b or #06b6d4 or #e11d48",
  "ambientLighting": "hex string for interior lighting",
  "exhaustNote": "Sport Dynamic | Track Titanium Unrestricted | Stealth Whisper EV | V12 Symphony",
  "suspensionHeight": "lowered | sport | comfort",
  "explanation": "Brief 2-sentence explanation of how the design elements fulfill the request."
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Design a custom vehicle configuration for base model '${baseModel || "Aurex Apex GT"}' based on this request: "${prompt}"`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
      },
    });

    const text = response.text || "{}";
    const result = JSON.parse(text);
    return res.json({ success: true, ...result });
  } catch (error: any) {
    console.error("AI Designer error:", error);
    return res.status(500).json({ error: error?.message || "Failed to generate design" });
  }
});

// API Endpoint 2: AI Vehicle Recommendation Engine
app.post("/api/ai-recommendation", async (req, res) => {
  try {
    const { budget, familySize, dailyDistance, drivingStyle, chargingAvailable, weather } = req.body;

    const ai = getGeminiClient();
    if (!ai) {
      return res.json({
        recommendations: [
          {
            vehicleId: "aurex-apex-gt",
            matchScore: 98,
            reason: "Perfect balance of exhilarating hypercar performance and luxurious daily refinement tailored to your preferences.",
            keyHighlights: ["1600 HP Quad-Turbo Hybrid", "Adaptive Track Suspension", "All-Weather Torque Vectoring"],
          },
          {
            vehicleId: "aurex-stellar-ev",
            matchScore: 94,
            reason: "Ideal for your daily driving distance with ultra-fast charging and whisper-quiet luxury lounge cabin.",
            keyHighlights: ["800 km EV Range", "350kW Fast Charging", "Executive Rear Seats"],
          },
        ],
      });
    }

    const systemInstruction = `You are the AI Chief Consultant for Aurex Motors. Based on the user's lifestyle parameters, recommend top luxury vehicles from Aurex Motors lineup (aurex-apex-gt, aurex-stellar-ev, bugatti-tourbillon, porsche-gt3rs, rolls-royce-spectre, lamborghini-revuelto, rimac-nevera, maybach-haute).
Return ONLY JSON with schema:
{
  "recommendations": [
    {
      "vehicleId": "string (matching one of above IDs)",
      "matchScore": number (80 to 99),
      "reason": "Detailed justification connecting user criteria to vehicle features",
      "keyHighlights": ["string", "string", "string"]
    }
  ],
  "personalizedSummary": "A warm, high-end recommendation summary for the client."
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `User Preferences: Budget Range: ${budget}, Family Size: ${familySize}, Daily Miles: ${dailyDistance}, Driving Style: ${drivingStyle}, EV Charging Available: ${chargingAvailable ? "Yes" : "No"}, Climate/Weather: ${weather}`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
      },
    });

    const result = JSON.parse(response.text || "{}");
    return res.json(result);
  } catch (error: any) {
    console.error("AI Recommendation error:", error);
    return res.status(500).json({ error: error?.message || "Recommendation error" });
  }
});

// API Endpoint 3: AI Concierge Chatbot
app.post("/api/concierge", async (req, res) => {
  try {
    const { messages, currentVehicle } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Messages array required" });
    }

    const ai = getGeminiClient();
    if (!ai) {
      const lastUserMsg = messages[messages.length - 1]?.content || "";
      return res.json({
        reply: `Thank you for consulting Aurex Concierge regarding "${lastUserMsg}". Our hypercars feature bespoke engineering, carbon-monocoque chassis, custom tailoring, and white-glove global delivery. Would you like me to schedule a VIP private test drive or guide you through financing?`,
      });
    }

    const formattedHistory = messages.map((m: any) => `${m.role === "user" ? "Client" : "Concierge"}: ${m.content}`).join("\n");

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Conversation Context:\n${formattedHistory}\n\nCurrent Vehicle Focus: ${currentVehicle || "Aurex Motors Flagship Lineup"}`,
      config: {
        systemInstruction: `You are Aurex AI Concierge, an elite, highly sophisticated, knowledgeable luxury automotive concierge for AUREX MOTORS AI. 
Provide exquisite, polite, direct, authoritative advice regarding hypercar performance specs, custom configurator options, private test drive bookings, trade-in valuations, financial leases, and track day events. Keep responses concise, helpful, and ultra-refined.`,
      },
    });

    return res.json({ reply: response.text });
  } catch (error: any) {
    console.error("Concierge Error:", error);
    return res.status(500).json({ error: "Concierge service temporary delay." });
  }
});

// API Endpoint 4: AI Trade-In Valuation
app.post("/api/trade-in", async (req, res) => {
  try {
    const { year, make, model, mileage, condition, vin } = req.body;

    const baseValuation = Math.max(25000, 180000 - (2026 - (parseInt(year) || 2022)) * 18000 - ((parseInt(mileage) || 10000) * 1.5));
    const estimatedValue = Math.round(baseValuation * (condition === "Excellent" ? 1.15 : condition === "Good" ? 1.0 : 0.85));

    return res.json({
      success: true,
      estimatedValue,
      range: {
        low: Math.round(estimatedValue * 0.93),
        high: Math.round(estimatedValue * 1.07),
      },
      bonusCredit: 5000, // Aurex loyalty trade-in credit
      tradeInQuoteId: `TRD-${Math.floor(100000 + Math.random() * 900000)}`,
      validDays: 14,
    });
  } catch (error: any) {
    return res.status(500).json({ error: "Failed to process trade-in" });
  }
});

// API Endpoint 5: AI Predictive Maintenance Analysis
app.post("/api/predictive-maintenance", async (req, res) => {
  try {
    const {
      vehicleId,
      vehicleName,
      fuelType,
      currentOdometerKm = 18500,
      annualKm = 15000,
      drivingStyle = "Spirited Highway",
      environmentCondition = "Moderate Balanced",
      brakeIntensity = "Standard",
      rapidAccelerationFreq = "Moderate",
    } = req.body;

    const ai = getGeminiClient();

    if (!ai) {
      // Fallback rule-based AI simulation
      const wearMultiplier =
        (drivingStyle === "Aggressive Track" ? 1.4 : drivingStyle === "City Stop-and-Go" ? 1.25 : 0.95) *
        (environmentCondition === "Hot Climate & Dust" ? 1.15 : 1.0);

      const isEV = fuelType === "100% Electric";

      const nextServiceKm = Math.round(currentOdometerKm + 10000 / wearMultiplier);
      const daysUntilService = Math.round((10000 / (annualKm || 15000)) * 365 / wearMultiplier);

      return res.json({
        success: true,
        overallHealthScore: Math.max(70, Math.round(96 - (currentOdometerKm / 1000) * 0.8 * wearMultiplier)),
        nextServiceOdometerKm: nextServiceKm,
        daysUntilNextService: daysUntilService,
        estimatedServiceMonth: "October 2026",
        components: [
          {
            name: isEV ? "Brake Pads & Regenerative Rotors" : "M Performance Brakes & Rotors",
            category: "Braking",
            remainingLifePct: Math.max(30, Math.round(88 - (currentOdometerKm / 800) * wearMultiplier)),
            estimatedLifeKm: Math.round(45000 / wearMultiplier),
            status: "Optimal",
            aiNote: isEV
              ? "Regenerative braking absorbs 70% of stopping force, significantly extending friction pad longevity."
              : "Spirited high-speed braking increases pad friction wear slightly. Inspection recommended at next service.",
          },
          {
            name: isEV ? "Battery Thermal Fluid & Coolant" : "BMW TwinPower Engine Oil & Filter",
            category: "Powertrain",
            remainingLifePct: Math.max(20, Math.round(92 - (currentOdometerKm / 1200) * wearMultiplier)),
            estimatedLifeKm: Math.round(15000 / wearMultiplier),
            status: "Optimal",
            aiNote: "Viscosity index optimal. Synthetic molecular bonds maintaining high thermal protection.",
          },
          {
            name: "Performance Tires & Wheel Alignment",
            category: "Chassis",
            remainingLifePct: Math.max(25, Math.round(82 - (currentOdometerKm / 600) * wearMultiplier)),
            estimatedLifeKm: Math.round(30000 / wearMultiplier),
            status: wearMultiplier > 1.2 ? "Attention Needed" : "Optimal",
            aiNote: "Rear outer tread wear velocity is 12% higher due to torque vectoring during cornering.",
          },
          {
            name: isEV ? "800V High-Voltage Battery Pack Health" : "8-Speed Steptronic Fluid & Clutch",
            category: "Drive System",
            remainingLifePct: 97,
            estimatedLifeKm: isEV ? 350000 : 120000,
            status: "Optimal",
            aiNote: "Cell degradation index is under 1.2%. BMS thermal management holding peak efficiency.",
          },
          {
            name: "Suspension Dampers & Bushings",
            category: "Suspension",
            remainingLifePct: Math.max(40, Math.round(94 - (currentOdometerKm / 1500))),
            estimatedLifeKm: 80000,
            status: "Optimal",
            aiNote: "Adaptive M dampers responding within nominal millisecond latency specs.",
          },
        ],
        aiRecommendations: [
          `Based on your '${drivingStyle}' style and ${annualKm.toLocaleString()} km annual pace, your next routine maintenance is estimated at ${nextServiceKm.toLocaleString()} km.`,
          isEV
            ? "Maintaining DC fast charge limits to 80% daily extends battery state-of-health by an estimated 4.2 years."
            : "Allowing a 30-second turbocharger cooldown idle after high-rev highway runs reduces turbine bearing thermal stress.",
          "Pre-conditioning tire pressures prior to high-speed trips will save ~3.5% on fuel/energy and equalize shoulder tread wear.",
        ],
        costSavingsEstimatePct: 22,
        projectedSavingsAmount: "$680 / year",
      });
    }

    const systemInstruction = `You are the BMW AI Telemetry & Predictive Maintenance Specialist.
Analyze the vehicle profile and driving parameters, then return ONLY a JSON object matching this EXACT schema:
{
  "overallHealthScore": number (60-99),
  "nextServiceOdometerKm": number,
  "daysUntilNextService": number,
  "estimatedServiceMonth": "string (e.g. November 2026)",
  "components": [
    {
      "name": "string (e.g. M Sport Brakes, Synthetic Engine Oil, EV Thermal Liquid, High-Performance Tires, Suspension Dampers)",
      "category": "Braking | Powertrain | Chassis | Drive System | Suspension | Electronics",
      "remainingLifePct": number (10-99),
      "estimatedLifeKm": number,
      "status": "Optimal | Attention Needed | Service Required Soon",
      "aiNote": "string (insightful telemetry analysis explaining wear causes)"
    }
  ],
  "aiRecommendations": [
    "string (actionable advice 1)",
    "string (actionable advice 2)",
    "string (actionable advice 3)"
  ],
  "costSavingsEstimatePct": number,
  "projectedSavingsAmount": "string (e.g. $750 / year)"
}`;

    const promptText = `Vehicle: ${vehicleName || "BMW M3 Sedan"} (${fuelType || "Petrol"}). 
Current Odometer: ${currentOdometerKm} km. 
Annual Mileage: ${annualKm} km/year. 
Driving Style: ${drivingStyle}. 
Climate/Environment: ${environmentCondition}. 
Brake Habit: ${brakeIntensity}. 
Acceleration Frequency: ${rapidAccelerationFreq}.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
      },
    });

    const result = JSON.parse(response.text || "{}");
    return res.json({ success: true, ...result });
  } catch (error: any) {
    console.error("Predictive Maintenance API error:", error);
    return res.status(500).json({ error: "Failed to generate AI maintenance report" });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
