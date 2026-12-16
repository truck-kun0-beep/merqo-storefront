import type {
  CollectionSummary,
  HomeResponse,
  OrderTrackResponse,
  ProductBadge,
  ProductCard,
  ProductDetail,
  ProductVariant,
  ReviewItem,
  SizeChart,
  StoreConfig,
} from '../api/schemas';
import { makeBannerSvg, makeHeroSlideSvg, makeLogoSvg, makeShoeImage } from './svg';

export interface MockProductRecord {
  detail: ProductDetail;
  createdOrder: number;
  sections: string[];
}

export const ADULT_SIZE_CHART: SizeChart = {
  title: 'Adult Footwear Size Guide',
  columns: ['EU', 'UK', 'US', 'Foot Length (cm)'],
  rows: [
    ['40', '6.5', '7.5', '25.0'],
    ['41', '7', '8', '25.7'],
    ['42', '8', '9', '26.3'],
    ['43', '9', '10', '27.0'],
    ['44', '9.5', '10.5', '27.7'],
    ['45', '10.5', '11.5', '28.3'],
  ],
};

export const KIDS_SIZE_CHART: SizeChart = {
  title: 'Kids Footwear Size Guide',
  columns: ['EU', 'UK', 'US', 'Foot Length (cm)'],
  rows: [
    ['28', '10K', '11K', '17.2'],
    ['29', '11K', '11.5K', '17.8'],
    ['30', '11.5K', '12.5K', '18.5'],
    ['31', '12.5K', '13K', '19.2'],
    ['32', '13K', '1Y', '19.8'],
    ['33', '1', '2Y', '20.5'],
    ['34', '2', '3Y', '21.2'],
    ['35', '2.5', '3.5Y', '21.8'],
  ],
};

export const MOCK_CONFIG: StoreConfig = {
  name: 'Kicks Dhaka',
  logo: makeLogoSvg(),
  contact: {
    phone: '01711000111',
    address: 'House 14, Road 6, Dhanmondi, Dhaka 1205',
    email: 'support@kicksdhaka.example',
  },
  social: {
    facebook: 'https://facebook.com/kicksdhaka',
    instagram: 'https://instagram.com/kicksdhaka',
    youtube: 'https://youtube.com/@kicksdhaka',
    tiktok: 'https://tiktok.com/@kicksdhaka',
  },
  announcements: [
    'Inside Dhaka delivery in 1-2 business days at ৳80',
    'New Monsoon Runner & Everyday Sneakers collection live',
    'Order before 3 PM for same-day dispatch across Bangladesh',
  ],
  navigation: [
    { label: 'Sneakers', type: 'COLLECTION', target: 'sneakers' },
    { label: 'Running', type: 'COLLECTION', target: 'running' },
    { label: 'Sandals', type: 'COLLECTION', target: 'sandals' },
    { label: 'Kids', type: 'COLLECTION', target: 'kids' },
    { label: 'Crocs', type: 'COLLECTION', target: 'crocs' },
    { label: 'Accessories', type: 'COLLECTION', target: 'accessories' },
    { label: 'Track Order', type: 'PAGE', target: '/track' },
  ],
  theme: {
    primaryColor: '#111827',
    accentColor: '#0f766e',
  },
  currency: 'BDT',
  deliveryOptions: [
    {
      code: 'DHAKA_STANDARD',
      label: 'Inside Dhaka',
      fee: 80,
      estimatedDays: '1-2 business days',
      description: 'Home delivery across Dhaka Metro.',
    },
    {
      code: 'OUTSIDE_DHAKA',
      label: 'Outside Dhaka',
      fee: 150,
      estimatedDays: '3-5 business days',
      description: 'Nationwide courier delivery to all 64 districts.',
    },
  ],
  paymentMethods: [
    {
      code: 'COD',
      label: 'Cash on Delivery',
      instructions: 'Pay the full amount in cash when your parcel arrives.',
      accountNumber: null,
      requiresReference: false,
      advanceRule: { type: 'NONE', value: 0 },
    },
    {
      code: 'BKASH',
      label: 'bKash',
      instructions: 'Send the advance amount via bKash Send Money to the number below and enter your TrxID.',
      accountNumber: '01711-000222',
      requiresReference: true,
      advanceRule: { type: 'FIXED_AMOUNT', value: 200 },
    },
    {
      code: 'NAGAD',
      label: 'Nagad',
      instructions: 'Send the 20% advance via Nagad Send Money to the number below and enter your TrxID.',
      accountNumber: '01811-000333',
      requiresReference: true,
      advanceRule: { type: 'PERCENT', value: 20 },
    },
  ],
  policies: {
    shipping:
      'Orders placed before 3 PM ship the same business day.\nInside Dhaka orders arrive within 1-2 business days.\nOutside Dhaka orders arrive within 3-5 business days via courier.',
    returns:
      'Unused footwear in original packaging may be exchanged for another size within 7 days of delivery.\nContact our Dhanmondi support desk with your order number to arrange pickup.',
  },
  checkout: {
    requireEmail: false,
    districts: [
      'Dhaka',
      'Chattogram',
      'Sylhet',
      'Rajshahi',
      'Khulna',
      'Barishal',
      'Rangpur',
      'Mymensingh',
      'Cumilla',
      'Gazipur',
      'Narayanganj',
    ],
  },
};

interface SeedProductSpec {
  id: string;
  slug: string;
  name: string;
  category: { name: string; slug: string };
  brand: string;
  color: string;
  price: number;
  compareAtPrice: number | null;
  sizes: string[];
  soldOutSizes?: string[];
  lowStockSizes?: Record<string, number>;
  allSoldOut?: boolean;
  isNew?: boolean;
  sections?: string[];
  palette: { bg: string; primary: string; accent: string };
  description: string;
  ratingAvg: number;
  ratingCount: number;
}

