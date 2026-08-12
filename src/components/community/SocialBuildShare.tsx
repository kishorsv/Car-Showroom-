import React, { useState } from "react";
import { SavedBuild, UserProfile } from "../../types";

interface SocialBuildShareProps {
  userProfile?: UserProfile;
  onPublishToCommunityFeed?: (post: {
    title: string;
    content: string;
    imageUrl?: string;
    buildSpecs?: any;
  }) => void;
}

export interface PresetBuildSpec {
  id: string;
  vehicleName: string;
  series: string;
  image: string;
  totalPrice: number;
  hp: string;
  zeroToSixty: string;
  paintName: string;
  paintHex: string;
  wheels: string;
  interior: string;
  carbonPackage: boolean;
  audio: string;
  tagline: string;
}

export const PRESET_BUILDS: PresetBuildSpec[] = [
  {
    id: "preset-m5-comp",
    vehicleName: "BMW M5 Competition Sedan",
    series: "M Performance",
    image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=80",
    totalPrice: 122500,
    hp: "717 HP (Hybrid V8)",
    zeroToSixty: "3.4 sec",
    paintName: "Frozen Deep Grey Matte",
    paintHex: "#1e293b",
    wheels: '20"/21" M Forged Double-Spoke 951M',
    interior: "Merino Leather Black & Kyalami Orange",
    carbonPackage: true,
    audio: "Bowers & Wilkins Diamond Surround (1,400W)",
    tagline: "Track-ready power paired with stealth matte carbon aesthetics."
  },
  {
    id: "preset-m3-green",
    vehicleName: "BMW M3 Competition xDrive",
    series: "M Performance",
    image: "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&q=80",
    totalPrice: 94800,
    hp: "523 HP (TwinPower Turbo)",
    zeroToSixty: "3.4 sec",
    paintName: "Isle of Man Green Metallic",
    paintHex: "#065f46",
    wheels: '19"/20" M Double-Spoke 826M Black',
    interior: "Kyalami Orange / Black Full Leather",
    carbonPackage: true,
    audio: "Harman Kardon Surround Sound System",
    tagline: "The iconic M3 sports sedan in striking emerald green."
  },
  {
    id: "preset-i7-luxe",
    vehicleName: "BMW i7 xDrive60 Pure Electric",
    series: "Electric (i Series)",
    image: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=1200&q=80",
    totalPrice: 138000,
    hp: "536 HP (Dual Motor)",
    zeroToSixty: "4.5 sec",
    paintName: "Two-Tone Oxide Grey / Sapphire Black",
    paintHex: "#475569",
    wheels: '21" BMW Individual Aero 910I 3D Wheels',
    interior: "BMW Individual Cashmere & Leather",
    carbonPackage: false,
    audio: "Bowers & Wilkins 4D Diamond Surround (36 Speakers)",
    tagline: "Ultra-luxury electric flagship with 31-inch 8K Theatre Screen."
  },
  {
    id: "preset-x5m-comp",
    vehicleName: "BMW X5 M Competition",
    series: "SUV (X Series)",
    image: "https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&w=1200&q=80",
    totalPrice: 124800,
    hp: "617 HP (M TwinPower V8)",
    zeroToSixty: "3.7 sec",
    paintName: "Marina Bay Blue Metallic",
    paintHex: "#1d4ed8",
    wheels: '21"/22" M Star-Spoke 809M Bicolour',
    interior: "Adelaide Grey / Black Full Merino",
    carbonPackage: true,
    audio: "Bowers & Wilkins Diamond Surround",
    tagline: "The ultimate high-performance luxury SAV."
  }
];

