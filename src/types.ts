// TypeScript Types for BMW Premium Virtual Showroom

export type NavigationTab =
  | "showroom"
  | "catalogue"
  | "car-detail"
  | "configurator"
  | "offers"
  | "accessories"
  | "compare"
  | "dealer-locator"
  | "finance"
  | "profile"
  | "admin";

export interface PriceAlert {
  id: string;
  vehicleId: string;
  vehicleName: string;
  targetPrice: number;
  currentPrice: number;
  subscribedAt: string;
  channel: string;
}

export interface BMWGenuineAccessory {
  id: string;
  partName: string;
  partNumber: string;
  price: number;
  category: "Performance" | "Exterior" | "Interior" | "Wheels & Tyres" | "Care & Lifestyle";
  availability: "In Stock" | "Pre-order" | "Dealer Installation";
  image: string;
  description: string;
  installationGuideUrl?: string;
  compatibleModels: string[];
}

export interface BMWReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  verifiedOwner: boolean;
  pros: string[];
  cons: string[];
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  address: {
    street: string;
    city: string;
    country: string;
    postalCode: string;
  };
  language: string;
  drivingLicense: {
    uploaded: boolean;
    licenseNumber: string;
    expiryDate: string;
    previewUrl?: string;
  };
  membershipLevel: "BMW Excellence Club" | "BMW M Driver Circle" | "BMW i Pure" | "BMW VIP Member";
  rewardPoints: number;
  creditsBalance: number;
  digitalCardId: string;
  savedBuilds: SavedBuild[];
  garage: VehicleModel[];
  orderHistory: Order[];
  bookings: Booking[];
  serviceHistory: ServiceRecord[];
  insurancePolicies: InsurancePolicy[];
  priceAlerts?: PriceAlert[];
  twoFactorEnabled: boolean;
  faceIdEnabled: boolean;
  activeSessions: DeviceSession[];
  achievements: Achievement[];
}

export interface DeviceSession {
  id: string;
  deviceName: string;
  location: string;
  lastActive: string;
  isCurrent: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt: string;
}

export interface SavedBuild {
  id: string;
  name: string;
  vehicleId: string;
  vehicleName: string;
  createdAt: string;
  config: ConfiguratorState;
  totalPrice: number;
  estimatedDelivery: string;
}

export type BMWCategory =
  | "Sedan Series"
  | "Coupe & Convertible"
  | "SUV (X Series)"
  | "Electric (i Series)"
  | "M Performance";

export interface VehicleModel {
  id: string;
  brand: "BMW" | "BMW M" | "BMW i";
  series: string; // e.g. "BMW 3 Series", "BMW i7", "BMW M5"
  name: string; // e.g. "BMW M3 Competition Sedan"
  tagline: string;
  price: number; // Ex-showroom price
  onRoadPriceEstimate: number;
  financeMonthlyFrom: number;
  category: BMWCategory;
  bodyType: "Sedan" | "Coupe" | "Convertible" | "SAV/SUV" | "Gran Coupe";
  fuelType: "Petrol" | "Diesel" | "Plug-in Hybrid" | "100% Electric";
  year: number;
  specs: {
    engine: string;
    horsepower: number;
    torqueNm: number;
    acceleration0100: number; // 0-100 km/h in seconds
    topSpeedKmh: number;
    fuelEconomy: string;
    batteryCapacityKm?: number;
    chargingTimeMins?: number;
    transmission: string;
    drivetrain: "xDrive AWD" | "sDrive RWD" | "M xDrive with RWD Mode";
    weightKg: number;
    dimensions: string; // e.g. "4794mm L x 1903mm W x 1433mm H"
    seatingCapacity: number;
    bootSpaceLiters: number;
  };
  media: {
    heroImage: string;
    exteriorImages: string[];
    interiorImages: string[];
    sequence360Frames?: string[]; // 360 degree frame sequence
    videoUrl?: string;
    soundSampleUrl?: string;
  };
  colors: { name: string; hex: string; type: "gloss" | "matte" | "pearlescent" | "individual" }[];
  wheelOptions: { name: string; size: number; image: string }[];
  interiorOptions: { name: string; colorHex: string; trimMaterial: string }[];
  packages: { name: string; price: number; description: string }[];
  safetyFeatures: string[];
  adasFeatures: string[];
  techFeatures: string[];
  warranty: string;
  rating: number;
  ratingBreakdown: {
    performance: number;
    comfort: number;
    safety: number;
    valueForMoney: number;
  };
  reviewsCount: number;
  expertReviewSummary: string;
  customerReviews?: BMWReview[];
  accessories?: BMWGenuineAccessory[];
  extendedSpecs?: {
    turningRadiusMeters?: number;
    groundClearanceMm?: number;
    suspension?: string;
    brakes?: string;
    tyres?: string;
    doors?: number;
    fuelTankCapacityLiters?: number;
  };
  detailedGallery?: {
    frontView?: string;
    rearView?: string;
    leftSide?: string;
    rightSide?: string;
    topView?: string;
    dashboard?: string;
    steeringWheel?: string;
    seats?: string;
    bootSpace?: string;
    engineBay?: string;
    wheelDesign?: string;
    headlights?: string;
    taillights?: string;
    nightView?: string;
    drivingPhotos?: string[];
    showroomPhotos?: string[];
  };
  overviewInfo?: {
    highlights: string[];
    description: string;
    launchYear: number;
    latestModelYear: number;
    availableVariants: string[];
    trimLevels: string[];
    vinExample: string;
    countryAvailability: string[];
  };
  cityWisePricing?: {
    city: string;
    exShowroom: number;
    onRoadEstimate: number;
  }[];
  financeOptions?: {
    downPaymentEstimate: number;
    tenureMonths: number;
    interestRatePercent: number;
    monthlyEmi: number;
    leasingMonthlyFrom: number;
    insuranceEstimate: number;
    registrationCharges: number;
    taxesEstimate: number;
  };
  detailedOffers?: {
    seasonalDiscount?: number;
    festivalDiscount?: number;
    exchangeBonus?: number;
    cashbackAmount?: number;
    bankOffers?: string[];
    corporateDiscount?: number;
    studentOffer?: string;
    couponSupport?: string;
  };
  prosAndCons?: {
    pros: string[];
    cons: string[];
  };
  availableInStock: boolean;
  deliveryWeeks: number;
  offers?: {
    seasonalDiscount?: number;
    exchangeBonus?: number;
    corporateDiscount?: number;
    bankCashback?: string;
  };
}

