import React, { useState } from "react";
import { BMW_LIFESTYLE_PRODUCTS, BMWLifestyleProduct } from "../../data/lifestyleData";
import { UserProfile, Order } from "../../types";

interface BMWLifestyleStoreProps {
  userProfile?: UserProfile;
  onUpdateProfile?: (updated: Partial<UserProfile>) => void;
  onAddOrder?: (order: Order) => void;
}

interface CartItem {
  product: BMWLifestyleProduct;
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
  isGiftWrapped?: boolean;
  giftMessage?: string;
}

export const BMWLifestyleStore: React.FC<BMWLifestyleStoreProps> = ({
  userProfile,
  onUpdateProfile,
  onAddOrder,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("All Collections");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc" | "rating">("featured");

  // Cart & Modal State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [quickViewProduct, setQuickViewProduct] = useState<BMWLifestyleProduct | null>(null);

  // Quick View customization options
  const [selectedSize, setSelectedSize] = useState<string>("M");
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [includeGiftWrap, setIncludeGiftWrap] = useState<boolean>(false);
  const [giftNote, setGiftNote] = useState<string>("");

  // Notification Toast & Order Confirmation
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [orderConfirmation, setOrderConfirmation] = useState<{
    orderId: string;
    totalAmount: number;
    shippingAddress: string;
    deliveryDate: string;
  } | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const categories = [
    "All Collections",
    "Apparel",
    "Timepieces & Leather",
    "Accessories",
    "Gifts & Collectibles",
    "Motorsport Collection",
  ];

  // Filtering and Sorting
  const filteredProducts = BMW_LIFESTYLE_PRODUCTS.filter((item) => {
    const matchesCategory =
      selectedCategory === "All Collections" || item.category === selectedCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  }).sort((a, b) => {
    if (sortBy === "price-asc") return a.price - b.price;
    if (sortBy === "price-desc") return b.price - a.price;
    if (sortBy === "rating") return b.rating - a.rating;
    return (b.isBestseller ? 1 : 0) - (a.isBestseller ? 1 : 0);
  });

  // Cart Management
  const handleAddToCart = (
    product: BMWLifestyleProduct,
    size?: string,
    color?: string,
    giftWrapped?: boolean,
    note?: string
  ) => {
    const colorVal = color || (product.colors && product.colors[0] ? product.colors[0].name : undefined);
    const sizeVal = size || (product.sizes ? product.sizes[1] || product.sizes[0] : undefined);

    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (ci) => ci.product.id === product.id && ci.selectedSize === sizeVal && ci.selectedColor === colorVal
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += 1;
        return updated;
      }
      return [
        ...prev,
        {
          product,
          quantity: 1,
          selectedSize: sizeVal,
          selectedColor: colorVal,
          isGiftWrapped: giftWrapped || false,
          giftMessage: note || "",
        },
      ];
    });

    showToast(`🛍️ Added "${product.name}" to cart!`);
    if (quickViewProduct) {
      setQuickViewProduct(null);
    }
  };

  const handleUpdateQuantity = (index: number, newQty: number) => {
    if (newQty <= 0) {
      setCart((prev) => prev.filter((_, i) => i !== index));
    } else {
      setCart((prev) => {
        const updated = [...prev];
        updated[index].quantity = newQty;
        return updated;
      });
    }
  };

  const subtotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity + (item.isGiftWrapped ? 15 : 0),
    0
  );
  const totalItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Checkout Handler
  const handleCheckout = () => {
    if (cart.length === 0) return;

    const orderId = `BMW-LIFE-${Math.floor(100000 + Math.random() * 900000)}`;
    const finalAmount = subtotal;

    // Create Order Record if callback available
    if (onAddOrder) {
      onAddOrder({
        id: orderId,
        vehicleName: `BMW Lifestyle Collection (${cart.length} Items)`,
        configSummary: cart.map((c) => `${c.product.name} (x${c.quantity})`).join(", "),
        totalPrice: finalAmount,
        depositPaid: finalAmount,
        orderDate: new Date().toISOString().split("T")[0],
        status: "In Production",
        trackingNumber: `TRK-BMW-${Math.floor(10000 + Math.random() * 90000)}`,
        estimatedDeliveryDate: "3 Days Express Air",
        invoiceUrl: "#",
      });
    }

    // Award Reward Points
    if (userProfile && onUpdateProfile) {
      const earnedPoints = Math.floor(finalAmount * 0.1);
      onUpdateProfile({
        rewardPoints: userProfile.rewardPoints + earnedPoints,
      });
    }

    setOrderConfirmation({
      orderId,
      totalAmount: finalAmount,
      shippingAddress: "9600 Wilshire Blvd, Beverly Hills, CA 90212 (Primary BMW VIP Residence)",
      deliveryDate: "3 Business Days (Express Priority Air)",
    });

    setCart([]);
    setIsCartOpen(false);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-5 py-3 rounded-2xl shadow-2xl border border-blue-300/40 text-xs font-bold font-mono animate-bounce flex items-center space-x-2">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Hero Banner */}
      <div className="relative rounded-3xl p-8 md:p-12 bg-gradient-to-r from-slate-950 via-[#0a122c] to-slate-950 border border-white/10 shadow-2xl overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-purple-600/15 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/40 text-blue-300 font-mono text-[10px] uppercase font-black tracking-widest">
              <span>👑 OFFICIAL BMW LIFESTYLE BOUTIQUE</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-black text-white uppercase tracking-tight leading-tight">
              Curated Luxury Apparel & Heritage Gifts
            </h1>
            <p className="text-xs md:text-sm text-white/70 leading-relaxed">
              Explore authentic BMW M Motorsport racing gear, Swiss chronograph timepieces, Bavarian leathercraft, and collector items crafted with precision.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2 font-mono text-xs text-cyan-300 font-bold">
              <span className="flex items-center space-x-1">
                <span>✈️</span>
                <span>Worldwide Express Air Delivery</span>
              </span>
              <span className="text-white/30">•</span>
              <span className="flex items-center space-x-1">
                <span>🎁</span>
                <span>BMW Welt Complimentary Gift Packaging</span>
              </span>
            </div>
          </div>

          {/* Cart Button Widget */}
          <div className="bg-black/40 border border-white/10 p-5 rounded-3xl backdrop-blur-xl space-y-3 text-center min-w-[200px]">
            <span className="block text-[10px] font-mono text-white/50 uppercase">Shopping Bag</span>
            <div className="text-2xl font-black text-white font-mono">${subtotal.toLocaleString()}</div>
            <button
              onClick={() => setIsCartOpen(true)}
              className="w-full py-3 px-5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-blue-600/30 transition flex items-center justify-center space-x-2"
            >
              <span>🛒 View Bag</span>
              <span className="bg-white/20 px-2 py-0.5 rounded-full text-[10px] font-mono">
                {totalItemsCount}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter, Search & Sorting Header */}
      <div className="bg-white/5 border border-white/10 p-4 rounded-3xl backdrop-blur-xl flex flex-col lg:flex-row justify-between items-center gap-4">
        {/* Categories Tab Pill Bar */}
        <div className="flex space-x-2 overflow-x-auto w-full lg:w-auto pb-2 lg:pb-0 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition border ${
                selectedCategory === cat
                  ? "bg-blue-600 border-blue-400 text-white shadow-lg shadow-blue-600/30"
                  : "bg-black/30 text-white/60 hover:text-white border-white/10 hover:bg-white/5"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search & Sorting Controls */}
        <div className="flex items-center space-x-3 w-full lg:w-auto">
          {/* Search Field */}
          <div className="relative flex-1 lg:w-64">
            <input
              type="text"
              placeholder="Search jacket, watch, bag..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl bg-black/50 border border-white/10 text-xs text-white focus:outline-none focus:border-blue-400 font-mono"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-2.5 text-white/50 hover:text-white text-xs font-bold"
              >
                ✕
              </button>
            )}
          </div>

          {/* Sort Dropdown */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3.5 py-2.5 rounded-2xl bg-black/50 border border-white/10 text-xs text-white/80 focus:outline-none focus:border-blue-400 font-mono cursor-pointer"
          >
            <option value="featured">Featured & Bestsellers</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest Customer Rating</option>
          </select>
        </div>
      </div>

      {/* Product Catalog Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredProducts.map((product) => (
          <div
            key={product.id}
            className="bg-white/5 backdrop-blur-2xl border border-white/10 hover:border-blue-400/50 rounded-3xl p-5 space-y-4 flex flex-col justify-between group transition-all duration-300 hover:shadow-2xl hover:shadow-blue-600/10"
          >
            <div className="space-y-3">
              {/* Image Container with Badges */}
              <div className="relative h-56 rounded-2xl overflow-hidden border border-white/10 bg-slate-950 group">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute top-3 left-3 flex flex-col gap-1">
                  {product.isBestseller && (
                    <span className="bg-amber-500 text-slate-950 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase font-mono shadow-md">
                      ★ Bestseller
                    </span>
                  )}
                  {product.isNewArrival && (
                    <span className="bg-emerald-500 text-slate-950 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase font-mono shadow-md">
                      NEW Arrival
                    </span>
                  )}
                </div>

                <span className="absolute bottom-3 left-3 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-full text-[9px] font-bold text-cyan-300 font-mono border border-white/10">
                  {product.category}
                </span>

                {/* Quick View Button overlay */}
                <button
                  onClick={() => {
                    setQuickViewProduct(product);
                    setSelectedSize(product.sizes ? product.sizes[1] || product.sizes[0] : "M");
                    setSelectedColor(product.colors && product.colors[0] ? product.colors[0].name : "");
                  }}
                  className="absolute inset-x-4 bottom-3 opacity-0 group-hover:opacity-100 transition duration-300 py-2 rounded-xl bg-blue-600/90 hover:bg-blue-600 text-white text-xs font-bold shadow-lg backdrop-blur-md"
                >
                  🔍 Quick View & Customize
                </button>
              </div>

              {/* Product Info */}
              <div>
                <div className="flex justify-between items-center text-xs font-mono mb-1">
                  <span className="text-white/40">SKU: {product.sku}</span>
                  <span className="text-amber-400 font-bold flex items-center space-x-1">
                    <span>★</span>
                    <span>{product.rating}</span>
                    <span className="text-white/40">({product.reviewsCount})</span>
                  </span>
                </div>
                <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition line-clamp-1">
                  {product.name}
                </h3>
                <p className="text-xs text-white/60 line-clamp-2 mt-1">{product.description}</p>
              </div>

              {/* Color Swatches if available */}
              {product.colors && product.colors.length > 0 && (
                <div className="flex items-center space-x-1.5 pt-1">
                  <span className="text-[10px] font-mono text-white/40 mr-1">Colors:</span>
                  {product.colors.map((c) => (
                    <div
                      key={c.name}
                      title={c.name}
                      className="w-3.5 h-3.5 rounded-full border border-white/30"
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Price & Action Row */}
            <div className="pt-4 border-t border-white/10 flex items-center justify-between">
              <div>
                <span className="block text-[9px] font-mono text-white/40 uppercase">MSRP</span>
                <div className="flex items-center space-x-2">
                  <span className="text-lg font-black text-white font-mono">${product.price.toLocaleString()}</span>
                  {product.originalPrice && (
                    <span className="text-xs text-white/40 line-through font-mono">
                      ${product.originalPrice.toLocaleString()}
                    </span>
                  )}
                </div>
              </div>

              <button
                onClick={() => handleAddToCart(product)}
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs uppercase shadow-md shadow-blue-600/30 transition transform hover:scale-[1.02]"
              >
                Add to Bag
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Quick View & Customization Modal */}
      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-2xl p-4 overflow-y-auto">
          <div className="bg-slate-950 border border-white/20 rounded-3xl p-6 md:p-8 max-w-2xl w-full space-y-6 shadow-2xl relative my-8">
            <button
              onClick={() => setQuickViewProduct(null)}
              className="absolute top-6 right-6 text-white/50 hover:text-white text-lg font-bold w-8 h-8 rounded-full bg-white/10 flex items-center justify-center"
            >
              ✕
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Product Image */}
              <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-slate-900 h-64 md:h-full">
                <img
                  src={quickViewProduct.image}
                  alt={quickViewProduct.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Details & Options */}
              <div className="space-y-4">
                <div>
                  <span className="px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-300 font-mono text-[10px] uppercase font-bold">
                    {quickViewProduct.category}
                  </span>
                  <h2 className="text-xl font-black text-white mt-2">{quickViewProduct.name}</h2>
                  <div className="text-xl font-black text-cyan-300 font-mono mt-1">
                    ${quickViewProduct.price.toLocaleString()}
                  </div>
                </div>

                <p className="text-xs text-white/70 leading-relaxed">{quickViewProduct.description}</p>

                {/* Size Selector if Apparel */}
                {quickViewProduct.sizes && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-white/80 block">Select Apparel Size:</label>
                    <div className="flex space-x-2">
                      {quickViewProduct.sizes.map((s) => (
                        <button
                          key={s}
                          onClick={() => setSelectedSize(s)}
                          className={`w-9 h-9 rounded-xl font-mono text-xs font-bold border transition ${
                            selectedSize === s
                              ? "bg-blue-600 border-blue-400 text-white"
                              : "bg-white/5 border-white/10 text-white/60 hover:text-white"
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Color Selector */}
                {quickViewProduct.colors && quickViewProduct.colors.length > 0 && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-white/80 block">Select Color Finish:</label>
                    <div className="flex space-x-2">
                      {quickViewProduct.colors.map((c) => (
                        <button
                          key={c.name}
                          onClick={() => setSelectedColor(c.name)}
                          className={`px-3 py-1.5 rounded-xl font-mono text-xs font-bold border flex items-center space-x-2 transition ${
                            selectedColor === c.name
                              ? "bg-blue-600 border-blue-400 text-white"
                              : "bg-white/5 border-white/10 text-white/60 hover:text-white"
                          }`}
                        >
                          <span className="w-3 h-3 rounded-full border border-white/30" style={{ backgroundColor: c.hex }} />
                          <span>{c.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Gift Wrap Option */}
                <div className="bg-white/5 border border-white/10 p-3 rounded-2xl space-y-2">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeGiftWrap}
                      onChange={(e) => setIncludeGiftWrap(e.target.checked)}
                      className="rounded accent-blue-600"
                    />
                    <span className="text-xs font-bold text-white">🎁 Include BMW Welt Gift Packaging (+$15)</span>
                  </label>
                  {includeGiftWrap && (
                    <input
                      type="text"
                      placeholder="Add personalized gift note message..."
                      value={giftNote}
                      onChange={(e) => setGiftNote(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-blue-400"
                    />
                  )}
                </div>

                {/* Features list */}
                <div className="space-y-1 font-mono text-[11px] text-white/70">
                  <span className="font-bold text-white block">Key Specifications:</span>
                  <ul className="list-disc list-inside space-y-0.5">
                    {quickViewProduct.features.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>

                {/* Add to Bag Button */}
                <button
                  onClick={() =>
                    handleAddToCart(
                      quickViewProduct,
                      selectedSize,
                      selectedColor,
                      includeGiftWrap,
                      giftNote
                    )
                  }
                  className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-blue-600/30 transition"
                >
                  Confirm & Add to Bag (${(quickViewProduct.price + (includeGiftWrap ? 15 : 0)).toLocaleString()})
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Shopping Bag & Express Checkout Drawer Modal */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-2xl p-4 overflow-y-auto">
          <div className="bg-slate-950 border border-white/20 rounded-3xl p-6 md:p-8 max-w-lg w-full space-y-6 shadow-2xl relative">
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
                <h3 className="text-lg font-black text-white uppercase tracking-wider">Your BMW Lifestyle Bag</h3>
                <p className="text-xs text-white/60">{cart.length} unique items in shopping cart</p>
              </div>
            </div>

            {cart.length === 0 ? (
              <div className="py-12 text-center space-y-3">
                <span className="text-4xl block">🛍️</span>
                <p className="text-white/60 text-xs">Your lifestyle shopping bag is empty.</p>
                <p className="text-[11px] text-white/40">Browse our luxury apparel, watches, and heritage collectibles above.</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
                {cart.map((item, idx) => (
                  <div
                    key={`${item.product.id}-${idx}`}
                    className="flex justify-between items-center bg-white/5 p-3 rounded-2xl border border-white/10"
                  >
                    <div className="flex items-center space-x-3">
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="w-12 h-12 object-cover rounded-xl border border-white/10"
                      />
                      <div>
                        <h4 className="text-xs font-bold text-white">{item.product.name}</h4>
                        <div className="text-[10px] font-mono text-white/50 space-x-2">
                          {item.selectedSize && <span>Size: {item.selectedSize}</span>}
                          {item.selectedColor && <span>Color: {item.selectedColor}</span>}
                          {item.isGiftWrapped && <span className="text-amber-300">🎁 Gift Wrapped</span>}
                        </div>
                        <span className="text-[10px] font-mono text-cyan-300 font-bold">
                          ${item.product.price.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleUpdateQuantity(idx, item.quantity - 1)}
                        className="w-6 h-6 rounded-lg bg-white/10 hover:bg-white/20 text-white font-mono text-xs"
                      >
                        -
                      </button>
                      <span className="text-xs font-mono font-bold text-white px-1">{item.quantity}</span>
                      <button
                        onClick={() => handleUpdateQuantity(idx, item.quantity + 1)}
                        className="w-6 h-6 rounded-lg bg-white/10 hover:bg-white/20 text-white font-mono text-xs"
                      >
                        +
                      </button>
                      <button
                        onClick={() => handleUpdateQuantity(idx, 0)}
                        className="text-rose-400 hover:text-rose-300 text-xs font-bold ml-2"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {cart.length > 0 && (
              <div className="space-y-4 border-t border-white/10 pt-4 font-mono">
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-white/60">
                    <span>Subtotal Items</span>
                    <span>${subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-white/60">
                    <span>Express Priority Air Shipping</span>
                    <span className="text-emerald-400 font-bold">FREE (BMW VIP)</span>
                  </div>
                  <div className="flex justify-between text-white font-bold text-base pt-2 border-t border-white/10">
                    <span>Total Amount</span>
                    <span className="text-cyan-300">${subtotal.toLocaleString()}</span>
                  </div>
                </div>

                <button
                  onClick={handleCheckout}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-blue-600/30 transition"
                >
                  ⚡ Complete Instant BMW Express Checkout
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Order Confirmation Receipt Modal */}
      {orderConfirmation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-2xl p-4">
          <div className="bg-slate-950 border border-emerald-400/40 rounded-3xl p-6 md:p-8 max-w-md w-full space-y-6 shadow-2xl relative text-center">
            <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center text-3xl text-emerald-400 animate-bounce">
              ✓
            </div>

            <div className="space-y-2">
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 font-mono text-[10px] uppercase font-bold">
                ORDER CONFIRMED & DISPATCHED
              </span>
              <h3 className="text-2xl font-black text-white uppercase tracking-tight">
                Thank You for Your Order
              </h3>
              <p className="text-xs text-white/70">
                Your luxury BMW Lifestyle items have been processed for priority shipment.
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 p-4 rounded-2xl space-y-2 font-mono text-xs text-left">
              <div className="flex justify-between text-white/60">
                <span>Order Reference:</span>
                <span className="text-white font-bold">{orderConfirmation.orderId}</span>
              </div>
              <div className="flex justify-between text-white/60">
                <span>Total Amount Paid:</span>
                <span className="text-cyan-300 font-bold">${orderConfirmation.totalAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-white/60">
                <span>Est. Delivery Window:</span>
                <span className="text-emerald-400 font-bold">{orderConfirmation.deliveryDate}</span>
              </div>
              <div className="text-[10px] text-white/40 pt-2 border-t border-white/10">
                Shipping to: {orderConfirmation.shippingAddress}
              </div>
            </div>

            <button
              onClick={() => setOrderConfirmation(null)}
              className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs uppercase shadow-lg shadow-blue-600/30 transition"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