const PALETTES = [
  { bg: '#f3f4f6', primary: '#1f2937', accent: '#0f766e' },
  { bg: '#f1f5f9', primary: '#0f172a', accent: '#d97706' },
  { bg: '#f5f5f4', primary: '#292524', accent: '#be123c' },
  { bg: '#ecfeff', primary: '#164e63', accent: '#0284c7' },
  { bg: '#f7fee7', primary: '#365314', accent: '#65a30d' },
  { bg: '#faf5ff', primary: '#3b0764', accent: '#7c3aed' },
];

const ADULT_SIZES = ['40', '41', '42', '43', '44', '45'];
const KIDS_SIZES = ['28', '29', '30', '31', '32', '33', '34', '35'];

const PRODUCT_SPECS: SeedProductSpec[] = [
  // Sneakers (8)
  {
    id: 'prod_01',
    slug: 'dhanmondi-court-low',
    name: 'Dhanmondi Court Low',
    category: { name: 'Sneakers', slug: 'sneakers' },
    brand: 'Kicks Lab',
    color: 'Chalk White',
    price: 3290,
    compareAtPrice: 3900,
    sizes: ADULT_SIZES,
    soldOutSizes: ['45'],
    lowStockSizes: { '41': 2 },
    isNew: true,
    sections: ['new-arrivals', 'on-sale', 'featured-picks'],
    palette: PALETTES[0],
    description: 'Clean cupsole court sneaker built for daily city wear.\nPadded collar and breathable mesh lining.',
    ratingAvg: 4.8,
    ratingCount: 16,
  },
  {
    id: 'prod_02',
    slug: 'gulshan-suede-trainer',
    name: 'Gulshan Suede Trainer',
    category: { name: 'Sneakers', slug: 'sneakers' },
    brand: 'Kicks Lab',
    color: 'Charcoal',
    price: 3890,
    compareAtPrice: null,
    sizes: ADULT_SIZES,
    soldOutSizes: ['40'],
    isNew: true,
    sections: ['new-arrivals', 'featured-picks'],
    palette: PALETTES[1],
    description: 'Soft brushed microfiber suede panels over a lightweight gum outsole.\nTrue-to-size fit for wide and regular feet.',
    ratingAvg: 4.6,
    ratingCount: 11,
  },
  {
    id: 'prod_03',
    slug: 'retro-alley-canvas',
    name: 'Retro Alley Canvas',
    category: { name: 'Sneakers', slug: 'sneakers' },
    brand: 'Urban Step',
    color: 'Navy Ink',
    price: 2150,
    compareAtPrice: 2650,
    sizes: ADULT_SIZES,
    lowStockSizes: { '42': 3 },
    sections: ['on-sale'],
    palette: PALETTES[3],
    description: '12oz heavy woven canvas upper with vulcanized rubber foxing.\nRemovable cushioned footbed.',
    ratingAvg: 4.5,
    ratingCount: 9,
  },
  {
    id: 'prod_04',
    slug: 'banani-street-mid',
    name: 'Banani Street Mid',
    category: { name: 'Sneakers', slug: 'sneakers' },
    brand: 'Urban Step',
    color: 'Slate Grey',
    price: 4250,
    compareAtPrice: null,
    sizes: ADULT_SIZES,
    soldOutSizes: ['43', '44'],
    sections: ['featured-picks'],
    palette: PALETTES[0],
    description: 'Mid-top silhouette offering ankle support and flexible heel cushioning.\nReinforced toe cap for durability.',
    ratingAvg: 4.7,
    ratingCount: 7,
  },
  {
    id: 'prod_05',
    slug: 'monsoon-slip-canvas',
    name: 'Monsoon Slip Canvas',
    category: { name: 'Sneakers', slug: 'sneakers' },
    brand: 'Bengal Stride',
    color: 'Olive',
    price: 1990,
    compareAtPrice: 2490,
    sizes: ADULT_SIZES,
    sections: ['on-sale'],
    palette: PALETTES[4],
    description: 'Quick-dry water-repellent canvas slip-on for humid days.\nHigh-grip siped outsole.',
    ratingAvg: 4.3,
    ratingCount: 6,
  },
  {
    id: 'prod_06',
    slug: 'heritage-leather-78',
    name: 'Heritage Synthetic 78',
    category: { name: 'Sneakers', slug: 'sneakers' },
    brand: 'Kicks Lab',
    color: 'Ivory',
    price: 4590,
    compareAtPrice: 5200,
    sizes: ADULT_SIZES,
    allSoldOut: true,
    sections: ['on-sale'],
    palette: PALETTES[2],
    description: 'Classic 70s running-inspired street sneaker with dual-tone heel tab.\nCurrently awaiting restock.',
    ratingAvg: 4.9,
    ratingCount: 14,
  },
  {
    id: 'prod_07',
    slug: 'campus-minimal-low',
    name: 'Campus Minimal Low',
    category: { name: 'Sneakers', slug: 'sneakers' },
    brand: 'Urban Step',
    color: 'Sandstone',
    price: 2790,
    compareAtPrice: null,
    sizes: ADULT_SIZES,
    isNew: true,
    sections: ['new-arrivals'],
    palette: PALETTES[1],
    description: 'Understated monochrome sneaker easy to pair with denim or chinos.\nSoft textile sockliner.',
    ratingAvg: 4.4,
    ratingCount: 5,
  },
  {
    id: 'prod_08',
    slug: 'metro-chunky-sole',
    name: 'Metro Chunky Sole',
    category: { name: 'Sneakers', slug: 'sneakers' },
    brand: 'Bengal Stride',
    color: 'Carbon Black',
    price: 3950,
    compareAtPrice: 4600,
    sizes: ADULT_SIZES,
    lowStockSizes: { '40': 2, '44': 1 },
    sections: ['on-sale', 'featured-picks'],
    palette: PALETTES[0],
    description: 'Sculpted EVA midsole adds 3.5cm height without extra weight.\nBreathable mesh quarter panels.',
    ratingAvg: 4.6,
    ratingCount: 8,
  },

  // Running (8)
  {
    id: 'prod_09',
    slug: 'strider-knit-runner',
    name: 'Strider Knit Runner',
    category: { name: 'Running', slug: 'running' },
    brand: 'Apex Pace',
    color: 'Teal Slate',
    price: 3490,
    compareAtPrice: 4200,
    sizes: ADULT_SIZES,
    soldOutSizes: ['45'],
    lowStockSizes: { '42': 2 },
    isNew: true,
    sections: ['new-arrivals', 'on-sale', 'featured-picks'],
    palette: PALETTES[0],
    description: 'Engineered 3D knit upper hugs the midfoot during tempo runs.\nHigh-rebound EVA foam reduces impact on asphalt.',
    ratingAvg: 4.8,
    ratingCount: 18,
  },
  {
    id: 'prod_10',
    slug: 'hatirjheel-tempo-pro',
    name: 'Hatirjheel Tempo Pro',
    category: { name: 'Running', slug: 'running' },
    brand: 'Apex Pace',
    color: 'Crimson',
    price: 4990,
    compareAtPrice: null,
    sizes: ADULT_SIZES,
    soldOutSizes: ['40'],
    isNew: true,
    sections: ['new-arrivals', 'featured-picks'],
    palette: PALETTES[2],
    description: 'Lightweight road racer built for 5K and 10K morning runs.\n8mm heel-to-toe drop for snappy transitions.',
    ratingAvg: 4.9,
    ratingCount: 12,
  },
  {
    id: 'prod_11',
    slug: 'cloudmesh-daily-jogger',
    name: 'Cloudmesh Daily Jogger',
    category: { name: 'Running', slug: 'running' },
    brand: 'Bengal Stride',
    color: 'Steel Blue',
    price: 2890,
    compareAtPrice: 3400,
    sizes: ADULT_SIZES,
    sections: ['on-sale'],
    palette: PALETTES[3],
    description: 'Plush daily trainer designed for walking, gym sessions, and recovery miles.\nOpen-cell mesh keeps feet cool.',
    ratingAvg: 4.5,
    ratingCount: 10,
  },
  {
    id: 'prod_12',
    slug: 'trail-ridge-grip',
    name: 'Trail Ridge Grip',
    category: { name: 'Running', slug: 'running' },
    brand: 'Apex Pace',
    color: 'Forest Moss',
    price: 4490,
    compareAtPrice: null,
    sizes: ADULT_SIZES,
    lowStockSizes: { '43': 2 },
    sections: ['featured-picks'],
    palette: PALETTES[4],
    description: 'Multi-directional 4mm lugs tackle wet pavement and gravel trails.\nProtective toe bumper and gusseted tongue.',
    ratingAvg: 4.7,
    ratingCount: 8,
  },
  {
    id: 'prod_13',
    slug: 'breeze-fly-marathon',
    name: 'Breeze Fly Marathon',
    category: { name: 'Running', slug: 'running' },
    brand: 'Apex Pace',
    color: 'Cobalt',
    price: 5490,
    compareAtPrice: 6200,
    sizes: ADULT_SIZES,
    soldOutSizes: ['41'],
    sections: ['on-sale'],
    palette: PALETTES[3],
    description: 'Featherweight monofilament mesh upper weighing just 215g (EU 42).\nResponsive rocker geometry.',
    ratingAvg: 4.8,
    ratingCount: 6,
  },
  {
    id: 'prod_14',
    slug: 'pacer-gym-trainer',
    name: 'Pacer Gym Trainer',
    category: { name: 'Running', slug: 'running' },
    brand: 'Kicks Lab',
    color: 'Graphite',
    price: 3190,
    compareAtPrice: null,
    sizes: ADULT_SIZES,
    isNew: true,
    sections: ['new-arrivals'],
    palette: PALETTES[0],
    description: 'Stable heel platform for strength training plus forefoot flex grooves for short sprints.\nLockdown midfoot webbing.',
    ratingAvg: 4.4,
    ratingCount: 4,
  },
  {
    id: 'prod_15',
    slug: 'dawn-flex-runner',
    name: 'Dawn Flex Runner',
    category: { name: 'Running', slug: 'running' },
    brand: 'Bengal Stride',
    color: 'Amber Dusk',
    price: 2650,
    compareAtPrice: 3100,
    sizes: ADULT_SIZES,
    sections: ['on-sale'],
    palette: PALETTES[1],
    description: 'Flexible outsole grooves adapt to your natural stride.\nReflective heel strip for early morning visibility.',
    ratingAvg: 4.3,
    ratingCount: 7,
  },
  {
    id: 'prod_16',
    slug: 'ultra-cushion-glide',
    name: 'Ultra Cushion Glide',
    category: { name: 'Running', slug: 'running' },
    brand: 'Apex Pace',
    color: 'Plum Slate',
    price: 4690,
    compareAtPrice: null,
    sizes: ADULT_SIZES,
    soldOutSizes: ['44', '45'],
    sections: ['featured-picks'],
    palette: PALETTES[5],
    description: 'Max-stack foam cushioning absorbs road vibration on long weekend runs.\nDurable carbon rubber heel strike pad.',
    ratingAvg: 4.7,
    ratingCount: 9,
  },

  // Sandals (7)
  {
    id: 'prod_17',
    slug: 'padma-sport-sandal',
    name: 'Padma Sport Sandal',
    category: { name: 'Sandals', slug: 'sandals' },
    brand: 'Coastline',
    color: 'Deep Teal',
    price: 1690,
    compareAtPrice: 1990,
    sizes: ADULT_SIZES,
    lowStockSizes: { '41': 3 },
    isNew: true,
    sections: ['new-arrivals', 'on-sale'],
    palette: PALETTES[0],
    description: 'Three-point hook-and-loop webbing straps for a custom fit.\nContoured EVA footbed drains water quickly.',
    ratingAvg: 4.6,
    ratingCount: 13,
  },
  {
    id: 'prod_18',
    slug: 'coxs-beach-slide',
    name: "Cox's Beach Slide",
    category: { name: 'Sandals', slug: 'sandals' },
    brand: 'Coastline',
    color: 'Warm Sand',
    price: 1150,
    compareAtPrice: null,
    sizes: ADULT_SIZES,
    isNew: true,
    sections: ['new-arrivals', 'featured-picks'],
    palette: PALETTES[1],
    description: 'One-piece molded recovery slide with textured massage footbed.\nWashable and odor resistant.',
    ratingAvg: 4.5,
    ratingCount: 15,
  },
  {
    id: 'prod_19',
    slug: 'sundarban-trek-sandal',
    name: 'Sundarban Trek Sandal',
    category: { name: 'Sandals', slug: 'sandals' },
    brand: 'Bengal Stride',
    color: 'Earth Brown',
    price: 2290,
    compareAtPrice: 2790,
    sizes: ADULT_SIZES,
    soldOutSizes: ['40'],
    sections: ['on-sale'],
    palette: PALETTES[4],
    description: 'Closed-toe adventure sandal with rugged rubber lugs.\nNeoprene-lined straps prevent chafing.',
    ratingAvg: 4.7,
    ratingCount: 8,
  },
  {
    id: 'prod_20',
    slug: 'everyday-cross-strap',
    name: 'Everyday Cross Strap',
    category: { name: 'Sandals', slug: 'sandals' },
    brand: 'Coastline',
    color: 'Espresso',
    price: 1850,
    compareAtPrice: null,
    sizes: ADULT_SIZES,
    palette: PALETTES[1],
    description: 'Minimalist synthetic leather cross-strap sandal for casual outings.\nCushioned suede-touch insole.',
    ratingAvg: 4.4,
    ratingCount: 6,
  },
  {
    id: 'prod_21',
    slug: 'monsoon-drain-slide',
    name: 'Monsoon Drain Slide',
    category: { name: 'Sandals', slug: 'sandals' },
    brand: 'Coastline',
    color: 'Ocean Blue',
    price: 990,
    compareAtPrice: 1290,
    sizes: ADULT_SIZES,
    lowStockSizes: { '43': 2 },
    sections: ['on-sale'],
    palette: PALETTES[3],
    description: 'Perforated sole channels water away on wet tiles and rainy streets.\nSoft dual-density strap.',
    ratingAvg: 4.2,
    ratingCount: 5,
  },
  {
    id: 'prod_22',
    slug: 'recovery-thick-slide',
    name: 'Recovery Thick Slide',
    category: { name: 'Sandals', slug: 'sandals' },
    brand: 'Apex Pace',
    color: 'Matte Black',
    price: 1590,
    compareAtPrice: null,
    sizes: ADULT_SIZES,
    soldOutSizes: ['45'],
    sections: ['featured-picks'],
    palette: PALETTES[0],
    description: '4cm cloud-foam sole relieves tired arches after long runs.\nZero-break-in comfort.',
    ratingAvg: 4.8,
    ratingCount: 11,
  },
  {
    id: 'prod_23',
    slug: 'sylhet-fisherman-sandal',
    name: 'Sylhet Fisherman Sandal',
    category: { name: 'Sandals', slug: 'sandals' },
    brand: 'Bengal Stride',
    color: 'Chestnut',
    price: 2490,
    compareAtPrice: 2890,
    sizes: ADULT_SIZES,
    sections: ['on-sale'],
    palette: PALETTES[2],
    description: 'Breathable woven cage upper with buckle ankle closure.\nFlexible stitched rubber outsole.',
    ratingAvg: 4.5,
    ratingCount: 4,
  },

  // Kids (7) — sizes 28 to 35
  {
    id: 'prod_24',
    slug: 'junior-velcro-runner',
    name: 'Junior Velcro Runner',
    category: { name: 'Kids', slug: 'kids' },
    brand: 'Kicks Junior',
    color: 'Sky Teal',
    price: 1790,
    compareAtPrice: 2150,
    sizes: KIDS_SIZES,
    soldOutSizes: ['28'],
    lowStockSizes: { '31': 2 },
    isNew: true,
    sections: ['new-arrivals', 'on-sale', 'featured-picks'],
    palette: PALETTES[3],
    description: 'Easy hook-and-loop strap plus elastic laces for quick school mornings.\nNon-marking rubber sole.',
    ratingAvg: 4.9,
    ratingCount: 14,
  },
  {
    id: 'prod_25',
    slug: 'mini-court-sneaker',
    name: 'Mini Court Sneaker',
    category: { name: 'Kids', slug: 'kids' },
    brand: 'Kicks Junior',
    color: 'Bright White',
    price: 1950,
    compareAtPrice: null,
    sizes: KIDS_SIZES,
    isNew: true,
    sections: ['new-arrivals'],
    palette: PALETTES[0],
    description: 'Wipe-clean upper designed for playground action.\nPadded heel tab prevents rubbing.',
    ratingAvg: 4.7,
    ratingCount: 9,
  },
  {
    id: 'prod_26',
    slug: 'playground-light-jogger',
    name: 'Playground Light Jogger',
    category: { name: 'Kids', slug: 'kids' },
    brand: 'Kicks Junior',
    color: 'Berry Red',
    price: 1650,
    compareAtPrice: 1990,
    sizes: KIDS_SIZES,
    sections: ['on-sale'],
    palette: PALETTES[2],
    description: 'Breathable mesh kids sneaker with reinforced toe guard.\nFeatherlight foam cushioning.',
    ratingAvg: 4.6,
    ratingCount: 7,
  },
  {
    id: 'prod_27',
    slug: 'kids-splash-sandal',
    name: 'Kids Splash Sandal',
    category: { name: 'Kids', slug: 'kids' },
    brand: 'Coastline',
    color: 'Lime Green',
    price: 1190,
    compareAtPrice: null,
    sizes: KIDS_SIZES,
    lowStockSizes: { '30': 3 },
    palette: PALETTES[4],
    description: 'Quick-dry water sandal with protective toe bumper.\nAdjustable heel and forefoot straps.',
    ratingAvg: 4.5,
    ratingCount: 8,
  },
  {
    id: 'prod_28',
    slug: 'school-pt-canvas',
    name: 'School PT Canvas',
    category: { name: 'Kids', slug: 'kids' },
    brand: 'Kicks Junior',
    color: 'Classic White',
    price: 1090,
    compareAtPrice: 1290,
    sizes: KIDS_SIZES,
    soldOutSizes: ['34', '35'],
    sections: ['on-sale'],
    palette: PALETTES[0],
    description: 'Lightweight white canvas school shoe with double-stitched seams.\nMachine-washable insole.',
    ratingAvg: 4.4,
    ratingCount: 12,
  },
  {
    id: 'prod_29',
    slug: 'little-explorer-clog',
    name: 'Little Explorer Clog',
    category: { name: 'Kids', slug: 'kids' },
    brand: 'Coastline',
    color: 'Violet',
    price: 1250,
    compareAtPrice: null,
    sizes: KIDS_SIZES,
    isNew: true,
    sections: ['new-arrivals'],
    palette: PALETTES[5],
    description: 'Pivoting heel strap locks in place for running or flips forward for slip-on play.\nEasy rinse clean.',
    ratingAvg: 4.8,
    ratingCount: 10,
  },
  {
    id: 'prod_30',
    slug: 'junior-turf-slipon',
    name: 'Junior Turf Slip-On',
    category: { name: 'Kids', slug: 'kids' },
    brand: 'Kicks Junior',
    color: 'Gold Navy',
    price: 1890,
    compareAtPrice: 2250,
    sizes: KIDS_SIZES,
    sections: ['on-sale'],
    palette: PALETTES[1],
    description: 'Sock-fit stretch collar hugs active feet securely.\nGrippy outsole for outdoor courts.',
    ratingAvg: 4.6,
    ratingCount: 5,
  },

  // Crocs (5)
  {
    id: 'prod_31',
    slug: 'bay-classic-clog',
    name: 'Bay Classic Clog',
    category: { name: 'Crocs', slug: 'crocs' },
    brand: 'Coastline',
    color: 'Slate Teal',
    price: 1690,
    compareAtPrice: 2050,
    sizes: ADULT_SIZES,
    lowStockSizes: { '42': 2 },
    isNew: true,
    sections: ['new-arrivals', 'on-sale', 'featured-picks'],
    palette: PALETTES[0],
    description: 'Ventilated lightweight molded clog with pivoting heel strap.\nWater-friendly and buoyant.',
    ratingAvg: 4.7,
    ratingCount: 19,
  },
  {
    id: 'prod_32',
    slug: 'terrain-all-weather-clog',
    name: 'Terrain All-Weather Clog',
    category: { name: 'Crocs', slug: 'crocs' },
    brand: 'Coastline',
    color: 'Olive Camo',
    price: 2190,
    compareAtPrice: null,
    sizes: ADULT_SIZES,
    soldOutSizes: ['40'],
    sections: ['featured-picks'],
    palette: PALETTES[4],
    description: 'Lugged rubber outsole pods add traction on wet concrete.\nAdjustable turbo heel strap.',
    ratingAvg: 4.8,
    ratingCount: 9,
  },
  {
    id: 'prod_33',
    slug: 'cloud-literide-clog',
    name: 'Cloud LiteRide Clog',
    category: { name: 'Crocs', slug: 'crocs' },
    brand: 'Coastline',
    color: 'Navy Mist',
    price: 2390,
    compareAtPrice: 2790,
    sizes: ADULT_SIZES,
    sections: ['on-sale'],
    palette: PALETTES[3],
    description: 'Extra-soft sink-in foam footbed inside a perforated matte upper.\nBuilt for all-day standing.',
    ratingAvg: 4.9,
    ratingCount: 14,
  },
  {
    id: 'prod_34',
    slug: 'bistro-slip-resist-clog',
    name: 'Bistro Slip-Resist Clog',
    category: { name: 'Crocs', slug: 'crocs' },
    brand: 'Bengal Stride',
    color: 'Jet Black',
    price: 1990,
    compareAtPrice: null,
    sizes: ADULT_SIZES,
    lowStockSizes: { '44': 1 },
    palette: PALETTES[0],
    description: 'Closed-vamp spill-resistant clog with high-traction outsole.\nContoured arch support.',
    ratingAvg: 4.5,
    ratingCount: 6,
  },
  {
    id: 'prod_35',
    slug: 'platform-crush-clog',
    name: 'Platform Crush Clog',
    category: { name: 'Crocs', slug: 'crocs' },
    brand: 'Coastline',
    color: 'Sand Pearl',
    price: 2490,
    compareAtPrice: 2950,
    sizes: ADULT_SIZES,
    isNew: true,
    sections: ['new-arrivals', 'on-sale'],
    palette: PALETTES[1],
    description: 'Elevated platform clog with sculpted midsole sidewall.\nLightweight molded construction.',
    ratingAvg: 4.6,
    ratingCount: 7,
  },

  // Accessories (5)
  {
    id: 'prod_36',
    slug: 'arch-cloud-insole-pair',
    name: 'Arch Cloud Insole Pair',
    category: { name: 'Accessories', slug: 'accessories' },
    brand: 'Apex Pace',
    color: 'Teal Charcoal',
    price: 690,
    compareAtPrice: 850,
    sizes: ['40', '41', '42', '43', '44', '45'],
    sections: ['on-sale'],
    palette: PALETTES[0],
    description: 'Shock-absorbing PU foam insoles with gentle arch cradle.\nTrim-to-fit guideline markings included.',
    ratingAvg: 4.7,
    ratingCount: 11,
  },
  {
    id: 'prod_37',
    slug: 'cushioned-ankle-socks-3pack',
    name: 'Cushioned Ankle Socks (3-Pack)',
    category: { name: 'Accessories', slug: 'accessories' },
    brand: 'Kicks Lab',
    color: 'Mixed Neutrals',
    price: 650,
    compareAtPrice: null,
    sizes: ['40', '42', '44'],
    isNew: true,
    sections: ['new-arrivals'],
    palette: PALETTES[1],
    description: 'Combed cotton blend running socks with breathable mesh arch band.\nBlister-tab heel prevents slipping.',
    ratingAvg: 4.8,
    ratingCount: 17,
  },
  {
    id: 'prod_38',
    slug: 'sneaker-foam-clean-kit',
    name: 'Sneaker Foam Clean Kit',
    category: { name: 'Accessories', slug: 'accessories' },
    brand: 'Kicks Lab',
    color: 'Clear',
    price: 890,
    compareAtPrice: 1090,
    sizes: ['40'],
    lowStockSizes: { '40': 3 },
    sections: ['on-sale', 'featured-picks'],
    palette: PALETTES[3],
    description: '150ml gentle foaming cleaner plus soft-bristle brush and microfiber towel.\nSafe for knit, canvas, and synthetic uppers.',
    ratingAvg: 4.6,
    ratingCount: 9,
  },
  {
    id: 'prod_39',
    slug: 'reflective-flat-laces',
    name: 'Reflective Flat Laces (120cm)',
    category: { name: 'Accessories', slug: 'accessories' },
    brand: 'Urban Step',
    color: 'Charcoal Silver',
    price: 350,
    compareAtPrice: null,
    sizes: ['40', '42', '44'],
    palette: PALETTES[0],
    description: 'Woven flat polyester laces with subtle reflective thread.\nFits 6-to-7 eyelet sneakers and runners.',
    ratingAvg: 4.4,
    ratingCount: 4,
  },
  {
    id: 'prod_40',
    slug: 'cedar-fresh-shoe-trees',
    name: 'Fresh-Form Shoe Shapers',
    category: { name: 'Accessories', slug: 'accessories' },
    brand: 'Urban Step',
    color: 'Matte Slate',
    price: 790,
    compareAtPrice: 950,
    sizes: ['40', '42', '44'],
    sections: ['on-sale'],
    palette: PALETTES[4],
    description: 'Spring-loaded shoe trees keep sneaker toe boxes crease-free between wears.\nVentilated front shell.',
    ratingAvg: 4.5,
    ratingCount: 6,
  },
];

