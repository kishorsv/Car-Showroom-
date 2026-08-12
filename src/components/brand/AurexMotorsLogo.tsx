import React from "react";

interface AurexMotorsLogoProps {
  className?: string;
  showText?: boolean;
  size?: "sm" | "md" | "lg";
}

export const AurexMotorsLogo: React.FC<AurexMotorsLogoProps> = ({
  className = "",
  showText = true,
  size = "md"
}) => {
  const dimensions = {
    sm: { badge: "w-8 h-8", text: "text-base", subtext: "text-[8px]" },
    md: { badge: "w-11 h-11", text: "text-xl", subtext: "text-[9px]" },
    lg: { badge: "w-16 h-16", text: "text-2xl", subtext: "text-[11px]" }
  }[size];

  return (
    <div className={`flex items-center space-x-3 ${className}`}>
      {/* High-Resolution Vector Aurex Motors AI Emblem Badge */}
      <div className={`relative ${dimensions.badge} shrink-0 group`}>
        {/* Glow ambient background aura */}
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-2xl blur-md opacity-60 group-hover:opacity-100 transition duration-500 animate-pulse" />

        {/* Outer Metallic Frame */}
        <div className="relative w-full h-full rounded-2xl bg-gradient-to-b from-slate-900 via-slate-950 to-black p-[1.5px] border border-cyan-400/40 shadow-xl overflow-hidden flex items-center justify-center">
          {/* Subtle Cyber Grid Background in SVG */}
          <svg className="w-full h-full p-1.5" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              {/* Metallic Silver Gradient */}
              <linearGradient id="aurexChrome" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f8fafc" />
                <stop offset="40%" stopColor="#94a3b8" />
                <stop offset="70%" stopColor="#334155" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>

              {/* Cyan Electric Power Core Gradient */}
              <linearGradient id="aurexCyanGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="50%" stopColor="#0284c7" />
                <stop offset="100%" stopColor="#2563eb" />
              </linearGradient>

              {/* Gold/Bronze Accent */}
              <linearGradient id="aurexGold" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#d97706" />
              </linearGradient>

              <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Polygon Hex Core */}
            <path
              d="M50 8 L88 28 L88 72 L50 92 L12 72 L12 28 Z"
              fill="url(#aurexChrome)"
              fillOpacity="0.1"
              stroke="url(#aurexChrome)"
              strokeWidth="2"
            />

            {/* Outer Aerodynamic Wing Sweeps forming "A" */}
            <path
              d="M50 16 L78 78 L64 78 L50 48 L36 78 L22 78 Z"
              fill="url(#aurexChrome)"
              stroke="#e2e8f0"
              strokeWidth="1.5"
            />

            {/* Inner Electric Cyan "A" Crest & Crossbar */}
            <path
              d="M50 24 L68 68 L56 68 L50 54 L44 68 L32 68 Z"
              fill="url(#aurexCyanGlow)"
              filter="url(#neonGlow)"
            />

            {/* Glowing AI Power Core Node */}
            <circle cx="50" cy="42" r="5" fill="#38bdf8" />
            <circle cx="50" cy="42" r="2.5" fill="#ffffff" />

            {/* Bottom Aero Wing Cutouts */}
            <path d="M25 74 L50 86 L75 74" stroke="url(#aurexGold)" strokeWidth="3" strokeLinecap="round" fill="none" />
          </svg>
        </div>
      </div>

      {/* Brand Text Branding */}
      {showText && (
        <div>
          <div className="flex items-center space-x-2">
            <span className={`${dimensions.text} font-black tracking-[0.18em] text-white uppercase leading-none font-sans flex items-center`}>
              AQENIX<span className="text-cyan-400 font-light ml-1.5">MOTORS</span>
            </span>

            {/* AI Badge Pill */}
            <div className="px-2 py-0.5 rounded-md bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-mono font-black text-[9px] uppercase tracking-wider shadow-md shadow-cyan-500/30">
              AI
            </div>
          </div>

          <span className={`${dimensions.subtext} font-mono font-bold text-cyan-300/80 uppercase tracking-widest block mt-1`}>
            LUXURY PERFORMANCE & INTELLIGENCE
          </span>
        </div>
      )}
    </div>
  );
};