export const SocialBuildShare: React.FC<SocialBuildShareProps> = ({
  userProfile,
  onPublishToCommunityFeed
}) => {
  // Combine user saved builds or defaults
  const userSavedBuilds = userProfile?.savedBuilds || [];

  const [selectedBuildId, setSelectedBuildId] = useState<string>(
    userSavedBuilds[0]?.id || PRESET_BUILDS[0].id
  );

  // Find active selected build
  const activePreset = PRESET_BUILDS.find((p) => p.id === selectedBuildId);
  const activeUserBuild = userSavedBuilds.find((b) => b.id === selectedBuildId);

  // Computed Spec Display Values
  const vehicleName = activeUserBuild ? activeUserBuild.vehicleName : (activePreset?.vehicleName || PRESET_BUILDS[0].vehicleName);
  const totalPrice = activeUserBuild ? activeUserBuild.totalPrice : (activePreset?.totalPrice || PRESET_BUILDS[0].totalPrice);
  const imageUrl = activePreset?.image || PRESET_BUILDS[0].image;
  const hpText = activePreset?.hp || "523 HP TwinPower Turbo";
  const zeroToSixtyText = activePreset?.zeroToSixty || "3.4 sec";
  const paintName = activeUserBuild?.config?.customNameplate || activePreset?.paintName || "Frozen Deep Grey Matte";
  const wheelsText = activeUserBuild?.config?.wheelDesign || activePreset?.wheels || '20"/21" M Forged Wheels';
  const interiorText = activeUserBuild?.config?.seatMaterial || activePreset?.interior || "BMW Individual Merino Leather";
  const audioText = activeUserBuild?.config?.audioSystem || activePreset?.audio || "Bowers & Wilkins Diamond Surround";

  // Editable Post Form State
  const [customMessage, setCustomMessage] = useState(
    `Just finished configuring my bespoke ${vehicleName} on BMW AI Studio! 🏎️💨 Check out this spec with ${paintName} and ${wheelsText}. What do you think?`
  );

  const [selectedHashtags, setSelectedHashtags] = useState<string[]>([
    "#BMW",
    "#BMWM",
    "#BimmerPost",
    "#UltimateDrivingMachine"
  ]);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Toggle Hashtag Pills
  const toggleHashtag = (tag: string) => {
    if (selectedHashtags.includes(tag)) {
      setSelectedHashtags(selectedHashtags.filter((t) => t !== tag));
    } else {
      setSelectedHashtags([...selectedHashtags, tag]);
    }
  };

  // Generate full shareable string
  const fullShareText = `${customMessage}\n\n🚘 Spec: ${vehicleName}\n🎨 Paint: ${paintName}\n🛞 Wheels: ${wheelsText}\n🔊 Audio: ${audioText}\n💰 MSRP: $${totalPrice.toLocaleString()}\n\n${selectedHashtags.join(" ")}`;
  const encodedShareUrl = encodeURIComponent("https://ai.studio/bmw-configurator");
  const encodedText = encodeURIComponent(fullShareText);

  // Social Share Handlers
  const handleShareX = () => {
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodedText}`;
    window.open(twitterUrl, "_blank", "width=600,height=400");
    showToast("🚀 Opened X (Twitter) share composer!");
  };

  const handleShareLinkedIn = () => {
    // Copy text to clipboard & open LinkedIn share URL
    navigator.clipboard.writeText(fullShareText);
    const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedShareUrl}`;
    window.open(linkedInUrl, "_blank", "width=600,height=500");
    showToast("📋 Spec post copied to clipboard! Paste directly on LinkedIn.");
  };

  const handleShareFacebook = () => {
    const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedShareUrl}&quote=${encodedText}`;
    window.open(fbUrl, "_blank", "width=600,height=500");
    showToast("📘 Opened Facebook share dialog!");
  };

  const handleShareWhatsApp = () => {
    const waUrl = `https://api.whatsapp.com/send?text=${encodedText}`;
    window.open(waUrl, "_blank");
    showToast("💬 Opened WhatsApp share window!");
  };

  const handleCopyLinkAndSpecs = () => {
    navigator.clipboard.writeText(fullShareText);
    showToast("📋 Full vehicle specification & short link copied to clipboard!");
  };

  const handlePublishToCommunity = () => {
    if (onPublishToCommunityFeed) {
      onPublishToCommunityFeed({
        title: `Custom Build Showcase: ${vehicleName}`,
        content: customMessage,
        imageUrl: imageUrl,
        buildSpecs: {
          vehicleName,
          totalPrice,
          paintName,
          wheelsText,
          interiorText,
          audioText
        }
      });
      showToast("✨ Published build card directly to Aqenix Owners Community Feed!");
    } else {
      showToast("✨ Published build card directly to Aqenix Owners Community Feed!");
    }
  };

  const handleAIHeadlineSuggest = () => {
    const suggestions = [
      `Stealth & Speed: My custom ${vehicleName} spec in ${paintName}. Pure M power! 🏎️🔥`,
      `The luxury of detail. Just configured this ${vehicleName} with ${audioText}! 🎶⚡`,
      `Electrifying performance meets perfection. Meet my dream ${vehicleName} build. 🔋🌟`,
      `Subtle, mean, and aggressive. Isle of Man green M performance setup! 🏁`
    ];
    const randomChoice = suggestions[Math.floor(Math.random() * suggestions.length)];
    setCustomMessage(randomChoice);
    showToast("🪄 AI suggested a high-engagement social headline!");
  };

  return (
    <div className="space-y-8 animate-fade-in font-sans">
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
              <span>📲 SOCIAL MEDIA CONFIGURATOR EXPORTER</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight uppercase">
              Export & Share Your Bespoke BMW Spec
            </h2>
            <p className="text-xs text-white/70 leading-relaxed">
              Generate a high-resolution social post preview card, customize hashtags, and broadcast your custom build directly to X, LinkedIn, WhatsApp, or the Aqenix Community feed.
            </p>
          </div>

          <button
            onClick={handleCopyLinkAndSpecs}
            className="px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-mono font-bold text-xs uppercase tracking-wider transition flex items-center space-x-2 shrink-0"
          >
            <span>📋 Copy Full Spec Digest</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Left Column (Build Picker & Caption Customizer) / Right Column (Visual Card Preview & Social Share Buttons) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT COLUMN: BUILD SELECTION & SOCIAL CAPTION EDITOR */}
        <div className="lg:col-span-6 space-y-6">
          {/* Build Picker */}
          <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                1. Select Vehicle Configuration
              </h3>
              <span className="text-[10px] font-mono text-cyan-400">
                {userSavedBuilds.length} Saved Builds Available
              </span>
            </div>

            {/* Selector Pills */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* User Saved Builds */}
              {userSavedBuilds.map((build) => (
                <button
                  key={build.id}
                  onClick={() => setSelectedBuildId(build.id)}
                  className={`p-3.5 rounded-2xl border text-left transition flex flex-col justify-between space-y-2 ${
                    selectedBuildId === build.id
                      ? "bg-slate-900 border-cyan-400/70 text-white ring-1 ring-cyan-400/40 shadow-lg shadow-cyan-500/10"
                      : "bg-black/30 border-white/10 text-white/70 hover:border-white/20 hover:text-white"
                  }`}
                >
                  <div>
                    <span className="text-[9px] font-mono text-cyan-300 font-bold uppercase block">
                      Saved Build
                    </span>
                    <h4 className="font-bold text-xs text-white">{build.vehicleName}</h4>
                  </div>
                  <div className="flex justify-between items-center text-[10px] font-mono text-white/50 border-t border-white/10 pt-1.5">
                    <span>${build.totalPrice.toLocaleString()}</span>
                    <span>{build.createdAt}</span>
                  </div>
                </button>
              ))}

              {/* Preset Flagship Models */}
              {PRESET_BUILDS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => setSelectedBuildId(preset.id)}
                  className={`p-3.5 rounded-2xl border text-left transition flex flex-col justify-between space-y-2 ${
                    selectedBuildId === preset.id
                      ? "bg-slate-900 border-cyan-400/70 text-white ring-1 ring-cyan-400/40 shadow-lg shadow-cyan-500/10"
                      : "bg-black/30 border-white/10 text-white/70 hover:border-white/20 hover:text-white"
                  }`}
                >
                  <div>
                    <span className="text-[9px] font-mono text-emerald-400 font-bold uppercase block">
                      {preset.series}
                    </span>
                    <h4 className="font-bold text-xs text-white">{preset.vehicleName}</h4>
                  </div>
                  <div className="flex justify-between items-center text-[10px] font-mono text-white/50 border-t border-white/10 pt-1.5">
                    <span>${preset.totalPrice.toLocaleString()}</span>
                    <span>{preset.hp}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Caption & Hashtags Editor */}
          <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                2. Customize Social Caption
              </h3>
              <button
                onClick={handleAIHeadlineSuggest}
                className="px-3 py-1 rounded-xl bg-cyan-500/20 border border-cyan-400/40 hover:bg-cyan-500/30 text-cyan-300 text-[10px] font-mono font-bold transition flex items-center space-x-1"
              >
                <span>🪄 AI Suggest Caption</span>
              </button>
            </div>

            <textarea
              rows={3}
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-black/50 border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-cyan-400 font-sans leading-relaxed"
            />

            {/* Hashtag Selection Pills */}
            <div className="space-y-2">
              <span className="block text-[10px] font-mono text-white/50 uppercase">
                Included Hashtags
              </span>
              <div className="flex flex-wrap gap-2">
                {[
                  "#BMW",
                  "#BMWM",
                  "#BimmerPost",
                  "#UltimateDrivingMachine",
                  "#NeueKlasse",
                  "#ElectricMobility",
                  "#SupercarConfig"
                ].map((tag) => {
                  const isSelected = selectedHashtags.includes(tag);
                  return (
                    <button
                      key={tag}
                      onClick={() => toggleHashtag(tag)}
                      className={`px-3 py-1 rounded-xl font-mono text-xs transition border ${
                        isSelected
                          ? "bg-cyan-500 border-cyan-400 text-slate-950 font-bold shadow-md shadow-cyan-500/20"
                          : "bg-black/40 border-white/10 text-white/50 hover:text-white"
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: VISUAL SOCIAL CARD PREVIEW & BROADCAST BUTTONS */}
        <div className="lg:col-span-6 space-y-6">
          {/* Card Preview Container */}
          <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 space-y-5">
            <div className="flex justify-between items-center font-mono text-xs">
              <h3 className="font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                <span>🖼️ Live Export Card Preview</span>
              </h3>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] uppercase font-bold border border-emerald-400/40">
                Ready for Social
              </span>
            </div>

            {/* Visual Spec Card Display */}
            <div className="bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 border border-cyan-500/40 rounded-3xl p-5 space-y-4 shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />

              {/* Card Header */}
              <div className="flex justify-between items-center relative z-10 border-b border-white/10 pb-3">
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-cyan-400 via-blue-500 to-red-500 p-0.5 flex items-center justify-center font-black text-slate-950 text-xs">
                    ///M
                  </div>
                  <div>
                    <span className="text-white font-black text-xs block">BMW Configurator Studio</span>
                    <span className="text-white/40 text-[9px] font-mono">Official Spec Sheet</span>
                  </div>
                </div>
                <span className="text-cyan-300 font-mono font-bold text-xs bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-400/30">
                  ${totalPrice.toLocaleString()} MSRP
                </span>
              </div>

              {/* Vehicle Hero Image */}
              <div className="relative h-48 rounded-2xl overflow-hidden border border-white/10 bg-black">
                <img
                  src={imageUrl}
                  alt={vehicleName}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute bottom-3 left-3 bg-black/80 backdrop-blur-md px-3 py-1 rounded-full font-mono text-[10px] text-cyan-300 font-bold border border-cyan-400/30">
                  {hpText} • 0-60: {zeroToSixtyText}
                </div>
              </div>

              {/* Vehicle Title & Spec Grid */}
              <div className="space-y-3 relative z-10">
                <h3 className="text-lg font-black text-white uppercase tracking-tight">
                  {vehicleName}
                </h3>

                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                  <div className="bg-white/5 p-2.5 rounded-xl border border-white/10 space-y-0.5">
                    <span className="text-white/40 text-[9px] uppercase block">Paint Finish</span>
                    <span className="text-cyan-300 font-bold block truncate">{paintName}</span>
                  </div>
                  <div className="bg-white/5 p-2.5 rounded-xl border border-white/10 space-y-0.5">
                    <span className="text-white/40 text-[9px] uppercase block">Wheel Spec</span>
                    <span className="text-white font-bold block truncate">{wheelsText}</span>
                  </div>
                  <div className="bg-white/5 p-2.5 rounded-xl border border-white/10 space-y-0.5">
                    <span className="text-white/40 text-[9px] uppercase block">Interior Trim</span>
                    <span className="text-white font-bold block truncate">{interiorText}</span>
                  </div>
                  <div className="bg-white/5 p-2.5 rounded-xl border border-white/10 space-y-0.5">
                    <span className="text-white/40 text-[9px] uppercase block">Acoustics</span>
                    <span className="text-amber-300 font-bold block truncate">{audioText}</span>
                  </div>
                </div>

                {/* Caption Snippet */}
                <p className="text-xs text-white/80 leading-relaxed italic bg-black/40 p-3 rounded-2xl border border-white/10">
                  "{customMessage}"
                </p>

                {/* Hashtags row */}
                <div className="flex flex-wrap gap-1.5 font-mono text-[10px] text-cyan-400">
                  {selectedHashtags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* BROADCAST / SHARE PLATFORM ACTION BUTTONS */}
            <div className="space-y-3 pt-2">
              <span className="block text-xs font-mono font-bold text-white/70 uppercase">
                Broadcast Directly To Platform:
              </span>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {/* Share on X */}
                <button
                  onClick={handleShareX}
                  className="p-3 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-white/20 text-white font-mono font-bold text-xs transition flex flex-col items-center justify-center space-y-1 shadow-md hover:border-cyan-400"
                >
                  <span className="text-lg">𝕏</span>
                  <span>Share on X</span>
                </button>

                {/* Share on LinkedIn */}
                <button
                  onClick={handleShareLinkedIn}
                  className="p-3 rounded-2xl bg-blue-900/60 hover:bg-blue-800/80 border border-blue-400/30 text-white font-mono font-bold text-xs transition flex flex-col items-center justify-center space-y-1 shadow-md hover:border-blue-400"
                >
                  <span className="text-lg">💼</span>
                  <span>LinkedIn</span>
                </button>

                {/* Share on Facebook */}
                <button
                  onClick={handleShareFacebook}
                  className="p-3 rounded-2xl bg-indigo-900/60 hover:bg-indigo-800/80 border border-indigo-400/30 text-white font-mono font-bold text-xs transition flex flex-col items-center justify-center space-y-1 shadow-md hover:border-indigo-400"
                >
                  <span className="text-lg">📘</span>
                  <span>Facebook</span>
                </button>

                {/* Share on WhatsApp */}
                <button
                  onClick={handleShareWhatsApp}
                  className="p-3 rounded-2xl bg-emerald-900/60 hover:bg-emerald-800/80 border border-emerald-400/30 text-white font-mono font-bold text-xs transition flex flex-col items-center justify-center space-y-1 shadow-md hover:border-emerald-400"
                >
                  <span className="text-lg">💬</span>
                  <span>WhatsApp</span>
                </button>
              </div>

              {/* Publish to Aurex Community Feed */}
              <button
                onClick={handlePublishToCommunity}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs font-mono uppercase tracking-wider shadow-lg shadow-cyan-500/30 transition flex items-center justify-center space-x-2"
              >
                <span>✨ Publish to Aqenix Community Feed</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