function buildProductRecords(): MockProductRecord[] {
  return PRODUCT_SPECS.map((spec, index) => {
    const discountPercent =
      spec.compareAtPrice && spec.compareAtPrice > spec.price
        ? Math.round(((spec.compareAtPrice - spec.price) / spec.compareAtPrice) * 100)
        : null;

    const variants: ProductVariant[] = spec.sizes.map((size) => {
      const isSoldOut = spec.allSoldOut || (spec.soldOutSizes?.includes(size) ?? false);
      const lowQty = spec.lowStockSizes?.[size];
      const availability = isSoldOut ? 'SOLD_OUT' : lowQty !== undefined ? 'LOW_STOCK' : 'IN_STOCK';
      const maxQuantity = isSoldOut ? 0 : lowQty !== undefined ? lowQty : 10;

      return {
        id: `var_${spec.id}_${size}`,
        sku: `${spec.slug.slice(0, 3).toUpperCase()}-${spec.id.replace('prod_', '')}-${size}`,
        size,
        color: spec.color,
        price: spec.price,
        compareAtPrice: spec.compareAtPrice,
        discountPercent,
        availability,
        maxQuantity,
      };
    });

    const hasAvailableVariant = variants.some((v) => v.availability !== 'SOLD_OUT');
    const hasLowStock = variants.some((v) => v.availability === 'LOW_STOCK');
    const allLowOrOut = variants.every((v) => v.availability !== 'IN_STOCK');

    const badges: ProductBadge[] = [];
    if (!hasAvailableVariant) {
      badges.push('SOLD_OUT');
    } else {
      if (discountPercent) badges.push('SALE');
      if (spec.isNew) badges.push('NEW');
      if (hasLowStock && (allLowOrOut || Object.keys(spec.lowStockSizes ?? {}).length >= 1)) {
        badges.push('LOW_STOCK');
      }
    }

    const mainImg = makeShoeImage(spec.name, spec.category.name, spec.palette, 'side');
    const detailImg = makeShoeImage(`${spec.name} Detail`, spec.category.name, spec.palette, 'detail');
    const soleImg = makeShoeImage(`${spec.name} Outsole`, spec.category.name, spec.palette, 'sole');

    const sizeChart =
      spec.category.slug === 'kids'
        ? KIDS_SIZE_CHART
        : spec.category.slug === 'accessories'
          ? null
          : ADULT_SIZE_CHART;

    const detail: ProductDetail = {
      id: spec.id,
      slug: spec.slug,
      name: spec.name,
      image: mainImg,
      priceFrom: spec.price,
      compareAtPriceFrom: spec.compareAtPrice,
      discountPercent,
      badges,
      category: spec.category,
      brand: spec.brand,
      description: spec.description,
      images: [mainImg, detailImg, soleImg],
      variants,
      sizeChart,
      related: [],
      reviewSummary: {
        average: spec.ratingAvg,
        count: spec.ratingCount,
      },
    };

    const sections = [...(spec.sections ?? [])];
    if (discountPercent && !sections.includes('on-sale')) {
      sections.push('on-sale');
    }

    return {
      detail,
      createdOrder: PRODUCT_SPECS.length - index,
      sections,
    };
  });
}

