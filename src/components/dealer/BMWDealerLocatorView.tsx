import React, { useState } from "react";

interface Dealer {
  id: string;
  name: string;
  city: string;
  country: string;
  address: string;
  phone: string;
  email: string;
  hours: string;
  image: string;
  features: string[];
  lat: number;
  lng: number;
}

export const BMWDealerLocatorView: React.FC = () => {
  const DEALERS: Dealer[] = [
    {
      id: "dealer-munich",
      name: "BMW Welt & Headquarters",
      city: "Munich",
      country: "Germany",
      address: "Am Olympiapark 1, 80809 München",
      phone: "+49 89 1250 16001",
      email: "concierge.munich@bmw-welt.com",
      hours: "Mon - Sat: 08:00 - 20:00 • Sun: 10:00 - 18:00",
      image: "https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?auto=format&fit=crop&w=1200&q=80",
      features: ["VIP Welt Delivery Lounge", "M Motorsport Track Simulator", "Bespoke Individual Studio", "DC Fast Charging Hub"],
      lat: 48.1769,
      lng: 11.5592,
    },
    {
      id: "dealer-ny",
      name: "BMW Experience Center Fifth Avenue",
      city: "New York",
      country: "USA",
      address: "555 5th Ave, New York, NY 10017",
      phone: "+1 (212) 555-0199",
      email: "sales@bmw-fifthave.com",
      hours: "Mon - Sat: 09:00 - 21:00 • Sun: 11:00 - 19:00",
      image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=80",
      features: ["360° VR Configurator Pods", "Executive Lounge & Espresso Bar", "M Performance Parts Showroom"],
      lat: 40.7554,
      lng: -73.9786,
    },
    {
      id: "dealer-tokyo",
      name: "BMW Group Tokyo Bay",
      city: "Tokyo",
      country: "Japan",
      address: "2-2-15 Aomi, Koto-ku, Tokyo 135-0064",
      phone: "+81 3-3599-3666",
      email: "info@bmw-tokyobay.jp",
      hours: "Daily: 10:00 - 19:00",
      image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
      features: ["Dedicated Test Drive Track", "BMW i Charging Hub", "Certified Master Technician Service Center"],
      lat: 35.6195,
      lng: 139.7788,
    },
    {
      id: "dealer-london",
      name: "BMW Park Lane Flagship",
      city: "London",
      country: "United Kingdom",
      address: "70 Park Ln, Mayfair, London W1K 7TT",
      phone: "+44 20 7495 9595",
      email: "concierge@bmw-parklane.co.uk",
      hours: "Mon - Sat: 08:30 - 18:30",
      image: "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=1200&q=80",
      features: ["BMW Individual Atelier", "High-Voltage Battery Service Bay", "Private VIP Consultation Rooms"],
      lat: 51.5095,
      lng: -0.1555,
    },
  ];

  const [searchCity, setSearchCity] = useState<string>("");
  const [selectedDealer, setSelectedDealer] = useState<Dealer>(DEALERS[0]);
  const [bookingConfirmed, setBookingConfirmed] = useState<boolean>(false);
  const [bookingDate, setBookingDate] = useState<string>("2026-08-10");
  const [bookingTime, setBookingTime] = useState<string>("14:00 PM");

  const filteredDealers = DEALERS.filter(
    (d) =>
      d.city.toLowerCase().includes(searchCity.toLowerCase()) ||
      d.name.toLowerCase().includes(searchCity.toLowerCase()) ||
      d.country.toLowerCase().includes(searchCity.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="relative rounded-3xl p-8 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border border-white/10 shadow-2xl overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 font-mono text-[10px] uppercase font-bold tracking-widest">
            ★ GLOBAL AUTHORIZED EXPERIENCE CENTERS
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-white uppercase tracking-tight">
            BMW Dealer & Test Drive Locator
          </h1>
          <p className="text-xs text-white/60 max-w-xl">
            Locate authorized BMW dealerships, schedule exclusive VIP test drives, and access certified Master Technician service bays.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Dealer Search & Cards List */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white/5 border border-white/10 p-4 rounded-2xl backdrop-blur-xl space-y-2">
            <label className="block text-xs font-bold text-white uppercase tracking-wider">Find Dealership</label>
            <input
              type="text"
              placeholder="Search by city (e.g. Munich, Tokyo, London, New York)..."
              value={searchCity}
              onChange={(e) => setSearchCity(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-blue-400 font-bold"
            />
          </div>

          <div className="space-y-3 max-h-[550px] overflow-y-auto pr-1 scrollbar-none">
            {filteredDealers.map((dealer) => (
              <div
                key={dealer.id}
                onClick={() => setSelectedDealer(dealer)}
                className={`p-5 rounded-3xl border transition cursor-pointer space-y-3 ${
                  selectedDealer.id === dealer.id
                    ? "bg-blue-600/20 border-blue-400 shadow-xl shadow-blue-600/10"
                    : "bg-white/5 border-white/10 hover:border-white/20 hover:bg-white/10"
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-mono text-blue-400 font-bold uppercase">{dealer.city}, {dealer.country}</span>
                    <h3 className="text-base font-bold text-white">{dealer.name}</h3>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[9px] font-mono font-bold border border-emerald-500/30">
                    Open Now
                  </span>
                </div>

                <p className="text-xs text-white/60 font-mono">{dealer.address}</p>

                <div className="flex flex-wrap gap-1">
                  {dealer.features.slice(0, 2).map((f) => (
                    <span key={f} className="px-2 py-0.5 rounded bg-white/5 text-[9px] font-mono text-white/70">
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Selected Dealer Details & Map Visualizer */}
        <div className="lg:col-span-7 bg-white/5 backdrop-blur-2xl border border-white/10 p-6 md:p-8 rounded-3xl space-y-6 shadow-2xl flex flex-col justify-between">
          <div className="space-y-6">
            <div className="relative h-64 rounded-2xl overflow-hidden border border-white/10 bg-slate-950">
              <img
                src={selectedDealer.image}
                alt={selectedDealer.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
                <div>
                  <span className="text-[10px] font-mono text-blue-400 font-bold uppercase">{selectedDealer.country}</span>
                  <h2 className="text-2xl font-black text-white">{selectedDealer.name}</h2>
                </div>

                <span className="px-3 py-1 bg-black/70 backdrop-blur-md rounded-full text-xs font-mono text-blue-300 font-bold border border-blue-400/30">
                  📍 GPS: {selectedDealer.lat}° N, {selectedDealer.lng}° E
                </span>
              </div>
            </div>

            {/* Details Specs Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
              <div className="bg-black/40 p-4 rounded-2xl border border-white/10 space-y-1">
                <span className="text-white/40 block uppercase text-[10px]">Operating Hours</span>
                <span className="text-white font-bold">{selectedDealer.hours}</span>
              </div>

              <div className="bg-black/40 p-4 rounded-2xl border border-white/10 space-y-1">
                <span className="text-white/40 block uppercase text-[10px]">Direct Contact</span>
                <span className="text-blue-400 font-bold block">{selectedDealer.phone}</span>
                <span className="text-white/60 text-[11px] block">{selectedDealer.email}</span>
              </div>
            </div>

            {/* Key Pavilion Features */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-white uppercase tracking-wider block">Pavilion Features & Services</span>
              <div className="grid grid-cols-2 gap-2">
                {selectedDealer.features.map((feature) => (
                  <div key={feature} className="flex items-center space-x-2 bg-black/30 p-2.5 rounded-xl border border-white/10 text-xs text-white/80 font-mono">
                    <span className="text-blue-400">✓</span>
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Date & Time Picker */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-white/70 uppercase mb-1">Appointment Date</label>
                <input
                  type="date"
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-blue-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-white/70 uppercase mb-1">Time Slot</label>
                <select
                  value={bookingTime}
                  onChange={(e) => setBookingTime(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-blue-400"
                >
                  <option value="10:00 AM" className="bg-slate-900">10:00 AM</option>
                  <option value="12:00 PM" className="bg-slate-900">12:00 PM</option>
                  <option value="14:00 PM" className="bg-slate-900">14:00 PM</option>
                  <option value="16:00 PM" className="bg-slate-900">16:00 PM</option>
                </select>
              </div>
            </div>
          </div>

          <button
            onClick={() => setBookingConfirmed(true)}
            className="w-full py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-blue-600/30 transition transform hover:scale-[1.02] active:scale-[0.98] mt-4"
          >
            Confirm VIP Test Drive Appointment
          </button>
        </div>
      </div>

      {/* Booking Confirmation Dialog */}
      {bookingConfirmed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-2xl p-4">
          <div className="bg-slate-950 border border-white/15 rounded-3xl p-6 md:p-8 max-w-md w-full text-center space-y-6 shadow-2xl relative animate-scale-up">
            <div className="w-16 h-16 rounded-full bg-blue-600/20 text-blue-400 flex items-center justify-center text-3xl mx-auto border border-blue-400/40">
              📅
            </div>
            <div className="space-y-2">
              <span className="text-[10px] font-mono font-bold text-blue-400 uppercase tracking-widest">
                TEST DRIVE CONFIRMED
              </span>
              <h3 className="text-xl font-black text-white">{selectedDealer.name}</h3>
              <p className="text-xs text-white/70 leading-relaxed">
                Your VIP test drive session is scheduled for <span className="text-white font-bold">{bookingDate}</span> at <span className="text-blue-400 font-bold">{bookingTime}</span>.
              </p>
            </div>

            <div className="bg-white/5 p-4 rounded-2xl border border-white/10 text-xs font-mono text-left space-y-1">
              <span className="text-[10px] text-white/40 uppercase block">Digital Pass QR Code</span>
              <span className="font-bold text-blue-400 text-sm">QR-BMW-TD-2026-X9</span>
              <span className="text-[10px] text-white/50 block pt-1">Present this QR code at the reception desk for instant VIP lounge access.</span>
            </div>

            <button
              onClick={() => setBookingConfirmed(false)}
              className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs uppercase tracking-wider transition"
            >
              Close & Add to Calendar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
