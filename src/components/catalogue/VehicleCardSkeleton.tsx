import React from "react";

export const VehicleCardSkeleton: React.FC = () => {
  return (
    <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl overflow-hidden flex flex-col justify-between p-0 space-y-4 animate-pulse">
      {/* Media Image Area Skeleton */}
      <div className="relative h-60 w-full bg-slate-900/80 overflow-hidden flex items-end p-4">
        <div className="w-full space-y-2">
          {/* Brand Badge Shimmer */}
          <div className="h-4 w-24 bg-white/10 rounded-full" />
          {/* Title Shimmer */}
          <div className="h-6 w-3/4 bg-white/15 rounded-lg" />
          {/* Tagline Shimmer */}
          <div className="h-3 w-1/2 bg-white/10 rounded-lg" />
        </div>
      </div>

      {/* Card Content Skeleton */}
      <div className="p-5 pt-0 space-y-4">
        {/* Specs Grid Skeleton */}
        <div className="grid grid-cols-2 gap-2 bg-black/30 p-3 rounded-2xl border border-white/5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="space-y-1">
              <div className="h-2.5 w-12 bg-white/10 rounded" />
              <div className="h-3.5 w-16 bg-white/15 rounded" />
            </div>
          ))}
        </div>

        {/* Price & Availability Skeleton */}
        <div className="flex justify-between items-center pt-1 border-t border-white/10">
          <div className="space-y-1">
            <div className="h-2.5 w-16 bg-white/10 rounded" />
            <div className="h-5 w-28 bg-cyan-400/20 rounded-lg" />
          </div>
          <div className="h-6 w-20 bg-white/10 rounded-full" />
        </div>

        {/* Action Buttons Skeleton */}
        <div className="space-y-2 pt-2">
          <div className="h-8 w-full bg-white/10 rounded-xl" />
          <div className="grid grid-cols-2 gap-2">
            <div className="h-9 w-full bg-cyan-500/20 rounded-xl" />
            <div className="h-9 w-full bg-white/10 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
};
