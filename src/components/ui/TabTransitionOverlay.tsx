import React from "react";
import { motion, AnimatePresence } from "motion/react";

interface TabTransitionOverlayProps {
  activeTab: string;
}

export const TabTransitionOverlay: React.FC<TabTransitionOverlayProps> = ({ activeTab }) => {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={activeTab}
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        exit={{ opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-0 z-50 pointer-events-none flex flex-col justify-between"
      >
        {/* Top Shutter Panel */}
        <motion.div
          initial={{ y: "0%" }}
          animate={{ y: "-100%" }}
          transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
          className="w-full h-1/2 bg-[#020617] border-b border-cyan-400/40 relative flex items-end justify-center pb-2"
        >
          {/* Laser Scan Accent Line */}
          <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_15px_#22d3ee]" />
        </motion.div>

        {/* Bottom Shutter Panel */}
        <motion.div
          initial={{ y: "0%" }}
          animate={{ y: "100%" }}
          transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
          className="w-full h-1/2 bg-[#020617] border-t border-cyan-400/40 relative flex items-start justify-center pt-2"
        >
          {/* Laser Scan Accent Line */}
          <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_15px_#22d3ee]" />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
