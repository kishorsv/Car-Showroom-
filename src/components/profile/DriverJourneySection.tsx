import React, { useState } from "react";
import { UserProfile, SavedBuild, Booking, Order } from "../../types";

interface DriverJourneySectionProps {
  user: UserProfile;
  onUpdateProfile: (updated: Partial<UserProfile>) => void;
  onNavigateToTab?: (tab: string) => void;
}

interface JourneyMilestone {
  id: string;
  title: string;
  category: "Test Drives" | "Customization" | "Showroom & VR" | "Ownership & Orders" | "Safety & Specs";
  icon: string;
  description: string;
  currentValue: number;
  targetValue: number;
  unit: string;
  xpReward: number;
  badgeTitle: string;
  badgeColor: string; // Tailwind color classes
  unlockedAt?: string;
  isClaimed?: boolean;
  actionText?: string;
  actionType?: "book_drive" | "save_build" | "launch_vr" | "upload_license" | "add_alert" | "simulate_scan";
}

export const DriverJourneySection: React.FC<DriverJourneySectionProps> = ({
  user,
  onUpdateProfile,
  onNavigateToTab,
}) => {
  // Local simulated bonus metrics
  const [vrSessionsCount, setVrSessionsCount] = useState<number>(2);
  const [telemetryScansCount, setTelemetryScansCount] = useState<number>(2);
  const [claimedMilestones, setClaimedMilestones] = useState<Record<string, boolean>>({
    "m-license": true,
    "m-order": true,
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>("ALL");

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Define Milestones based on actual profile data + local state
  const milestones: JourneyMilestone[] = [
    {
      id: "m-test-drives",
      title: "Test Drive Pioneer",
      category: "Test Drives",
      icon: "🏎️",
      description: "Schedule & complete official dealership test drives",
      currentValue: user.bookings.length,
      targetValue: 3,
      unit: "Bookings",
      xpReward: 300,
      badgeTitle: "Track Pilot Badge",
      badgeColor: "from-blue-600 to-cyan-500",
      actionText: "Schedule Test Drive",
      actionType: "book_drive",
    },
    {
      id: "m-saved-configs",
      title: "Bespoke Architect",
      category: "Customization",
      icon: "🎨",
      description: "Design and save custom 3D vehicle configurations in Garage",
      currentValue: user.savedBuilds.length,
      targetValue: 3,
      unit: "Saved Builds",
      xpReward: 250,
      badgeTitle: "Master Configurator",
      badgeColor: "from-purple-600 to-indigo-500",
      actionText: "Save New Config",
      actionType: "save_build",
    },
    {
      id: "m-vr-explorer",
      title: "360° VR Visionary",
      category: "Showroom & VR",
      icon: "🥽",
      description: "Experience virtual reality cockpit & motion tracking walkthroughs",
      currentValue: vrSessionsCount,
      targetValue: 3,
      unit: "VR Sessions",
      xpReward: 200,
      badgeTitle: "Cyber VR Explorer",
      badgeColor: "from-indigo-600 to-purple-500",
      actionText: "Simulate VR Session",
      actionType: "launch_vr",
    },
    {
      id: "m-license",
      title: "Verified Circuit Pilot",
      category: "Safety & Specs",
      icon: "📄",
      description: "Upload and verify official driver's license for track privileges",
      currentValue: user.drivingLicense.uploaded ? 1 : 0,
      targetValue: 1,
      unit: "Document",
      xpReward: 200,
      badgeTitle: "Licensed Pilot",
      badgeColor: "from-emerald-600 to-teal-500",
      unlockedAt: "2026-07-15",
      actionText: "Upload License",
      actionType: "upload_license",
    },
    {
      id: "m-price-alerts",
      title: "Market Intelligence Sentinel",
      category: "Ownership & Orders",
      icon: "🔔",
      description: "Monitor live vehicle pricing updates & instant MSRP alerts",
      currentValue: user.priceAlerts?.length || 0,
      targetValue: 2,
      unit: "Alerts",
      xpReward: 150,
      badgeTitle: "Price Sentinel",
      badgeColor: "from-amber-500 to-orange-500",
      actionText: "Set Price Alert",
      actionType: "add_alert",
    },
    {
      id: "m-order",
      title: "Executive Order Owner",
      category: "Ownership & Orders",
      icon: "📦",
      description: "Reserve or place an official production order for a vehicle",
      currentValue: user.orderHistory.length,
      targetValue: 1,
      unit: "Order",
      xpReward: 500,
      badgeTitle: "Executive Keyholder",
      badgeColor: "from-rose-600 to-pink-500",
      unlockedAt: "2026-07-28",
    },
    {
      id: "m-telemetry-scan",
      title: "AI Predictive Telematics Analyst",
      category: "Safety & Specs",
      icon: "🛠️",
      description: "Run AI component health diagnostics & predictive maintenance checks",
      currentValue: telemetryScansCount,
      targetValue: 2,
      unit: "Diagnostics",
      xpReward: 200,
      badgeTitle: "Cyber Mechanic",
      badgeColor: "from-cyan-600 to-blue-600",
      actionText: "Run Telemetry Scan",
      actionType: "simulate_scan",
    },
  ];

  // Calculate XP and Driver Level
  const baseXP = 2850;
  const claimedBonusXP = Object.keys(claimedMilestones).reduce((acc, milestoneId) => {
    const item = milestones.find((m) => m.id === milestoneId);
    return acc + (item ? item.xpReward : 0);
  }, 0);

  const totalXP = baseXP + claimedBonusXP;
  const currentLevel = Math.floor(totalXP / 1000) + 1;
  const xpForNextLevel = currentLevel * 1000;
  const xpInCurrentLevel = totalXP % 1000;
  const levelProgressPct = Math.min(100, Math.round((xpInCurrentLevel / 1000) * 100));

  const levelTitles: Record<number, string> = {
    1: "Novice Roadster",
    2: "Series Enthusiast",
    3: "M Sport Specialist",
    4: "M Power Master Driver",
    5: "BMW Motorsport VIP Legend",
  };

  // Actions
  const handleClaimMilestone = (m: JourneyMilestone) => {
    setClaimedMilestones((prev) => ({ ...prev, [m.id]: true }));
    onUpdateProfile({
      rewardPoints: user.rewardPoints + m.xpReward,
    });
    showToast(`🎉 Claimed +${m.xpReward} XP! Achievement unlocked: "${m.badgeTitle}"`);
  };

  const handleSimulateAction = (m: JourneyMilestone) => {
    if (m.actionType === "launch_vr") {
      setVrSessionsCount((prev) => prev + 1);
      showToast("🥽 VR Experience completed! Progress updated.");
    } else if (m.actionType === "simulate_scan") {
      setTelemetryScansCount((prev) => prev + 1);
      showToast("🛠️ Telemetry Scan executed! Diagnostic logged.");
    } else if (m.actionType === "book_drive") {
      const newBooking: Booking = {
        id: `BK-${Math.floor(1000 + Math.random() * 9000)}`,
        type: "Test Drive",
        vehicleName: "BMW M3 Competition Sedan",
        dealerLocation: "Beverly Hills Flagship Studio",
        dealerAddress: "9600 Wilshire Blvd, Beverly Hills, CA",
        date: "2026-08-15",
        timeSlot: "11:00 AM PST",
        qrCodeData: "BMW-TD-SIMULATED",
        status: "Confirmed",
      };
      onUpdateProfile({ bookings: [newBooking, ...user.bookings] });
      showToast("🏎️ Test Drive scheduled! Driver Journey progress recorded.");
    } else if (m.actionType === "save_build") {
      const newBuild: SavedBuild = {
        id: `BUILD-${Math.floor(100 + Math.random() * 900)}`,
        name: "Custom M Sport Spec",
        vehicleId: "bmw-m3-sedan",
        vehicleName: "BMW M3 Competition Sedan",
        createdAt: new Date().toISOString().split("T")[0],
        totalPrice: 85000,
        estimatedDelivery: "3 Weeks",
        config: {
          paintColor: "#0284c7",
          paintFinish: "gloss",
          chromeDelete: true,
          wheelSize: 20,
          wheelDesign: "M Double-Spoke 826M",
          caliperColor: "#38bdf8",
          carbonPackage: true,
          frontSplitter: true,
          rearDiffuser: true,
          rearWing: "M Carbon Wing",
          sideSkirts: true,
          roofOption: "M Carbon Roof",
          headlights: "BMW Laserlight",
          ambientLighting: "#38bdf8",
          seatMaterial: "BMW Individual Merino Leather",
          leatherColor: "#18181b",
          dashboardFinish: "M Carbon Fiber",
          steeringWheel: "M Leather Steering Wheel",
          exhaustSystem: "M Sport Exhaust",
          suspensionHeight: "lowered",
          customNameplate: "M SPEC",
          personalSignature: "A. Vance",
          audioSystem: "Harman Kardon Surround Sound",
        },
      };
      onUpdateProfile({ savedBuilds: [newBuild, ...user.savedBuilds] });
      showToast("🎨 New Build saved to Garage! Milestone progress updated.");
    } else if (m.actionType === "add_alert") {
      const newAlert = {
        id: `ALERT-${Math.floor(100 + Math.random() * 900)}`,
        vehicleId: "bmw-i7",
        vehicleName: "BMW i7 xDrive60",
        targetPrice: 120000,
        currentPrice: 124200,
        subscribedAt: new Date().toISOString().split("T")[0],
        channel: "Instant Push",
      };
      onUpdateProfile({ priceAlerts: [newAlert, ...(user.priceAlerts || [])] });
      showToast("🔔 Price Alert subscribed! Progress recorded.");
    }
  };

  const filteredMilestones = milestones.filter((m) => {
    if (filterCategory === "ALL") return true;
    return m.category === filterCategory;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-gradient-to-r from-cyan-600 to-blue-600 text-white px-5 py-3 rounded-2xl shadow-2xl border border-cyan-300/40 text-xs font-bold font-mono animate-bounce flex items-center space-x-2">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Driver Journey Level Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950/80 to-slate-900 border border-cyan-500/30 p-6 md:p-8 rounded-3xl shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-3">
              <span className="px-3 py-1 rounded-xl bg-cyan-500/20 border border-cyan-400/50 text-cyan-300 font-black text-xs uppercase tracking-wider">
                LEVEL {currentLevel} • DRIVER JOURNEY
              </span>
              <span className="text-xs text-amber-300 font-mono font-bold">
                🏆 {totalXP.toLocaleString()} XP EARNED
              </span>
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight">
              {levelTitles[currentLevel] || "BMW Motorsport VIP Legend"}
            </h2>
            <p className="text-xs text-white/70 max-w-xl leading-relaxed">
              Complete showroom milestones, schedule test drives, save custom 3D configurations, and unlock VIP executive privileges.
            </p>
          </div>

          {/* Level Badge Circle */}
          <div className="flex items-center space-x-4 bg-black/40 p-4 rounded-2xl border border-white/10 font-mono backdrop-blur-md">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-2xl shadow-lg shadow-cyan-500/30">
              🏎️
            </div>
            <div>
              <span className="block text-[10px] text-white/50 uppercase">Next Tier At</span>
              <span className="text-sm font-bold text-cyan-300">{xpForNextLevel.toLocaleString()} XP</span>
              <span className="block text-[10px] text-emerald-400 mt-0.5">
                +{xpForNextLevel - totalXP} XP needed for Level {currentLevel + 1}
              </span>
            </div>
          </div>
        </div>

        {/* XP Progress Bar */}
        <div className="mt-6 space-y-2 relative z-10">
          <div className="flex justify-between items-center text-xs font-mono">
            <span className="text-white/70">Level {currentLevel} Progress ({xpInCurrentLevel} / 1000 XP)</span>
            <span className="text-cyan-300 font-bold">{levelProgressPct}%</span>
          </div>
          <div className="w-full h-3 bg-slate-950/80 rounded-full overflow-hidden border border-white/10 p-0.5">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500 rounded-full transition-all duration-1000 shadow-lg shadow-cyan-500/50"
              style={{ width: `${levelProgressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-none bg-white/5 backdrop-blur-2xl border border-white/10 p-2 rounded-2xl">
        {["ALL", "Test Drives", "Customization", "Showroom & VR", "Ownership & Orders", "Safety & Specs"].map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
              filterCategory === cat
                ? "bg-cyan-500 text-slate-950 font-extrabold shadow-md shadow-cyan-500/20"
                : "text-white/60 hover:text-white"
            }`}
          >
            {cat === "ALL" ? "🌟 All Milestones" : cat}
          </button>
        ))}
      </div>

      {/* Milestone Progress Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredMilestones.map((m) => {
          const isCompleted = m.currentValue >= m.targetValue;
          const isClaimed = claimedMilestones[m.id];
          const pct = Math.min(100, Math.round((m.currentValue / m.targetValue) * 100));

          return (
            <div
              key={m.id}
              className={`p-6 rounded-3xl border transition-all space-y-4 relative overflow-hidden backdrop-blur-xl ${
                isCompleted
                  ? "bg-slate-900/90 border-cyan-400/40 shadow-xl shadow-cyan-500/10"
                  : "bg-white/5 border-white/10 hover:border-white/20"
              }`}
            >
              {/* Top Row: Icon, Title & Badge Tag */}
              <div className="flex justify-between items-start gap-3">
                <div className="flex items-center space-x-3.5">
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${m.badgeColor} flex items-center justify-center text-xl shadow-lg`}>
                    {m.icon}
                  </div>
                  <div>
                    <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase tracking-wider">
                      {m.category}
                    </span>
                    <h3 className="text-base font-bold text-white">{m.title}</h3>
                    <p className="text-xs text-white/60 line-clamp-1">{m.description}</p>
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 font-mono font-extrabold text-[10px] whitespace-nowrap">
                  +{m.xpReward} XP
                </span>
              </div>

              {/* Progress Bar & Metric Numbers */}
              <div className="space-y-1.5 font-mono">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-white/60">
                    Progress: <span className="text-white font-bold">{m.currentValue} / {m.targetValue} {m.unit}</span>
                  </span>
                  <span className={`font-bold ${isCompleted ? "text-emerald-400" : "text-cyan-300"}`}>
                    {pct}%
                  </span>
                </div>
                <div className="w-full h-2.5 bg-black/50 rounded-full overflow-hidden border border-white/10">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      isCompleted
                        ? "bg-gradient-to-r from-emerald-400 to-teal-400"
                        : "bg-gradient-to-r from-cyan-500 to-blue-500"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              {/* Bottom Action / Status Bar */}
              <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
                {isCompleted ? (
                  isClaimed ? (
                    <div className="flex items-center space-x-1.5 text-emerald-400 font-mono font-bold text-[11px]">
                      <span>✓ UNLOCKED & CLAIMED</span>
                      <span className="text-[10px] text-white/40">({m.badgeTitle})</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleClaimMilestone(m)}
                      className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-emerald-500/20 transition transform hover:scale-[1.01]"
                    >
                      🎉 Claim +{m.xpReward} XP Reward
                    </button>
                  )
                ) : (
                  <div className="w-full flex items-center justify-between">
                    <span className="text-[11px] text-white/50 italic">In Progress</span>
                    {m.actionText && (
                      <button
                        onClick={() => handleSimulateAction(m)}
                        className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-cyan-300 font-bold text-xs transition"
                      >
                        {m.actionText} ⚡
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Unlocked Badges Showcase Gallery */}
      <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 md:p-8 space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg font-bold text-white">🏆 Driver Badge Showcase</h3>
            <p className="text-xs text-white/60">Badges earned through your luxury virtual showroom journey</p>
          </div>
          <span className="text-xs font-mono font-bold text-cyan-300">
            {Object.keys(claimedMilestones).length} Badges Claimed
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 pt-2">
          {milestones.map((m) => {
            const isUnlocked = m.currentValue >= m.targetValue;
            return (
              <div
                key={m.id}
                className={`p-4 rounded-2xl border text-center space-y-2 transition ${
                  isUnlocked
                    ? "bg-slate-900/80 border-cyan-400/40 shadow-lg shadow-cyan-500/10"
                    : "bg-black/40 border-white/5 opacity-50 grayscale"
                }`}
              >
                <div className={`w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr ${m.badgeColor} flex items-center justify-center text-2xl shadow-md`}>
                  {m.icon}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white truncate">{m.badgeTitle}</h4>
                  <p className="text-[10px] text-white/50 font-mono mt-0.5">
                    {isUnlocked ? "✓ Unlocked" : `Locked (${m.currentValue}/${m.targetValue})`}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Unlocked Executive VIP Perks */}
      <div className="bg-gradient-to-r from-slate-900 via-purple-950/40 to-slate-900 border border-purple-500/30 p-6 rounded-3xl space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center space-x-2">
          <span>👑</span>
          <span>Executive Level Privileges</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
          <div className="p-4 rounded-2xl bg-black/40 border border-emerald-400/30 space-y-1">
            <span className="text-[10px] text-emerald-400 font-bold uppercase">UNLOCKED (LEVEL 1+)</span>
            <h4 className="font-bold text-white">Priority Test Drive Slotting</h4>
            <p className="text-white/60 text-[11px]">Instant VIP slot assignment at all global flagship dealers.</p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-emerald-400/30 space-y-1">
            <span className="text-[10px] text-emerald-400 font-bold uppercase">UNLOCKED (LEVEL 4)</span>
            <h4 className="font-bold text-white">Complimentary Telematics Report</h4>
            <p className="text-white/60 text-[11px]">Unlimited AI predictive maintenance scans and track logs.</p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-amber-400/30 space-y-1 opacity-80">
            <span className="text-[10px] text-amber-400 font-bold uppercase">UNLOCKS AT LEVEL 5 (5,000 XP)</span>
            <h4 className="font-bold text-white">BMW Welt Munich VIP Lounge Pass</h4>
            <p className="text-white/60 text-[11px]">Exclusive factory handover & VIP track testing in Nürburgring.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