export const MOCK_PRODUCTS: MockProductRecord[] = buildProductRecords();

export function toProductCard(detail: ProductDetail): ProductCard {
  return {
    id: detail.id,
    slug: detail.slug,
    name: detail.name,
    image: detail.image,
    priceFrom: detail.priceFrom,
    compareAtPriceFrom: detail.compareAtPriceFrom,
    discountPercent: detail.discountPercent,
    badges: detail.badges,
    category: detail.category,
  };
}

// Populate related cards after all records exist
for (const record of MOCK_PRODUCTS) {
  const sameCategory = MOCK_PRODUCTS.filter(
    (other) => other.detail.slug !== record.detail.slug && other.detail.category.slug === record.detail.category.slug,
  );
  const fallback = MOCK_PRODUCTS.filter((other) => other.detail.slug !== record.detail.slug);
  record.detail.related = [...sameCategory, ...fallback].slice(0, 4).map((r) => toProductCard(r.detail));
}

export const MOCK_COLLECTIONS: CollectionSummary[] = [
  {
    slug: 'sneakers',
    name: 'Sneakers',
    description: 'Clean court silhouettes, canvas low-tops, and everyday city sneakers.',
    image: makeShoeImage('Everyday Sneakers', 'Sneakers', PALETTES[0], 'side'),
    productCount: MOCK_PRODUCTS.filter((p) => p.detail.category.slug === 'sneakers').length,
  },
  {
    slug: 'running',
    name: 'Running',
    description: 'Cushioned road trainers, tempo racers, and breathable knit runners.',
    image: makeShoeImage('Performance Running', 'Running', PALETTES[2], 'side'),
    productCount: MOCK_PRODUCTS.filter((p) => p.detail.category.slug === 'running').length,
  },
  {
    slug: 'sandals',
    name: 'Sandals',
    description: 'Water-friendly webbing sandals and recovery slides built for warm weather.',
    image: makeShoeImage('Comfort Sandals', 'Sandals', PALETTES[1], 'side'),
    productCount: MOCK_PRODUCTS.filter((p) => p.detail.category.slug === 'sandals').length,
  },
  {
    slug: 'kids',
    name: 'Kids',
    description: 'Durable school shoes, easy velcro runners, and splash sandals (EU 28-35).',
    image: makeShoeImage('Kids Footwear', 'Kids', PALETTES[3], 'side'),
    productCount: MOCK_PRODUCTS.filter((p) => p.detail.category.slug === 'kids').length,
  },
  {
    slug: 'crocs',
    name: 'Crocs',
    description: 'Molded lightweight clogs and all-weather slip-ons.',
    image: makeShoeImage('Lightweight Clogs', 'Crocs', PALETTES[4], 'side'),
    productCount: MOCK_PRODUCTS.filter((p) => p.detail.category.slug === 'crocs').length,
  },
  {
    slug: 'accessories',
    name: 'Accessories',
    description: 'Performance insoles, cushioned socks, laces, and shoe care essentials.',
    image: makeShoeImage('Care & Insoles', 'Accessories', PALETTES[5], 'detail'),
    productCount: MOCK_PRODUCTS.filter((p) => p.detail.category.slug === 'accessories').length,
  },
  {
    slug: 'on-sale',
    name: 'On Sale',
    description: 'Markdowns across sneakers, runners, sandals, and kids footwear.',
    image: makeShoeImage('Seasonal Deals', 'On Sale', PALETTES[2], 'side'),
    productCount: MOCK_PRODUCTS.filter((p) => p.detail.discountPercent !== null).length,
  },
  {
    slug: 'new-arrivals',
    name: 'New Arrivals',
    description: 'Latest releases fresh in stock.',
    image: makeShoeImage('New Arrivals', 'New', PALETTES[0], 'side'),
    productCount: MOCK_PRODUCTS.filter((p) => p.sections.includes('new-arrivals')).length,
  },
  {
    slug: 'featured-picks',
    name: 'Featured Picks',
    description: 'Most-loved silhouettes curated by our Dhaka team.',
    image: makeShoeImage('Featured Picks', 'Featured', PALETTES[1], 'side'),
    productCount: MOCK_PRODUCTS.filter((p) => p.sections.includes('featured-picks')).length,
  },
];

