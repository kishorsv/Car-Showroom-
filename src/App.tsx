import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { VehicleModel, UserProfile, SavedBuild, Booking, Order } from "./types";
import { BMW_VEHICLES } from "./data/bmwVehicles";
import { INITIAL_USER_PROFILE } from "./data/mockUserData";

import { AuthModal } from "./components/auth/AuthModal";
import { VehicleCatalogue } from "./components/catalogue/VehicleCatalogue";
import { ConfiguratorView } from "./components/configurator/ConfiguratorView";
import { ShowroomZones } from "./components/showroom/ShowroomZones";
import { UserProfileView } from "./components/profile/UserProfileView";
import { AIConciergeWidget } from "./components/ai/AIConciergeWidget";
import { AIRecommendationWizard } from "./components/ai/AIRecommendationWizard";
import { CommunityHub } from "./components/community/CommunityHub";
import { AdminDashboard } from "./components/admin/AdminDashboard";
import { AudioEngine } from "./components/audio/AudioEngine";
import { TabTransitionOverlay } from "./components/ui/TabTransitionOverlay";
import { BMWGenuineAccessoriesStore } from "./components/accessories/BMWGenuineAccessoriesStore";
import { BMWLifestyleStore } from "./components/lifestyle/BMWLifestyleStore";
import { BMWFinanceCalculator } from "./components/finance/BMWFinanceCalculator";
import { BMWDealerLocatorView } from "./components/dealer/BMWDealerLocatorView";
import { BMWVehicleDetailPage } from "./components/car-detail/BMWVehicleDetailPage";
import { VehicleRadarComparisonModal } from "./components/catalogue/VehicleRadarComparisonModal";

