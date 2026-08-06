import React, { useState } from "react";
import { BMW_VEHICLES } from "../../data/bmwVehicles";

export const BMWFinanceCalculator: React.FC = () => {
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(BMW_VEHICLES[0].id);
  const [financeType, setFinanceType] = useState<"BMW Select" | "Standard Loan" | "Lease">("BMW Select");
  const [downPaymentPercent, setDownPaymentPercent] = useState<number>(20);
  const [tenureMonths, setTenureMonths] = useState<number>(48);
  const [interestRate, setInterestRate] = useState<number>(6.99);
  const [tradeInValue, setTradeInValue] = useState<number>(0);
  const [preApprovalConfirmed, setPreApprovalConfirmed] = useState<boolean>(false);

  const vehicle = BMW_VEHICLES.find((v) => v.id === selectedVehicleId) || BMW_VEHICLES[0];

  const vehiclePrice = vehicle.price;
  const downPaymentAmount = (vehiclePrice * downPaymentPercent) / 100;
  const netLoanAmount = Math.max(0, vehiclePrice - downPaymentAmount - tradeInValue);

  // EMI Calculation: P * r * (1 + r)^n / ((1 + r)^n - 1)
  const monthlyRate = interestRate / 12 / 100;
  const emiNumerator = netLoanAmount * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths);
  const emiDenominator = Math.pow(1 + monthlyRate, tenureMonths) - 1;
  const calculatedMonthlyEmi = emiDenominator > 0 ? Math.round(emiNumerator / emiDenominator) : 0;

  const totalPayable = downPaymentAmount + calculatedMonthlyEmi * tenureMonths;
  const totalInterest = Math.max(0, calculatedMonthlyEmi * tenureMonths - netLoanAmount);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="relative rounded-3xl p-8 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border border-white/10 shadow-2xl overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 font-mono text-[10px] uppercase font-bold tracking-widest">
            ★ BMW FINANCIAL SERVICES
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-white uppercase tracking-tight">
            Financial Services Calculator
          </h1>
          <p className="text-xs text-white/60 max-w-xl">
            Customize your installment structure with guaranteed residual value options, flexible down payments, and instant credit pre-approval.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Form Controls */}
        <div className="lg:col-span-7 bg-white/5 backdrop-blur-2xl border border-white/10 p-6 rounded-3xl space-y-6 shadow-xl">
          {/* Model Selector */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-white uppercase tracking-wider">Select BMW Model</label>
            <select
              value={selectedVehicleId}
              onChange={(e) => setSelectedVehicleId(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-black/40 border border-white/15 text-sm text-white focus:outline-none focus:border-blue-400 font-bold"
            >
              {BMW_VEHICLES.map((v) => (
                <option key={v.id} value={v.id} className="bg-slate-900 text-white">
                  {v.series} — {v.name} (${v.price.toLocaleString()})
                </option>
              ))}
            </select>
          </div>

          {/* Finance Plan Type Tabs */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-white uppercase tracking-wider">Finance Structure</label>
            <div className="grid grid-cols-3 gap-2 bg-black/40 p-1.5 rounded-2xl border border-white/10">
              {(["BMW Select", "Standard Loan", "Lease"] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setFinanceType(type)}
                  className={`py-2.5 rounded-xl text-xs font-bold transition ${
                    financeType === type
                      ? "bg-blue-600 text-white font-extrabold shadow-md shadow-blue-600/30"
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Down Payment Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-bold">
              <span className="text-white/70 uppercase">Down Payment ({downPaymentPercent}%)</span>
              <span className="text-blue-400 font-mono">${downPaymentAmount.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min={10}
              max={60}
              step={5}
              value={downPaymentPercent}
              onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
            />
          </div>

          {/* Tenure Selection */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-white uppercase tracking-wider">Loan Tenure (Months)</label>
            <div className="grid grid-cols-6 gap-2">
              {[24, 36, 48, 60, 72, 84].map((m) => (
                <button
                  key={m}
                  onClick={() => setTenureMonths(m)}
                  className={`py-2.5 rounded-xl text-xs font-mono font-bold transition border ${
                    tenureMonths === m
                      ? "bg-blue-600 border-blue-400 text-white shadow-md shadow-blue-600/30"
                      : "bg-black/30 text-white/60 hover:text-white border-white/10"
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>

          {/* Trade-in Value Estimate Input */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-white/70 uppercase mb-1">Trade-in Allowance ($)</label>
              <input
                type="number"
                value={tradeInValue}
                onChange={(e) => setTradeInValue(Number(e.target.value))}
                placeholder="e.g. 15000"
                className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-blue-400"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-white/70 uppercase mb-1">Annual Interest Rate (%)</label>
              <input
                type="number"
                step="0.01"
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-blue-400"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Calculations & Pre-Approval Summary */}
        <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border border-white/15 p-6 md:p-8 rounded-3xl space-y-6 shadow-2xl flex flex-col justify-between">
          <div className="space-y-6">
            <div className="flex items-center space-x-4 border-b border-white/10 pb-4">
              <img
                src={vehicle.media.heroImage}
                alt={vehicle.name}
                className="w-24 h-16 object-cover rounded-2xl border border-white/10"
              />
              <div>
                <span className="text-[10px] text-blue-400 font-bold uppercase">{vehicle.series}</span>
                <h3 className="text-base font-bold text-white">{vehicle.name}</h3>
                <span className="text-xs text-white/60 font-mono">MSRP: ${vehicle.price.toLocaleString()}</span>
              </div>
            </div>

            {/* Estimated Monthly Payment Highlight */}
            <div className="bg-blue-600/20 border border-blue-500/40 p-6 rounded-3xl text-center space-y-1 backdrop-blur-xl shadow-lg shadow-blue-600/10">
              <span className="text-[10px] font-mono text-blue-300 uppercase tracking-widest font-bold block">
                Estimated Monthly Installment
              </span>
              <div className="text-4xl font-black text-white font-mono">
                ${calculatedMonthlyEmi.toLocaleString()} <span className="text-xs font-normal text-white/60">/ mo</span>
              </div>
              <span className="text-[10px] text-white/50 block font-mono">Based on {tenureMonths} months @ {interestRate}% APR</span>
            </div>

            {/* Summary Breakdown List */}
            <div className="bg-black/40 p-4 rounded-2xl border border-white/10 space-y-3 text-xs font-mono">
              <div className="flex justify-between py-1 border-b border-white/10">
                <span className="text-white/50">Base MSRP Price</span>
                <span className="text-white">${vehiclePrice.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-white/10">
                <span className="text-white/50">Down Payment ({downPaymentPercent}%)</span>
                <span className="text-blue-400 font-bold">-${downPaymentAmount.toLocaleString()}</span>
              </div>
              {tradeInValue > 0 && (
                <div className="flex justify-between py-1 border-b border-white/10">
                  <span className="text-white/50">Trade-in Allowance</span>
                  <span className="text-emerald-400 font-bold">-${tradeInValue.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between py-1 border-b border-white/10">
                <span className="text-white/50">Net Amount Financed</span>
                <span className="text-white font-bold">${netLoanAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-white/10">
                <span className="text-white/50">Total Interest Payable</span>
                <span className="text-amber-300 font-bold">${totalInterest.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1 font-bold text-sm">
                <span className="text-white">Total Estimated Cost</span>
                <span className="text-blue-400">${totalPayable.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setPreApprovalConfirmed(true)}
            className="w-full py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-blue-600/30 transition transform hover:scale-[1.02] active:scale-[0.98]"
          >
            Apply for Instant BMW Pre-Approval
          </button>
        </div>
      </div>

      {/* Pre-Approval Confirmation Modal */}
      {preApprovalConfirmed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-2xl p-4">
          <div className="bg-slate-950 border border-white/15 rounded-3xl p-6 md:p-8 max-w-md w-full text-center space-y-6 shadow-2xl relative animate-scale-up">
            <div className="w-16 h-16 rounded-full bg-blue-600/20 text-blue-400 flex items-center justify-center text-3xl mx-auto border border-blue-400/40">
              ✓
            </div>
            <div className="space-y-2">
              <span className="text-[10px] font-mono font-bold text-blue-400 uppercase tracking-widest">
                PRE-APPROVAL APPROVED
              </span>
              <h3 className="text-xl font-black text-white">BMW Financial Certificate Issued</h3>
              <p className="text-xs text-white/70 leading-relaxed">
                Congratulations! You are pre-approved for up to <span className="text-white font-bold">${netLoanAmount.toLocaleString()}</span> at an estimated monthly rate of <span className="text-blue-400 font-bold">${calculatedMonthlyEmi}/mo</span>.
              </p>
            </div>

            <div className="bg-white/5 p-4 rounded-2xl border border-white/10 text-xs font-mono text-left space-y-1">
              <span className="text-[10px] text-white/40 uppercase block">Certificate Code</span>
              <span className="font-bold text-blue-400 text-sm">BMW-FIN-2026-X892</span>
              <span className="text-[10px] text-white/50 block pt-1">Valid for 30 Days at any Authorized BMW Experience Center.</span>
            </div>

            <button
              onClick={() => setPreApprovalConfirmed(false)}
              className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs uppercase tracking-wider transition"
            >
              Done & Save Certificate
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