export interface ConfiguratorState {
  paintColor: string;
  paintFinish: "gloss" | "matte" | "pearlescent" | "satin" | "individual";
  chromeDelete: boolean;
  wheelSize: number;
  wheelDesign: string;
  caliperColor: string;
  carbonPackage: boolean;
  frontSplitter: boolean;
  rearDiffuser: boolean;
  rearWing: string;
  sideSkirts: boolean;
  roofOption: "M Carbon Roof" | "Panoramic Sky Lounge LED" | "Solid Body Color";
  headlights: "Adaptive LED" | "BMW Laserlight" | "BMW Crystal Headlights Iconic Glow";
  ambientLighting: string;
  seatMaterial: "BMW Individual Merino Leather" | "Vernasca Leather" | "M Alcantara/Veganza";
  leatherColor: string;
  dashboardFinish: "M Carbon Fiber" | "Fine-Wood Trim Oak Grain" | "BMW Individual Piano Black" | "CraftedClarity Glass Controls";
  steeringWheel: "M Leather Steering Wheel" | "M Carbon Race Wheel" | "Executive Heated Sport Wheel";
  exhaustSystem: "M Sport Exhaust" | "Titanium Quad Exhaust" | "IconicSounds Electric Acoustics";
  suspensionHeight: "lowered" | "sport" | "comfort";
  customNameplate: string;
  personalSignature: string;
  audioSystem: "Bowers & Wilkins Diamond Surround" | "Harman Kardon Surround Sound";
}

export interface Order {
  id: string;
  vehicleName: string;
  configSummary: string;
  totalPrice: number;
  depositPaid: number;
  orderDate: string;
  status: "Reservation Confirmed" | "In Production" | "Quality Check" | "In Transit" | "Delivered";
  trackingNumber: string;
  estimatedDeliveryDate: string;
  invoiceUrl: string;
}

export interface Booking {
  id: string;
  type: "Test Drive" | "Service Appointment" | "VIP Lounge Customization";
  vehicleName: string;
  dealerLocation: string;
  dealerAddress: string;
  date: string;
  timeSlot: string;
  qrCodeData: string;
  status: "Confirmed" | "Completed" | "Cancelled";
}

export interface ServiceRecord {
  id: string;
  date: string;
  serviceType: string;
  mileage: number;
  dealerLocation: string;
  cost: number;
  status: "Completed";
}

export interface InsurancePolicy {
  id: string;
  provider: string;
  policyNumber: string;
  vehicleName: string;
  annualPremium: number;
  coverageType: string;
  expiryDate: string;
}

export interface StoreItem {
  id: string;
  title: string;
  category: "Accessory" | "Merchandise" | "Watch & Chrono" | "Home Charger";
  price: number;
  image: string;
  description: string;
  rating: number;
  inStock: boolean;
}

export interface CommunityPost {
  id: string;
  author: string;
  authorAvatar: string;
  authorBadge: string;
  title: string;
  content: string;
  imageUrl?: string;
  likes: number;
  commentsCount: number;
  createdAt: string;
  clubCategory: string;
}