export function App() {
  // Navigation State
  const [activeTab, setActiveTab] = useState<
    "showroom" | "catalogue" | "car-detail" | "configurator" | "accessories" | "lifestyle" | "finance" | "dealer-locator" | "recommendation" | "community" | "profile" | "admin"
  >("showroom");

  // Selected vehicle for configurator or booking or detail view
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleModel>(BMW_VEHICLES[0]);
  const [selectedDetailVehicle, setSelectedDetailVehicle] = useState<VehicleModel>(BMW_VEHICLES[0]);

  // Global Radar Comparison Modal
  const [radarCompareVehicleA, setRadarCompareVehicleA] = useState<VehicleModel | null>(null);
  const [radarCompareVehicleB, setRadarCompareVehicleB] = useState<VehicleModel | null>(null);
  const [isRadarModalOpen, setIsRadarModalOpen] = useState<boolean>(false);

  // Auth Modal State
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);
  const [userProfile, setUserProfile] = useState<UserProfile>(INITIAL_USER_PROFILE);

  // Global Handlers
  const handleSelectConfigure = (vehicle: VehicleModel) => {
    setSelectedVehicle(vehicle);
    setActiveTab("configurator");
  };

  const handleOpenDetail = (vehicle: VehicleModel) => {
    setSelectedDetailVehicle(vehicle);
    setActiveTab("car-detail");
  };

  const handleOpenRadarCompare = (vehicleA: VehicleModel, vehicleB?: VehicleModel) => {
    setRadarCompareVehicleA(vehicleA);
    setRadarCompareVehicleB(vehicleB || BMW_VEHICLES.find((v) => v.id !== vehicleA.id) || BMW_VEHICLES[1]);
    setIsRadarModalOpen(true);
  };

  const handleBookTestDrive = (vehicle: VehicleModel) => {
    setSelectedVehicle(vehicle);
    setActiveTab("dealer-locator");
  };

  const handleSaveBuild = (build: SavedBuild) => {
    setUserProfile((prev) => ({
      ...prev,
      savedBuilds: [build, ...prev.savedBuilds],
    }));
  };

  const handleReserveVehicle = (vehicle: VehicleModel) => {
    setSelectedVehicle(vehicle);
    setActiveTab("finance");
  };

  const handleAddBooking = (booking: Booking) => {
    setUserProfile((prev) => ({
      ...prev,
      bookings: [booking, ...prev.bookings],
    }));
  };

  const handleAddOrder = (order: Order) => {
    setUserProfile((prev) => ({
      ...prev,
      orderHistory: [order, ...prev.orderHistory],
    }));
  };

  const handleUpdateProfile = (updated: Partial<UserProfile>) => {
    setUserProfile((prev) => ({ ...prev, ...updated }));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans selection:bg-blue-600 selection:text-white flex flex-col justify-between relative overflow-x-hidden">
      {/* Background Atmosphere */}
      <div className="fixed inset-0 bg-gradient-to-tr from-slate-950 via-[#070e24] to-slate-900 pointer-events-none -z-10" />
      <div className="fixed top-[-10%] left-[-10%] w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[140px] pointer-events-none -z-10" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-sky-500/10 rounded-full blur-[140px] pointer-events-none -z-10" />

      {/* Top Header Navbar */}
      <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-xl border-b border-white/10 shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-20 flex items-center justify-between">
          {/* BMW Logo & M-Stripe Brand */}
          <button
            onClick={() => setActiveTab("showroom")}
            className="flex items-center space-x-3 text-left focus:outline-none group"
          >
            {/* BMW Roundel Logo */}
            <div className="relative w-11 h-11 rounded-full bg-slate-950 border-2 border-slate-300 p-0.5 shadow-lg shadow-blue-600/20 group-hover:scale-105 transition duration-300 flex items-center justify-center">
              <div className="w-full h-full rounded-full overflow-hidden grid grid-cols-2 grid-rows-2 border border-black">
                <div className="bg-white" />
                <div className="bg-sky-500" />
                <div className="bg-sky-500" />
                <div className="bg-white" />
              </div>
            </div>

            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xl font-black tracking-[0.15em] text-white uppercase leading-none">
                  BMW <span className="text-blue-500 font-light">SHOWROOM</span>
                </span>
                {/* M Performance Stripe Pill */}
                <div className="flex h-3 w-5 rounded overflow-hidden">
                  <div className="w-1/3 bg-sky-400" />
                  <div className="w-1/3 bg-blue-700" />
                  <div className="w-1/3 bg-red-600" />
                </div>
              </div>
              <span className="text-[9px] font-mono font-bold text-blue-300/80 uppercase tracking-widest block mt-0.5">
                BAYERISCHE MOTOREN WERKE
              </span>
            </div>
          </button>

          {/* Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-1 bg-black/40 backdrop-blur-2xl p-1.5 rounded-2xl border border-white/10">
            {[
              { id: "showroom", label: "3D Pavilion" },
              { id: "catalogue", label: "BMW Models" },
              { id: "configurator", label: "3D Studio" },
              { id: "accessories", label: "Accessories" },
              { id: "lifestyle", label: "BMW Lifestyle" },
              { id: "finance", label: "Finance & EMI" },
              { id: "dealer-locator", label: "Test Drive & Dealers" },
              { id: "recommendation", label: "AI Advisor" },
              { id: "community", label: "M Club" },
            ].map((nav) => (
              <button
                key={nav.id}
                onClick={() => setActiveTab(nav.id as any)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  activeTab === nav.id
                    ? "bg-blue-600 text-white font-extrabold shadow-lg shadow-blue-600/30"
                    : "text-white/60 hover:text-white hover:bg-white/5"
                }`}
              >
                {nav.label}
              </button>
            ))}
          </nav>

          {/* User Profile Pill & Auth */}
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setActiveTab("profile")}
              className="flex items-center space-x-2 bg-white/5 hover:bg-white/10 border border-white/10 backdrop-blur-md p-1.5 pr-3 rounded-2xl transition"
            >
              <img
                src={userProfile.avatar}
                alt={userProfile.name}
                className="w-7 h-7 rounded-full object-cover border border-blue-400/50"
              />
              <span className="text-xs font-bold text-white hidden sm:inline">{userProfile.name}</span>
            </button>

            <button
              onClick={() => setIsAuthOpen(true)}
              className="px-3 py-2 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 border border-blue-400/40 text-xs font-bold text-blue-300 transition"
            >
              VIP ID
            </button>
          </div>
        </div>
      </header>

      {/* Cinematic Global Shutter Overlay */}
      <TabTransitionOverlay activeTab={activeTab} />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 py-8 flex-1 w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 15, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -15, scale: 0.99 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
          >
            {activeTab === "showroom" && (
              <ShowroomZones
                vehicles={BMW_VEHICLES}
                onSelectVehicle={handleSelectConfigure}
                onSelectDetailVehicle={handleOpenDetail}
              />
            )}

            {activeTab === "catalogue" && (
              <VehicleCatalogue
                vehicles={BMW_VEHICLES}
                onSelectConfigure={handleSelectConfigure}
                onBookTestDrive={handleBookTestDrive}
                onSelectDetailVehicle={handleOpenDetail}
                onOpenRadarCompare={handleOpenRadarCompare}
                userProfile={userProfile}
                onUpdateProfile={handleUpdateProfile}
              />
            )}

            {activeTab === "car-detail" && (
              <BMWVehicleDetailPage
                vehicle={selectedDetailVehicle}
                allVehicles={BMW_VEHICLES}
                userProfile={userProfile}
                onSelectConfigure={handleSelectConfigure}
                onBookTestDrive={handleBookTestDrive}
                onOpenRadarCompare={handleOpenRadarCompare}
                onBackToCatalogue={() => setActiveTab("catalogue")}
              />
            )}

            {activeTab === "configurator" && (
              <ConfiguratorView
                vehicle={selectedVehicle}
                onSaveBuild={handleSaveBuild}
                onReserveVehicle={handleReserveVehicle}
              />
            )}

            {activeTab === "accessories" && <BMWGenuineAccessoriesStore />}

            {activeTab === "lifestyle" && (
              <BMWLifestyleStore
                userProfile={userProfile}
                onUpdateProfile={handleUpdateProfile}
                onAddOrder={handleAddOrder}
              />
            )}

            {activeTab === "finance" && <BMWFinanceCalculator />}

            {activeTab === "dealer-locator" && <BMWDealerLocatorView />}

            {activeTab === "recommendation" && (
              <AIRecommendationWizard
                vehicles={BMW_VEHICLES}
                onSelectVehicle={handleSelectConfigure}
              />
            )}

            {activeTab === "community" && <CommunityHub userProfile={userProfile} />}

            {activeTab === "profile" && (
              <UserProfileView
                user={userProfile}
                onUpdateProfile={handleUpdateProfile}
                onLaunchBuild={(build) => {
                  const v = BMW_VEHICLES.find((item) => item.id === build.vehicleId) || BMW_VEHICLES[0];
                  setSelectedVehicle(v);
                  setActiveTab("configurator");
                }}
              />
            )}

            {activeTab === "admin" && <AdminDashboard vehicles={BMW_VEHICLES} />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-slate-950/90 backdrop-blur-2xl py-8 text-center text-xs text-white/50 font-mono space-y-2">
        <div className="flex justify-center items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-blue-400" />
          <span className="font-bold text-white">THE ULTIMATE DRIVING MACHINE</span>
          <span className="w-2 h-2 rounded-full bg-blue-400" />
        </div>
        <p>© 2026 Bayerische Motoren Werke AG (BMW AG). Official Virtual Showroom Experience.</p>
      </footer>

      {/* Global Audio Engine Soundscape Controller */}
      <AudioEngine activeTab={activeTab} />

      {/* Floating AI Concierge Widget */}
      <AIConciergeWidget currentVehicle={selectedVehicle} onNavigateTab={(t) => setActiveTab(t as any)} />

      {/* Authentication Modal */}
      {isAuthOpen && (
        <AuthModal
          onClose={() => setIsAuthOpen(false)}
          onLoginSuccess={(user) => {
            setUserProfile((prev) => ({ ...prev, name: user.name, email: user.email }));
          }}
        />
      )}

      {/* Global D3 Radar Comparison Modal */}
      {isRadarModalOpen && radarCompareVehicleA && (
        <VehicleRadarComparisonModal
          vehicles={
            radarCompareVehicleB
              ? [radarCompareVehicleA, radarCompareVehicleB]
              : [radarCompareVehicleA]
          }
          onClose={() => setIsRadarModalOpen(false)}
        />
      )}
    </div>
  );
}

export default App;