export const MOCK_HOME: HomeResponse = {
  heroSlides: [
    {
      id: 'hero_1',
      imageUrl: makeHeroSlideSvg(
        'Built for Dhaka Streets',
        'Breathable knit runners & cushioned court sneakers.',
        '#111827',
        '#14b8a6',
        false,
      ),
      mobileImageUrl: makeHeroSlideSvg(
        'Built for Dhaka Streets',
        'Breathable knit runners & sneakers.',
        '#111827',
        '#14b8a6',
        true,
      ),
      title: 'Built for Dhaka Streets',
      subtitle: 'Breathable knit runners & cushioned court sneakers.',
      linkType: 'COLLECTION',
      linkTarget: 'running',
    },
    {
      id: 'hero_2',
      imageUrl: makeHeroSlideSvg(
        'Mid-Season Markdowns',
        'Save up to 23% on selected sneakers, slides & kids pairs.',
        '#1e293b',
        '#f59e0b',
        false,
      ),
      mobileImageUrl: makeHeroSlideSvg(
        'Mid-Season Markdowns',
        'Up to 23% off selected footwear.',
        '#1e293b',
        '#f59e0b',
        true,
      ),
      title: 'Mid-Season Markdowns',
      subtitle: 'Save up to 23% on selected sneakers, slides & kids pairs.',
      linkType: 'COLLECTION',
      linkTarget: 'on-sale',
    },
  ],
  categoryTiles: MOCK_COLLECTIONS.slice(0, 6).map((c) => ({
    name: c.name,
    slug: c.slug,
    imageUrl: c.image.url,
  })),
  sections: [
    {
      id: 'sec_new_arrivals',
      title: 'New Arrivals',
      slug: 'new-arrivals',
      type: 'NEW_ARRIVALS',
      products: MOCK_PRODUCTS.filter((p) => p.sections.includes('new-arrivals'))
        .slice(0, 12)
        .map((p) => toProductCard(p.detail)),
    },
    {
      id: 'sec_on_sale',
      title: 'On Sale Now',
      slug: 'on-sale',
      type: 'ON_SALE',
      products: MOCK_PRODUCTS.filter((p) => p.detail.discountPercent !== null)
        .slice(0, 12)
        .map((p) => toProductCard(p.detail)),
    },
    {
      id: 'sec_featured',
      title: 'Featured Picks',
      slug: 'featured-picks',
      type: 'MANUAL',
      products: MOCK_PRODUCTS.filter((p) => p.sections.includes('featured-picks'))
        .slice(0, 12)
        .map((p) => toProductCard(p.detail)),
    },
  ],
  banners: [
    {
      imageUrl: makeBannerSvg('Nationwide Delivery in 1-5 Days — Cash on Delivery Available', '#0f766e', '#fde68a'),
      title: 'Nationwide Delivery in 1-5 Days — Cash on Delivery Available',
      linkType: 'COLLECTION',
      linkTarget: 'sneakers',
    },
    {
      imageUrl: makeBannerSvg('Kids Back-to-School Footwear (EU 28 to 35)', '#1e1b4b', '#38bdf8'),
      title: 'Kids Back-to-School Footwear (EU 28 to 35)',
      linkType: 'COLLECTION',
      linkTarget: 'kids',
    },
  ],
};

