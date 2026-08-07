export interface BMWLifestyleProduct {
  id: string;
  name: string;
  category: "Apparel" | "Timepieces & Leather" | "Accessories" | "Gifts & Collectibles" | "Motorsport Collection";
  price: number;
  originalPrice?: number;
  rating: number;
  reviewsCount: number;
  image: string;
  description: string;
  features: string[];
  sizes?: string[];
  colors?: { name: string; hex: string }[];
  sku: string;
  inStock: boolean;
  isBestseller?: boolean;
  isNewArrival?: boolean;
}

export const BMW_LIFESTYLE_PRODUCTS: BMWLifestyleProduct[] = [
  {
    id: "life-01",
    name: "BMW M Motorsport Team Padded Racing Jacket",
    category: "Apparel",
    price: 340,
    originalPrice: 390,
    rating: 4.9,
    reviewsCount: 128,
    image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80",
    description: "Official BMW M Motorsport team jacket built with weather-resistant recycled storm fabrics, ergonomic shoulder flex zones, and iconic M tri-color sleeve detailing.",
    features: [
      "Waterproof & Windproof Breathable Membrane (10,000mm)",
      "M Performance Tri-Color Silicone Arm Badge",
      "Thermal Insulation Pad with Recycled Fiber Padding",
      "Internal Waterproof Smartphone Pocket with Headphone Wire Feed"
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [
      { name: "M Carbon Black", hex: "#0f172a" },
      { name: "Alpine White", hex: "#f8fafc" },
      { name: "Marina Bay Blue", hex: "#0284c7" }
    ],
    sku: "BMW-8014-M321",
    inStock: true,
    isBestseller: true,
  },
  {
    id: "life-02",
    name: "BMW M Chronograph Automatic Timepiece",
    category: "Timepieces & Leather",
    price: 1250,
    originalPrice: 1400,
    rating: 5.0,
    reviewsCount: 84,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
    description: "Precision Swiss automatic chronograph featuring real carbon fiber dial face, tachymeter bezel, anti-reflective sapphire crystal, and transparent exhibition caseback.",
    features: [
      "Swiss ETA Caliber 7750 Automatic Movement (48h power reserve)",
      "Real Woven Carbon Fiber Dial with BMW M Logo sub-dials",
      "10 BAR (100 Meters) Water Resistance Rating",
      "Quick-Release Italian Perforated Calfskin Leather Strap"
    ],
    colors: [
      { name: "Gunmetal Slate", hex: "#334155" },
      { name: "Classic Chrome", hex: "#e2e8f0" }
    ],
    sku: "BMW-8026-CHRO",
    inStock: true,
    isBestseller: true,
  },
  {
    id: "life-03",
    name: "BMW Leather Heritage Weekender Duffle Bag",
    category: "Timepieces & Leather",
    price: 580,
    rating: 4.8,
    reviewsCount: 62,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
    description: "Handcrafted full-grain Bavarian Nappa leather travel duffle embossed with discreet BMW Heritage roundel and fitted with custom gunmetal hardware.",
    features: [
      "100% Full-Grain Vegetable Tanned Bavarian Nappa Leather",
      "Dedicated Padded 16-Inch MacBook/Laptop Sleeve",
      "Reinforced Base with Metal Protective Floor Studs",
      "Includes Detachable Padded Shoulder Strap & Luggage Tag"
    ],
    colors: [
      { name: "Chestnut Brown", hex: "#78350f" },
      { name: "Jet Black", hex: "#18181b" }
    ],
    sku: "BMW-8022-BAGX",
    inStock: true,
    isNewArrival: true,
  },
  {
    id: "life-04",
    name: "BMW M Performance Titanium Aviator Sunglasses",
    category: "Accessories",
    price: 260,
    originalPrice: 295,
    rating: 4.7,
    reviewsCount: 95,
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80",
    description: "Ultra-lightweight aerospace grade titanium aviator frames equipped with HD polarized anti-glare driving lenses and laser-engraved M branding.",
    features: [
      "Aerospace Titanium Ultra-Light Frame (18 grams)",
      "HD Polarized Lenses optimized for Automotive Dashboard visibility",
      "100% UV400 Protection against harmful UVA/UVB rays",
      "Includes Leather Hard Case and Microfiber Cleaning Cloth"
    ],
    colors: [
      { name: "Titanium Matte Silver", hex: "#94a3b8" },
      { name: "Satin Dark Oxide", hex: "#1e293b" }
    ],
    sku: "BMW-8031-SUN1",
    inStock: true,
  },
  {
    id: "life-05",
    name: "BMW 3.0 CSL Heritage Die-Cast Collector Model 1:18",
    category: "Gifts & Collectibles",
    price: 210,
    rating: 5.0,
    reviewsCount: 142,
    image: "https://images.unsplash.com/photo-1581235720704-06d3acfcb36f?auto=format&fit=crop&w=800&q=80",
    description: "Precision 1:18 die-cast replica of the legendary 1973 BMW 3.0 CSL 'Batmobile' in official Motorsport racing livery with opening doors and detailed engine bay.",
    features: [
      "Authentic 1:18 Precision Scale with 240+ Individual Components",
      "Functional Steering, Opening Hood, Trunk, and Doors",
      "High-Gloss Multi-Layered Factory Paint Finish",
      "Includes Certificate of Authenticity & Velvet Base Display Stand"
    ],
    sku: "BMW-8045-CSL1",
    inStock: true,
    isBestseller: true,
  },
  {
    id: "life-06",
    name: "BMW M Sport Vacuum Thermal Tumbler Set",
    category: "Gifts & Collectibles",
    price: 85,
    rating: 4.8,
    reviewsCount: 210,
    image: "https://images.unsplash.com/photo-1517256064527-09c73fc73e38?auto=format&fit=crop&w=800&q=80",
    description: "Double-wall vacuum insulated 18/8 stainless steel flask set designed to fit seamlessly into all standard BMW vehicle cup holders.",
    features: [
      "12-Hour Hot / 24-Hour Cold Temp Retention Technology",
      "Leak-Proof 360-Degree One-Touch Magnetic Cap",
      "Matte Powder-Coated Finish with M Performance Stripe",
      "BPA-Free Food-Grade 18/8 Stainless Steel Construction"
    ],
    colors: [
      { name: "Satin Black", hex: "#0f172a" },
      { name: "Frozen Silver", hex: "#cbd5e1" }
    ],
    sku: "BMW-8052-TMBL",
    inStock: true,
  },
  {
    id: "life-07",
    name: "BMW M Carbon Fiber Executive Ballpoint Pen Set",
    category: "Gifts & Collectibles",
    price: 145,
    rating: 4.9,
    reviewsCount: 78,
    image: "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=800&q=80",
    description: "Luxury writing instrument crafted from real woven carbon fiber with gunmetal plating and smooth German archival ink refill.",
    features: [
      "Real Carbon Fiber Barrel with Machined Metal Accents",
      "German Schmidt Parker-style Smooth Ink Cartridge",
      "Weighted Ergonomic Balance for Precision Writing",
      "Presented in Matte Black Velvet Gift Box with BMW Emblem"
    ],
    sku: "BMW-8060-PEN1",
    inStock: true,
    isNewArrival: true,
  },
  {
    id: "life-08",
    name: "BMW i Electric Mobility Solar Backpack",
    category: "Apparel",
    price: 280,
    rating: 4.7,
    reviewsCount: 54,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
    description: "Sustainably produced backpack crafted from 100% recycled ocean plastic fabric, integrated with flexible solar panel for charging mobile devices on the go.",
    features: [
      "Integrated 7W Flexible High-Efficiency Solar Panel",
      "Built-in USB-C Power Output Hub with Voltage Regulator",
      "Water-Repellent Recycled PET Shell",
      "RFID-Blocking Anti-Theft Hidden Back Pocket"
    ],
    sku: "BMW-8071-SOLR",
    inStock: true,
  },
  {
    id: "life-09",
    name: "BMW M Motorsport Official Driver Cap & Lanyard",
    category: "Motorsport Collection",
    price: 65,
    rating: 4.9,
    reviewsCount: 340,
    image: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=800&q=80",
    description: "Official team cap with 3D rubberized M Motorsport badge, adjustable metal clasp, accompanied by quick-release pit lane key lanyard.",
    features: [
      "Structured 6-Panel Curved Brim Design",
      "3D High-Density Rubberized M Motorsport Badge",
      "Moisture-Wicking Interior Sweatband",
      "Includes Heavy-Duty Pit Pass Lanyard with Carabiner"
    ],
    colors: [
      { name: "Puma White", hex: "#ffffff" },
      { name: "BMW Black", hex: "#000000" }
    ],
    sku: "BMW-8088-CAP1",
    inStock: true,
    isBestseller: true,
  },
  {
    id: "life-10",
    name: "BMW Classic Roundel Sterling Silver Cufflinks",
    category: "Timepieces & Leather",
    price: 195,
    rating: 4.8,
    reviewsCount: 46,
    image: "https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?auto=format&fit=crop&w=800&q=80",
    description: "Polished 925 sterling silver cufflinks featuring hand-applied enamel BMW roundel emblem, perfect for executive formal wear.",
    features: [
      "Solid 925 Sterling Silver with Rhodium Plating",
      "Hand-Enamel Blue and White BMW Emblem",
      "T-Bar Swivel Back Mechanism",
      "Presented in Leatherette BMW Heritage Presentation Box"
    ],
    sku: "BMW-8092-CUFF",
    inStock: true,
  }
];
