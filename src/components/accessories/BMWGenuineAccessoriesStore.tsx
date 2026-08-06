import React, { useState } from "react";
import { GENUINE_BMW_ACCESSORIES } from "../../data/bmwVehicles";
import { BMWGenuineAccessory } from "../../types";

export const BMWGenuineAccessoriesStore: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [cart, setCart] = useState<{ accessory: BMWGenuineAccessory; quantity: number }[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [orderConfirmedMessage, setOrderConfirmedMessage] = useState<string | null>(null);

  const categories = ["All", "Performance", "Exterior", "Interior", "Wheels & Tyres", "Care & Lifestyle"];

  const filteredAccessories = GENUINE_BMW_ACCESSORIES.filter((item) => {

    const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
    const matchesSearch =
      item.partName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.partNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const addToCart = (accessory: BMWGenuineAccessory) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.accessory.id === accessory.id);
      if (existing) {
        return prev.map((item) =>
          item.accessory.id === accessory.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { accessory, quantity: 1 }];
    });
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.accessory.id !== id));
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.accessory.price * item.quantity, 0);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    setOrderConfirmedMessage(`Order confirmed! Invoice & installation schedule sent for $${cartTotal.toLocaleString()}.`);
    setCart([]);
    setIsCartOpen(false);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="relative rounded-3xl p-8 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border border-white/10 shadow-2xl overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 font-mono text-[10px] uppercase font-bold tracking-widest">
              ★ OFFICIAL BMW PARTS & ACCESSORIES
            </div>
            <h1 className="text-3xl md:text-5xl font-black text-white uppercase tracking-tight">
              BMW Genuine Accessories
            </h1>
            <p className="text-xs text-white/60 max-w-xl">
              Engineered to match your BMW's exact factory specifications with 2-Year BMW International Warranty.
            </p>
          </div>

          <button
            onClick={() => setIsCartOpen(true)}
            className="px-5 py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs uppercase shadow-lg shadow-blue-600/30 transition flex items-center space-x-2"
          >
            <span>🛒 Accessory Cart</span>
            <span className="bg-white/20 px-2 py-0.5 rounded-full text-[11px] font-mono">
              {cart.reduce((sum, item) => sum + item.quantity, 0)}
            </span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white/5 border border-white/10 p-4 rounded-2xl backdrop-blur-xl flex flex-col md:flex-row justify-between items-center gap-4">
        {/* Category Pills */}
        <div className="flex space-x-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition border ${
                selectedCategory === cat
                  ? "bg-blue-600 border-blue-400 text-white shadow-md shadow-blue-600/30"
                  : "bg-black/30 text-white/60 hover:text-white border-white/10"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <div className="w-full md:w-72">
          <input
            type="text"
            placeholder="Search part name, part #..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-blue-400"
          />
        </div>
      </div>

      {/* Accessories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredAccessories.map((item) => (
          <div
            key={item.id}
            className="bg-white/5 backdrop-blur-2xl border border-white/10 hover:border-blue-500/50 rounded-3xl p-5 space-y-4 flex flex-col justify-between group transition-all shadow-xl"
          >
            <div className="space-y-3">
              <div className="relative h-44 rounded-2xl overflow-hidden border border-white/10 bg-slate-950">
                <img
                  src={item.image}
                  alt={item.partName}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute top-3 left-3 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-full text-[9px] font-bold text-blue-400 font-mono border border-blue-500/30">
                  {item.category}
                </span>
                <span className="absolute top-3 right-3 bg-blue-600/90 text-white px-2 py-0.5 rounded text-[9px] font-mono font-bold">
                  {item.availability}
                </span>
              </div>

              <div>
                <span className="text-[10px] font-mono text-white/40 block">P/N: {item.partNumber}</span>
                <h3 className="text-base font-bold text-white group-hover:text-blue-400 transition">
                  {item.partName}
                </h3>
                <p className="text-xs text-white/60 line-clamp-2 mt-1">{item.description}</p>
              </div>

              {/* Compatible Models Tags */}
              <div className="flex flex-wrap gap-1 pt-1">
                {item.compatibleModels.map((model) => (
                  <span
                    key={model}
                    className="px-2 py-0.5 rounded bg-white/5 text-[9px] font-mono text-white/70 border border-white/10"
                  >
                    {model}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex justify-between items-center">
              <div>
                <span className="block text-[9px] text-white/40 uppercase">BMW Retail Price</span>
                <span className="text-base font-extrabold text-white font-mono">${item.price.toLocaleString()}</span>
              </div>

              <button
                onClick={() => addToCart(item)}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase shadow-md shadow-blue-600/30 transition"
              >
                Add to Order
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Cart Drawer Modal */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-2xl p-4 overflow-y-auto">
          <div className="bg-slate-950 border border-white/15 rounded-3xl p-6 md:p-8 max-w-lg w-full space-y-6 shadow-2xl relative">
            <button
              onClick={() => setIsCartOpen(false)}
              className="absolute top-6 right-6 text-white/50 hover:text-white text-lg font-bold"
            >
              ✕
            </button>

            <div className="flex items-center space-x-3 border-b border-white/10 pb-4">
              <div className="w-10 h-10 rounded-2xl bg-blue-600/20 border border-blue-400/40 flex items-center justify-center text-xl text-blue-400">
                🛒
              </div>
              <div>
                <h3 className="text-lg font-black text-white uppercase tracking-wider">Your BMW Accessories Order</h3>
                <p className="text-xs text-white/60">{cart.length} unique items selected</p>
              </div>
            </div>

            {cart.length === 0 ? (
              <div className="py-12 text-center text-white/50 text-xs">
                Your accessories cart is empty. Select genuine BMW items to add to your order.
              </div>
            ) : (
              <div className="space-y-4 max-h-60 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div
                    key={item.accessory.id}
                    className="flex justify-between items-center bg-white/5 p-3 rounded-2xl border border-white/10"
                  >
                    <div className="flex items-center space-x-3">
                      <img
                        src={item.accessory.image}
                        alt={item.accessory.partName}
                        className="w-12 h-12 object-cover rounded-xl border border-white/10"
                      />
                      <div>
                        <h4 className="text-xs font-bold text-white">{item.accessory.partName}</h4>
                        <span className="text-[10px] font-mono text-white/50">
                          Qty: {item.quantity} × ${item.accessory.price.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3">
                      <span className="text-xs font-bold text-blue-400 font-mono">
                        ${(item.accessory.price * item.quantity).toLocaleString()}
                      </span>
                      <button
                        onClick={() => removeFromCart(item.accessory.id)}
                        className="text-rose-400 hover:text-rose-300 font-bold text-xs"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {cart.length > 0 && (
              <div className="space-y-4 border-t border-white/10 pt-4">
                <div className="flex justify-between items-center font-mono">
                  <span className="text-xs text-white/60">Subtotal</span>
                  <span className="text-lg font-black text-white">${cartTotal.toLocaleString()}</span>
                </div>

                <button
                  onClick={handleCheckout}
                  className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs uppercase shadow-lg shadow-blue-600/30 transition"
                >
                  Confirm & Schedule Installation
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Confirmation Toast */}
      {orderConfirmedMessage && (
        <div className="fixed bottom-10 right-10 z-50 bg-slate-900 border border-blue-400/60 shadow-2xl rounded-2xl p-4 max-w-md flex items-center space-x-3 text-xs text-white backdrop-blur-xl animate-fade-in">
          <div className="w-8 h-8 rounded-full bg-blue-600/20 text-blue-400 flex items-center justify-center font-bold text-base">
            ✓
          </div>
          <div className="flex-1">
            <p className="font-bold text-blue-400">Order Confirmed</p>
            <p className="text-white/80 text-[11px] mt-0.5">{orderConfirmedMessage}</p>
          </div>
          <button
            onClick={() => setOrderConfirmedMessage(null)}
            className="text-white/40 hover:text-white font-bold text-sm px-1"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
};
