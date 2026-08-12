import React, { useState } from "react";

export interface RoadmapModel {
  id: string;
  name: string;
  codeName: string;
  quarter: string; // e.g. "2026 Q4"
  year: number;
  category: "Neue Klasse EV" | "M Performance" | "Autonomous & Luxury" | "Concept Vision";
  status: "Under Engineering" | "Prototyping" | "Track Testing" | "Final Homologation";
  image: string;
  tagline: string;
  keySpecs: string[];
  expectedPower?: string;
  rangeEstimate?: string;
}

export interface RoadmapFeature {
  id: string;
  title: string;
  category: "iDrive & AI" | "Track & Performance" | "EV & Battery" | "Autonomous Pilot" | "AR & Interior";
  targetQuarter: string;
  description: string;
  votes: number;
  userVoted: boolean;
  status: "Under Review" | "Planned" | "In Active Development" | "Beta Testing";
  author?: string;
  estimatedRelease: string;
  impactScore: "High Impact" | "Game Changer" | "Niche Premium";
}

export const FutureRoadmap: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"timeline" | "voting">("voting");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // New Feature Suggestion Modal State
  const [isSuggestModalOpen, setIsSuggestModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<RoadmapFeature["category"]>("iDrive & AI");
  const [newDesc, setNewDesc] = useState("");

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Upcoming Vehicle Models
  const upcomingModels: RoadmapModel[] = [
    {
      id: "model-nk-ix3",
      name: "BMW Neue Klasse iX3 SUV",
      codeName: "NA5",
      quarter: "2026 Q4",
      year: 2026,
      category: "Neue Klasse EV",
      status: "Final Homologation",
      image: "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=800&q=80",
      tagline: "The inaugural vehicle on the 800V Neue Klasse architecture with 30% faster charging.",
      keySpecs: [
        "BMW Panoramic Vision 3D Head-Up Display across entire windshield width",
        "Heart of Joy central dynamic processing chip (10x faster response)",
        "Gen 6 Cylindrical Battery Cells with 800km WLTP range"
      ],
      expectedPower: "600 HP (Dual Motor)",
      rangeEstimate: "800 km (497 mi)"
    },
    {
      id: "model-m3-ev",
      name: "BMW Vision Neue Klasse M GT",
      codeName: "ZA0",
      quarter: "2027 Q2",
      year: 2027,
      category: "M Performance",
      status: "Track Testing",
      image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=800&q=80",
      tagline: "Quad-motor electric M hyper-sedan capable of individual wheel torque vectoring in milliseconds.",
      keySpecs: [
        "Quad Electric Motor Setup with up to 1,340 HP combined output",
        "M Dynamic Torque Vectoring with infinite slip control",
        "Carbon-Kevlar composite chassis with active rear aero wing"
      ],
      expectedPower: "1,340 HP (Quad Motor)",
      rangeEstimate: "650 km (404 mi)"
    },
    {
      id: "model-i7-l3",
      name: "BMW i7 Executive Protection L3",
      codeName: "G70-L3",
      quarter: "2026 Q3",
      year: 2026,
      category: "Autonomous & Luxury",
      status: "Prototyping",
      image: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=800&q=80",
      tagline: "Hands-free Level 3 autonomous piloting up to 130 km/h with 31-inch 8K Theatre Screen.",
      keySpecs: [
        "Solid-state LiDAR + HD Surround Cameras for night vision level 3 pilot",
        "Armored chassis battery vault protection (VR9 security standard)",
        "AI Personal Assistant with proactive schedule synchronization"
      ],
      expectedPower: "650 HP (Dual Motor)",
      rangeEstimate: "620 km (385 mi)"
    },
    {
      id: "model-solid-state",
      name: "BMW Vision M Solid-State Hypercar",
      codeName: "SSB-CONCEPT",
      quarter: "2028 Q1",
      year: 2028,
      category: "Concept Vision",
      status: "Under Engineering",
      image: "https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&w=800&q=80",
      tagline: "Revolutionary solid-state battery technology enabling sub-10 minute 10-80% charging.",
      keySpecs: [
        "Solid-State Electrolyte Battery with 450 Wh/kg energy density",
        "10-to-80% charging in under 8 minutes via 500kW megawatt chargers",
        "Ultralight magnesium alloy chassis weighing under 1,650 kg"
      ],
      expectedPower: "1,500 HP",
      rangeEstimate: "1,000 km (621 mi)"
    }
  ];

  // Community Feature Roadmap & Voting Items
  const [features, setFeatures] = useState<RoadmapFeature[]>([
    {
      id: "feat-101",
      title: "AI Track Coach & Telemetry Ghost Overlay",
      category: "Track & Performance",
      targetQuarter: "2026 Q4",
      description: "Project real-time racing line ghost overlays on the Head-Up Display during track days with audio braking cues.",
      votes: 342,
      userVoted: false,
      status: "In Active Development",
      estimatedRelease: "v4.2 OTA Update",
      impactScore: "Game Changer"
    },
    {
      id: "feat-102",
      title: "Biometric Stress Sensing & Relax Mode",
      category: "iDrive & AI",
      targetQuarter: "2026 Q3",
      description: "Monitors heart rate and stress via steering wheel sensors to automatically trigger ambient lighting, massage seats, and calming acoustics.",
      votes: 289,
      userVoted: true,
      status: "Beta Testing",
      estimatedRelease: "v4.1 OTA Update",
      impactScore: "High Impact"
    },
    {
      id: "feat-103",
      title: "Peer-to-Peer EV Charging Network Sharing",
      category: "EV & Battery",
      targetQuarter: "2027 Q1",
      description: "Allows BMW EV owners to share private home wallboxes with verified community members via automated Aqenix Credits billing.",
      votes: 215,
      userVoted: false,
      status: "Planned",
      estimatedRelease: "v4.5 Cloud Service",
      impactScore: "High Impact"
    },
    {
      id: "feat-104",
      title: "Apple Vision Pro & VR Cockpit Customizer Sync",
      category: "AR & Interior",
      targetQuarter: "2026 Q4",
      description: "Seamlessly spatial-stream 3D vehicle interior ambiance, customized dashboard wood trims, and spatial audio to VR headsets.",
      votes: 198,
      userVoted: false,
      status: "In Active Development",
      estimatedRelease: "v4.3 App Sync",
      impactScore: "Niche Premium"
    },
    {
      id: "feat-105",
      title: "Full Autonomous Summon & Automated Valet Parking",
      category: "Autonomous Pilot",
      targetQuarter: "2027 Q2",
      description: "Vehicle self-parks in multi-story parking structures and autonomously navigates to pickup points via smartphone command.",
      votes: 412,
      userVoted: false,
      status: "Beta Testing",
      estimatedRelease: "v5.0 Firmware",
      impactScore: "Game Changer"
    },
    {
      id: "feat-106",
      title: "M Exhaust Acoustic Synthesizer Customizer",
      category: "Track & Performance",
      targetQuarter: "2026 Q3",
      description: "Custom synthesizer studio allowing owners to craft personalized internal engine soundscapes (e.g. V10 pitch, Turbo spool, Futuristic Synth).",
      votes: 176,
      userVoted: false,
      status: "Planned",
      estimatedRelease: "v4.2 OTA",
      impactScore: "Niche Premium"
    }
  ]);

  // Handle Feature Voting
  const handleVoteToggle = (id: string) => {
    setFeatures((prev) =>
      prev.map((f) => {
        if (f.id === id) {
          const nextVoted = !f.userVoted;
          const nextVotes = nextVoted ? f.votes + 1 : f.votes - 1;
          showToast(
            nextVoted
              ? `🚀 Vote logged for "${f.title}"!`
              : `Removed vote for "${f.title}"`
          );
          return { ...f, votes: nextVotes, userVoted: nextVoted };
        }
        return f;
      })
    );
  };

  // Submit New Feature Suggestion
  const handleSuggestFeature = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDesc.trim()) return;

    const newFeature: RoadmapFeature = {
      id: `feat-${Math.floor(1000 + Math.random() * 9000)}`,
      title: newTitle,
      category: newCategory,
      targetQuarter: "2027 Q2",
      description: newDesc,
      votes: 1,
      userVoted: true,
      status: "Under Review",
      author: "Alexander Vance (You)",
      estimatedRelease: "Community Review Stage",
      impactScore: "High Impact"
    };

    setFeatures([newFeature, ...features]);
    setNewTitle("");
    setNewDesc("");
    setIsSuggestModalOpen(false);
    showToast("✨ Feature proposal published to Community Future Roadmap!");
  };

  // Compute Total Votes & Sorted Features
  const totalVotesCount = features.reduce((sum, f) => sum + f.votes, 0);

  const filteredFeatures = features
    .filter((f) => selectedCategory === "ALL" || f.category === selectedCategory)
    .sort((a, b) => b.votes - a.votes);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-gradient-to-r from-cyan-600 to-blue-600 text-white px-5 py-3 rounded-2xl shadow-2xl border border-cyan-300/40 text-xs font-bold font-mono animate-bounce flex items-center space-x-2">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="relative rounded-3xl p-6 md:p-8 bg-gradient-to-r from-slate-950 via-blue-950/80 to-slate-950 border border-cyan-500/30 shadow-2xl overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 font-mono text-[10px] uppercase font-black tracking-widest">
              <span>🔮 BMW NEXT-GEN FUTURE ROADMAP</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight uppercase">
              Shape the Future of BMW Driving Intelligence
            </h2>
            <p className="text-xs text-white/70 leading-relaxed">
              Preview upcoming Neue Klasse models and vote on next-generation iDrive, AI track telemetry, and electric mobility features engineered for release.
            </p>
          </div>

          {/* Action Buttons & Counter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="bg-black/50 border border-white/10 px-4 py-3 rounded-2xl font-mono text-center backdrop-blur-md">
              <span className="block text-[10px] text-white/50 uppercase">Community Votes</span>
              <span className="text-lg font-bold text-cyan-300">{totalVotesCount.toLocaleString()}</span>
            </div>
            <button
              onClick={() => setIsSuggestModalOpen(true)}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/30 transition flex items-center justify-center space-x-2"
            >
              <span>💡 Propose Feature</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <div className="flex space-x-2 mt-6 pt-4 border-t border-white/10 font-mono text-xs">
          <button
            onClick={() => setActiveTab("voting")}
            className={`px-5 py-2.5 rounded-2xl font-bold transition flex items-center space-x-2 ${
              activeTab === "voting"
                ? "bg-cyan-500 text-slate-950 font-black shadow-md shadow-cyan-500/20"
                : "bg-white/5 text-white/60 hover:text-white border border-white/10"
            }`}
          >
            <span>📊 Feature Prioritization & Voting ({features.length})</span>
          </button>
          <button
            onClick={() => setActiveTab("timeline")}
            className={`px-5 py-2.5 rounded-2xl font-bold transition flex items-center space-x-2 ${
              activeTab === "timeline"
                ? "bg-cyan-500 text-slate-950 font-black shadow-md shadow-cyan-500/20"
                : "bg-white/5 text-white/60 hover:text-white border border-white/10"
            }`}
          >
            <span>🏎️ Upcoming Models & Concepts ({upcomingModels.length})</span>
          </button>
        </div>
      </div>

      {/* VIEW 1: FEATURE PRIORITIZATION & VOTING */}
      {activeTab === "voting" && (
        <div className="space-y-6">
          {/* Category Filter Pills */}
          <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-none bg-white/5 backdrop-blur-2xl border border-white/10 p-2 rounded-2xl">
            {["ALL", "iDrive & AI", "Track & Performance", "EV & Battery", "Autonomous Pilot", "AR & Interior"].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition border ${
                  selectedCategory === cat
                    ? "bg-cyan-500 border-cyan-400 text-slate-950 font-extrabold shadow-md shadow-cyan-500/20"
                    : "bg-black/30 border-white/10 text-white/60 hover:text-white hover:bg-white/5"
                }`}
              >
                {cat === "ALL" ? "🌟 All Categories" : cat}
              </button>
            ))}
          </div>

          {/* Feature Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredFeatures.map((feature, rankIdx) => {
              const maxVoteVal = Math.max(...features.map((f) => f.votes), 1);
              const votePct = Math.round((feature.votes / maxVoteVal) * 100);

              return (
                <div
                  key={feature.id}
                  className={`p-6 rounded-3xl border transition-all space-y-4 relative backdrop-blur-2xl ${
                    feature.userVoted
                      ? "bg-slate-900/90 border-cyan-400/50 shadow-xl shadow-cyan-500/10"
                      : "bg-white/5 border-white/10 hover:border-white/20"
                  }`}
                >
                  {/* Top Line: Category, Rank & Impact Badge */}
                  <div className="flex justify-between items-start">
                    <div className="flex items-center space-x-2">
                      <span className="px-2.5 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 font-mono text-[10px] font-bold uppercase">
                        {feature.category}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/10 text-white/70 font-mono text-[10px]">
                        Target: {feature.targetQuarter}
                      </span>
                    </div>

                    <span className="text-xs font-mono font-bold text-amber-300 flex items-center space-x-1 bg-amber-400/10 px-2.5 py-1 rounded-xl border border-amber-400/30">
                      <span>Rank #{rankIdx + 1}</span>
                    </span>
                  </div>

                  {/* Title & Description */}
                  <div>
                    <h3 className="text-lg font-bold text-white flex items-center justify-between">
                      <span>{feature.title}</span>
                    </h3>
                    <p className="text-xs text-white/70 leading-relaxed mt-1.5">{feature.description}</p>
                    {feature.author && (
                      <span className="block text-[10px] font-mono text-cyan-400 mt-1">
                        Proposed by: {feature.author}
                      </span>
                    )}
                  </div>

                  {/* Visual Vote Proportion Progress Bar */}
                  <div className="space-y-1.5 font-mono">
                    <div className="flex justify-between text-[11px] text-white/60">
                      <span>Community Priority Bar</span>
                      <span className="text-cyan-300 font-bold">{feature.votes} Total Votes</span>
                    </div>
                    <div className="w-full h-2.5 bg-black/60 rounded-full overflow-hidden border border-white/10 p-0.5">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all duration-700 shadow-md shadow-cyan-500/30"
                        style={{ width: `${votePct}%` }}
                      />
                    </div>
                  </div>

                  {/* Status Footer & Upvote Action Button */}
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between font-mono text-xs">
                    <div>
                      <span className="block text-[9px] text-white/40 uppercase">ENGINEERING STATUS</span>
                      <span className="text-emerald-400 font-bold">{feature.status}</span>
                    </div>

                    <button
                      onClick={() => handleVoteToggle(feature.id)}
                      className={`px-5 py-2.5 rounded-2xl font-bold text-xs transition flex items-center space-x-2 ${
                        feature.userVoted
                          ? "bg-cyan-500 text-slate-950 font-black shadow-lg shadow-cyan-500/30"
                          : "bg-white/10 hover:bg-white/20 border border-white/20 text-white"
                      }`}
                    >
                      <span>{feature.userVoted ? "✓ VOTED" : "▲ UPVOTE"}</span>
                      <span className="px-1.5 py-0.5 rounded-lg bg-black/30 text-[10px]">
                        {feature.votes}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 2: UPCOMING MODELS & CONCEPTS TIMELINE */}
      {activeTab === "timeline" && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {upcomingModels.map((model) => (
              <div
                key={model.id}
                className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 space-y-5 hover:border-cyan-400/40 transition group"
              >
                {/* Image & Status Overlay */}
                <div className="relative h-60 rounded-2xl overflow-hidden border border-white/10 bg-slate-950">
                  <img
                    src={model.image}
                    alt={model.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute top-3 left-3 flex items-center space-x-2">
                    <span className="px-3 py-1 rounded-full bg-cyan-500/90 text-slate-950 font-mono font-black text-[10px] uppercase shadow-lg">
                      {model.quarter}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-black/80 backdrop-blur-md text-amber-300 font-mono font-bold text-[10px] border border-white/10">
                      {model.status}
                    </span>
                  </div>

                  <span className="absolute bottom-3 right-3 bg-black/80 backdrop-blur-md px-3 py-1 rounded-full font-mono text-[10px] text-white/70 border border-white/10">
                    Codename: {model.codeName}
                  </span>
                </div>

                {/* Model Header */}
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest">
                    {model.category}
                  </span>
                  <h3 className="text-xl font-bold text-white group-hover:text-cyan-300 transition">
                    {model.name}
                  </h3>
                  <p className="text-xs text-white/70 leading-relaxed">{model.tagline}</p>
                </div>

                {/* Specs Box */}
                <div className="bg-black/40 border border-white/10 p-4 rounded-2xl space-y-2 font-mono text-xs">
                  <div className="flex justify-between items-center text-cyan-300 font-bold border-b border-white/10 pb-2">
                    <span>Target Output: {model.expectedPower}</span>
                    <span>Range: {model.rangeEstimate}</span>
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-white/80 text-[11px] pt-1">
                    {model.keySpecs.map((spec, idx) => (
                      <li key={idx}>{spec}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Propose Feature Suggestion Modal */}
      {isSuggestModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-2xl p-4">
          <div className="bg-slate-950 border border-cyan-400/40 rounded-3xl p-6 md:p-8 max-w-lg w-full space-y-5 shadow-2xl relative">
            <button
              onClick={() => setIsSuggestModalOpen(false)}
              className="absolute top-6 right-6 text-white/50 hover:text-white text-lg font-bold"
            >
              ✕
            </button>

            <div className="space-y-1">
              <span className="px-2.5 py-1 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-[10px] uppercase font-bold">
                COMMUNITY PROPOSAL
              </span>
              <h3 className="text-2xl font-black text-white uppercase tracking-tight">
                Propose Next-Gen Feature
              </h3>
              <p className="text-xs text-white/70">
                Submit an innovative concept for future BMW OTA firmware or Neue Klasse hardware prioritization.
              </p>
            </div>

            <form onSubmit={handleSuggestFeature} className="space-y-4 text-xs font-mono">
              <div className="space-y-1">
                <label className="text-white/80 font-bold block">Feature Title:</label>
                <input
                  type="text"
                  placeholder="e.g. Predictive Air Suspension via GPS Altitude..."
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-black/50 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-cyan-400"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-white/80 font-bold block">Target Category:</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as any)}
                  className="w-full px-4 py-3 rounded-2xl bg-black/50 border border-white/10 text-white focus:outline-none focus:border-cyan-400"
                >
                  <option value="iDrive & AI">iDrive & AI Assistant</option>
                  <option value="Track & Performance">Track & Performance Telemetry</option>
                  <option value="EV & Battery">EV & Battery Management</option>
                  <option value="Autonomous Pilot">Autonomous Pilot & Safety</option>
                  <option value="AR & Interior">AR, Interior & Acoustics</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-white/80 font-bold block">Functional Description:</label>
                <textarea
                  rows={3}
                  placeholder="Describe how this feature improves the driving experience or performance..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-black/50 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-cyan-400"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/30 transition"
              >
                🚀 Publish Proposal to Community Roadmap
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