export const INITIAL_REVIEWS_BY_SLUG: Record<string, ReviewItem[]> = {
  'strider-knit-runner': [
    {
      id: 'rev_101',
      rating: 5,
      name: 'Tanvir Ahmed',
      text: 'Worn for morning runs around Hatirjheel. Super breathable and true to EU 42.',
      createdAt: '2026-11-20T09:15:00Z',
    },
    {
      id: 'rev_102',
      rating: 4,
      name: 'Farhana Kabir',
      text: 'Very light on foot. Delivery inside Dhaka arrived the very next afternoon.',
      createdAt: '2026-11-15T14:20:00Z',
    },
    {
      id: 'rev_103',
      rating: 5,
      name: 'Mahmudul Hasan',
      text: 'Good arch support and clean stitching. Worth the sale price.',
      createdAt: '2026-11-08T11:00:00Z',
    },
  ],
  'dhanmondi-court-low': [
    {
      id: 'rev_201',
      rating: 5,
      name: 'Sadia Islam',
      text: 'Clean neutral look that works with everything. Comfortable out of the box.',
      createdAt: '2026-11-18T16:40:00Z',
    },
  ],
};

export const INITIAL_ORDERS: Array<{ order: OrderTrackResponse; phone: string }> = [
  {
    phone: '01712345678',
    order: {
      orderNumber: 'MRQ-2026-1042',
      status: 'SHIPPED',
      timeline: [
        { status: 'RECEIVED', at: '2026-11-18T09:10:00Z' },
        { status: 'CONFIRMED', at: '2026-11-18T11:30:00Z' },
        { status: 'PREPARING', at: '2026-11-19T08:45:00Z' },
        { status: 'SHIPPED', at: '2026-11-20T14:15:00Z' },
      ],
      courier: 'Steadfast Courier',
      trackingCode: 'SF-8829104',
      items: [
        { name: 'Strider Knit Runner', size: '42', quantity: 1 },
        { name: 'Cushioned Ankle Socks (3-Pack)', size: '42', quantity: 1 },
      ],
      total: 4220,
    },
  },
  {
    phone: '01812345678',
    order: {
      orderNumber: 'MRQ-2026-1001',
      status: 'DELIVERED',
      timeline: [
        { status: 'RECEIVED', at: '2026-11-10T10:00:00Z' },
        { status: 'CONFIRMED', at: '2026-11-10T12:15:00Z' },
        { status: 'PREPARING', at: '2026-11-11T09:00:00Z' },
        { status: 'SHIPPED', at: '2026-11-11T17:30:00Z' },
        { status: 'DELIVERED', at: '2026-11-12T15:20:00Z' },
      ],
      courier: 'Pathao Courier',
      trackingCode: 'PT-441209',
      items: [{ name: 'Dhanmondi Court Low', size: '41', quantity: 1 }],
      total: 3370,
    },
  },
];
