import React, { useState } from "react";
import { VehicleModel, UserProfile, Booking, Order, StoreItem } from "../../types";
import { STORE_ITEMS } from "../../data/mockUserData";

interface FinanceAndBookingProps {
  vehicles: VehicleModel[];
  user: UserProfile;
  initialVehicle?: VehicleModel;
  onAddBooking: (booking: Booking) => void;
  onAddOrder: (order: Order) => void;
}

export const FinanceAndBooking: React.FC<FinanceAndBookingProps> = ({
  vehicles,
  user,
  initialVehicle,
  onAddBooking,
  onAddOrder,
}) => {
  const [activeTab, setActiveTab] = useState<"reserve" | "test-drive" | "trade-in" | "finance-calc" | "store">(
    "reserve"
  );

  const selectedVehicle = initialVehicle || vehicles[0];

  // Reservation State
  const [resVehicleId, setResVehicleId] = useState<string>(selectedVehicle.id);
  const [resDeposit, setResDeposit] = useState<number>(5000);
  const [resSuccess, setResSuccess] = useState<boolean>(false);

  // Test Drive State
  const [tdVehicleId, setTdVehicleId] = useState<string>(selectedVehicle.id);
  const [tdLocation, setTdLocation] = useState<string>("Aurex Beverly Hills Flagship");
  const [tdDate, setTdDate] = useState<string>("2026-08-12");
  const [tdTime, setTdTime] = useState<string>("14:30 PST");
  const [tdSuccess, setTdSuccess] = useState<Booking | null>(null);

  // Trade-In State
  const [tradeYear, setTradeYear] = useState<string>("2023");
  const [tradeMake, setTradeMake] = useState<string>("Porsche");
  const [tradeModel, setTradeModel] = useState<string>("911 Carrera S");
  const [tradeMileage, setTradeMileage] = useState<string>("14500");
  const [tradeCondition, setTradeCondition] = useState<string>("Excellent");
  const [tradeQuote, setTradeQuote] = useState<any>(null);
  const [isCalculatingTrade, setIsCalculatingTrade] = useState<boolean>(false);

  // Finance Calculator State
  const [calcPrice, setCalcPrice] = useState<number>(selectedVehicle.price);
  const [calcDown, setCalcDown] = useState<number>(Math.round(selectedVehicle.price * 0.2));
  const [calcTerm, setCalcTerm] = useState<number>(60);
  const [calcApr, setCalcApr] = useState<number>(4.9);

  // Store Cart State
  const [cartItems, setCartItems] = useState<StoreItem[]>([]);
  const [storeCheckoutSuccess, setStoreCheckoutSuccess] = useState<boolean>(false);

  // Calculate Monthly Finance
  const loanAmount = Math.max(0, calcPrice - calcDown);
  const monthlyInterestRate = calcApr / 100 / 12;
  const monthlyPayment =
    monthlyInterestRate > 0
      ? (loanAmount * (monthlyInterestRate * Math.pow(1 + monthlyInterestRate, calcTerm))) /
        (Math.pow(1 + monthlyInterestRate, calcTerm) - 1)
      : loanAmount / calcTerm;

  // Handle Reservation Submit
  const handleReserveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = vehicles.find((item) => item.id === resVehicleId) || selectedVehicle;
    const newOrder: Order = {
      id: `ORD-${Math.floor(10000 + Math.random() * 90000)}`,
      vehicleName: v.name,
      configSummary: "Bespoke Reservation Confirmed",
      totalPrice: v.price,
      depositPaid: resDeposit,
      orderDate: new Date().toISOString().split("T")[0],
      status: "Reservation Confirmed",
      trackingNumber: `AURX-TRK-${Math.floor(10000 + Math.random() * 90000)}`,
      estimatedDeliveryDate: "2026-09-30",
      invoiceUrl: "#",
    };
    onAddOrder(newOrder);
    setResSuccess(true);
  };

  // Handle Test Drive Submit
  const handleTestDriveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = vehicles.find((item) => item.id === tdVehicleId) || selectedVehicle;
    const newBooking: Booking = {
      id: `BK-${Math.floor(1000 + Math.random() * 9000)}`,
      type: "Test Drive",
      vehicleName: v.name,
      dealerLocation: tdLocation,
      dealerAddress: `${tdLocation}, Executive Delivery Bay`,
      date: tdDate,
      timeSlot: tdTime,
      qrCodeData: `AURX-TD-PASS-${Math.floor(10000 + Math.random() * 90000)}`,
      status: "Confirmed",
    };
    onAddBooking(newBooking);
    setTdSuccess(newBooking);
  };

  // Handle Trade-in Valuation Call
  const handleTradeInCalculate = async () => {
    setIsCalculatingTrade(true);
    setTradeQuote(null);
    try {
      const res = await fetch("/api/trade-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          year: tradeYear,
          make: tradeMake,
          model: tradeModel,
          mileage: tradeMileage,
          condition: tradeCondition,
        }),
      });
      const data = await res.json();
      setTradeQuote(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsCalculatingTrade(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Sub Navigation Bar */}
      <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-none bg-white/5 backdrop-blur-2xl border border-white/10 p-2 rounded-2xl">
        {[
          { id: "reserve", label: "Reserve Vehicle" },
          { id: "test-drive", label: "VIP Test Drive Booking" },
          { id: "trade-in", label: "Trade-In Calculator" },
          { id: "finance-calc", label: "Finance & Lease" },
          { id: "store", label: "Accessories Store" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
              activeTab === tab.id
                ? "bg-cyan-500 text-slate-950 font-extrabold shadow-lg shadow-cyan-500/20"
                : "text-white/60 hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: RESERVE VEHICLE */}
      {activeTab === "reserve" && (
        <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 md:p-8 shadow-xl max-w-3xl mx-auto space-y-6">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">Official Pre-Order</span>
            <h2 className="text-2xl font-black text-white mt-1">Reserve Your Luxury Vehicle</h2>
            <p className="text-xs text-white/60">
              Secure your production allocation slot with an instant refundable reservation deposit.
            </p>
          </div>

          {resSuccess ? (
            <div className="bg-black/30 p-6 rounded-2xl border border-cyan-400/40 text-center space-y-4 animate-fade-in">
              <div className="w-16 h-16 mx-auto rounded-full bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white">Reservation Confirmed!</h3>
              <p className="text-xs text-white/80">
                Your reservation deposit of ${resDeposit.toLocaleString()} has been received. Your production slot tracking number is in your profile orders.
              </p>
              <button
                onClick={() => setResSuccess(false)}
                className="px-6 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/10"
              >
                Reserve Another Vehicle
              </button>
            </div>
          ) : (
            <form onSubmit={handleReserveSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-white/80 mb-1">Select Model</label>
                <select
                  value={resVehicleId}
                  onChange={(e) => {
                    setResVehicleId(e.target.value);
                    const v = vehicles.find((item) => item.id === e.target.value);
                    if (v) setCalcPrice(v.price);
                  }}
                  className="w-full px-4 py-3 rounded-xl bg-black/30 border border-white/10 text-sm text-white focus:outline-none focus:border-cyan-400/50"
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id} className="bg-slate-900">
                      {v.brand} - {v.name} (${v.price.toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-white/80 mb-1">Deposit Amount ($)</label>
                <div className="grid grid-cols-3 gap-3">
                  {[5000, 10000, 25000].map((amt) => (
                    <button
                      type="button"
                      key={amt}
                      onClick={() => setResDeposit(amt)}
                      className={`py-3 rounded-xl border text-xs font-bold font-mono transition ${
                        resDeposit === amt
                          ? "bg-cyan-500 border-cyan-400 text-slate-950 font-extrabold shadow-md shadow-cyan-500/20"
                          : "bg-black/30 border-white/10 text-white/60 hover:text-white"
                      }`}
                    >
                      ${amt.toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-black/30 p-4 rounded-2xl border border-white/10 space-y-2 text-xs">
                <div className="flex justify-between text-white/60">
                  <span>Buyer:</span>
                  <span className="text-white font-semibold">{user.name}</span>
                </div>
                <div className="flex justify-between text-white/60">
                  <span>Deposit Status:</span>
                  <span className="text-cyan-400 font-bold">100% Refundable</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-sm uppercase tracking-wider transition shadow-lg shadow-cyan-500/20"
              >
                Pay ${resDeposit.toLocaleString()} & Confirm Slot
              </button>
            </form>
          )}
        </div>
      )}

      {/* TAB 2: VIP TEST DRIVE BOOKING */}
      {activeTab === "test-drive" && (
        <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 md:p-8 shadow-xl max-w-3xl mx-auto space-y-6">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">Concierge Appointment</span>
            <h2 className="text-2xl font-black text-white mt-1">Book a VIP Private Test Drive</h2>
            <p className="text-xs text-white/60">
              Select your nearest flagship showroom and preferred date for an exclusive track and highway session.
            </p>
          </div>

          {tdSuccess ? (
            <div className="bg-black/30 p-6 rounded-2xl border border-cyan-400/40 text-center space-y-4 animate-fade-in">
              <div className="w-20 h-20 mx-auto rounded-2xl bg-white p-2 flex items-center justify-center">
                {/* Simulated QR Code Pass */}
                <div className="w-full h-full border-2 border-slate-950 flex items-center justify-center font-mono text-[10px] font-black tracking-tighter text-slate-950">
                  [QR PASS {tdSuccess.id}]
                </div>
              </div>
              <h3 className="text-xl font-bold text-white">VIP Appointment Confirmed!</h3>
              <p className="text-xs text-white/80">
                Scheduled for <span className="text-cyan-300 font-bold">{tdSuccess.date} at {tdSuccess.timeSlot}</span> at {tdSuccess.dealerLocation}. Present your digital QR pass upon arrival.
              </p>
              <button
                onClick={() => setTdSuccess(null)}
                className="px-6 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/10"
              >
                Book Another Appointment
              </button>
            </div>
          ) : (
            <form onSubmit={handleTestDriveSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-white/80 mb-1">Vehicle</label>
                <select
                  value={tdVehicleId}
                  onChange={(e) => setTdVehicleId(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-black/30 border border-white/10 text-sm text-white focus:outline-none focus:border-cyan-400/50"
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id} className="bg-slate-900">
                      {v.brand} - {v.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-white/80 mb-1">Dealership Showroom</label>
                <select
                  value={tdLocation}
                  onChange={(e) => setTdLocation(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-black/30 border border-white/10 text-sm text-white focus:outline-none focus:border-cyan-400/50"
                >
                  <option value="Aurex Beverly Hills Flagship" className="bg-slate-900">Beverly Hills Flagship (9600 Wilshire Blvd, CA)</option>
                  <option value="Aurex Dubai Downtown" className="bg-slate-900">Dubai Downtown (Sheikh Zayed Rd, UAE)</option>
                  <option value="Aurex Tokyo Ginza" className="bg-slate-900">Tokyo Ginza Experience Center (Chuo City, Japan)</option>
                  <option value="Aurex London Mayfair" className="bg-slate-900">London Mayfair Gallery (Berkeley Square, UK)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-white/80 mb-1">Preferred Date</label>
                  <input
                    type="date"
                    value={tdDate}
                    onChange={(e) => setTdDate(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-black/30 border border-white/10 text-sm text-white focus:outline-none focus:border-cyan-400/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-white/80 mb-1">Time Slot</label>
                  <select
                    value={tdTime}
                    onChange={(e) => setTdTime(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-black/30 border border-white/10 text-sm text-white focus:outline-none focus:border-cyan-400/50"
                  >
                    <option value="10:00 PST" className="bg-slate-900">10:00 AM (Morning Session)</option>
                    <option value="14:30 PST" className="bg-slate-900">02:30 PM (Afternoon Track)</option>
                    <option value="17:00 PST" className="bg-slate-900">05:00 PM (Sunset Highway)</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-sm uppercase tracking-wider transition shadow-lg shadow-cyan-500/20"
              >
                Confirm VIP Booking & Generate Pass
              </button>
            </form>
          )}
        </div>
      )}

      {/* TAB 3: TRADE-IN CALCULATOR */}
      {activeTab === "trade-in" && (
        <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 md:p-8 shadow-xl max-w-3xl mx-auto space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">Valuation Engine</span>
            <h2 className="text-2xl font-black text-white mt-1">Instant Vehicle Trade-In Calculator</h2>
            <p className="text-xs text-white/60">
              Receive an AI-backed valuation estimate for your existing luxury vehicle toward your new Aurex Motors build.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-white/80 mb-1">Model Year</label>
              <input
                type="number"
                value={tradeYear}
                onChange={(e) => setTradeYear(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-black/30 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400/50"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-white/80 mb-1">Make</label>
              <input
                type="text"
                value={tradeMake}
                onChange={(e) => setTradeMake(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-black/30 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400/50"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-white/80 mb-1">Model</label>
              <input
                type="text"
                value={tradeModel}
                onChange={(e) => setTradeModel(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-black/30 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400/50"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-white/80 mb-1">Mileage (Miles)</label>
              <input
                type="number"
                value={tradeMileage}
                onChange={(e) => setTradeMileage(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-black/30 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400/50"
              />
            </div>
          </div>

          <button
            onClick={handleTradeInCalculate}
            disabled={isCalculatingTrade}
            className="w-full py-3.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs uppercase transition shadow-lg shadow-cyan-500/20 disabled:opacity-50"
          >
            {isCalculatingTrade ? "Calculating AI Valuation..." : "Get Instant Trade-In Valuation"}
          </button>

          {tradeQuote && (
            <div className="bg-black/30 p-6 rounded-2xl border border-cyan-400/40 space-y-3 animate-fade-in">
              <span className="text-[10px] font-bold text-white/50 uppercase">Estimated Trade Value</span>
              <div className="text-3xl font-black text-cyan-300 font-mono">
                ${tradeQuote.estimatedValue.toLocaleString()}
              </div>
              <p className="text-xs text-white/80">
                Aurex Loyalty Bonus Credit: <span className="text-amber-300 font-bold">+${tradeQuote.bonusCredit.toLocaleString()}</span> towards your new build.
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: FINANCE & LEASE CALCULATOR */}
      {activeTab === "finance-calc" && (
        <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 md:p-8 shadow-xl max-w-3xl mx-auto space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">Aqenix Financial Services</span>
            <h2 className="text-2xl font-black text-white mt-1">Lease & Loan Estimator</h2>
            <p className="text-xs text-white/60">Customize down payments, term length, and interest rates.</p>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-bold text-white/80 mb-1">
                <span>Vehicle Price</span>
                <span className="text-white font-mono">${calcPrice.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min={200000}
                max={4500000}
                step={50000}
                value={calcPrice}
                onChange={(e) => setCalcPrice(Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-white/80 mb-1">
                <span>Down Payment</span>
                <span className="text-cyan-300 font-mono">${calcDown.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min={0}
                max={calcPrice * 0.5}
                step={10000}
                value={calcDown}
                onChange={(e) => setCalcDown(Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-white/80 mb-1">Term Length</label>
                <select
                  value={calcTerm}
                  onChange={(e) => setCalcTerm(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/30 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400/50"
                >
                  <option value={24} className="bg-slate-900">24 Months</option>
                  <option value={36} className="bg-slate-900">36 Months</option>
                  <option value={48} className="bg-slate-900">48 Months</option>
                  <option value={60} className="bg-slate-900">60 Months</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-white/80 mb-1">APR Interest Rate (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={calcApr}
                  onChange={(e) => setCalcApr(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/30 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400/50"
                />
              </div>
            </div>
          </div>

          <div className="bg-black/30 p-6 rounded-2xl border border-white/10 flex justify-between items-center">
            <div>
              <span className="block text-[10px] text-white/50 uppercase font-bold">Estimated Monthly Payment</span>
              <span className="text-2xl font-black text-cyan-300 font-mono">${Math.round(monthlyPayment).toLocaleString()}/mo</span>
            </div>
            <button className="px-5 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-extrabold uppercase shadow-md shadow-cyan-500/20 transition">
              Apply for Financing
            </button>
          </div>
        </div>
      )}

      {/* TAB 5: ACCESSORIES STORE */}
      {activeTab === "store" && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold text-white">Bespoke Store & Chronographs</h2>
              <p className="text-xs text-white/60">Exclusive luxury accessories tailored for Aqenix owners.</p>
            </div>
            {cartItems.length > 0 && (
              <button
                onClick={() => {
                  setStoreCheckoutSuccess(true);
                  setCartItems([]);
                }}
                className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs shadow-lg shadow-cyan-500/20 transition"
              >
                Checkout Cart ({cartItems.length} items)
              </button>
            )}
          </div>

          {storeCheckoutSuccess && (
            <div className="p-4 bg-black/30 border border-cyan-400/40 rounded-2xl text-xs text-cyan-300 text-center font-bold">
              Order Processed! Thank you for purchasing from the Aqenix Store.
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {STORE_ITEMS.map((item) => (
              <div key={item.id} className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <img src={item.image} alt={item.title} className="w-full h-40 object-cover rounded-2xl" />
                  <div>
                    <span className="text-[10px] font-bold text-cyan-400 uppercase">{item.category}</span>
                    <h4 className="font-bold text-white text-sm">{item.title}</h4>
                    <p className="text-xs text-white/60 mt-1 line-clamp-2">{item.description}</p>
                  </div>
                </div>

                <div className="pt-4 flex justify-between items-center border-t border-white/10 mt-4">
                  <span className="font-mono text-sm font-bold text-white">${item.price.toLocaleString()}</span>
                  <button
                    onClick={() => setCartItems([...cartItems, item])}
                    className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold transition"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
