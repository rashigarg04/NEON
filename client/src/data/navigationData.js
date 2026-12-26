export const DELIVERY_LOCATIONS = [
  { code: 'IN', label: 'India', hub: 'Mumbai / Delhi' },
  { code: 'US', label: 'United States', hub: 'Los Angeles / NY' },
  { code: 'GB', label: 'United Kingdom', hub: 'London / Felixstowe' },
  { code: 'DE', label: 'Germany', hub: 'Hamburg / Frankfurt' },
  { code: 'AE', label: 'United Arab Emirates', hub: 'Dubai / Jebel Ali' },
  { code: 'SG', label: 'Singapore', hub: 'Port of Singapore' },
  { code: 'JP', label: 'Japan', hub: 'Tokyo / Yokohama' },
  { code: 'CN', label: 'China', hub: 'Shanghai / Shenzhen' },
];

export const LANGUAGES = [
  { code: 'en', label: 'English', region: 'Global' },
  { code: 'de', label: 'Deutsch', region: 'EU' },
  { code: 'fr', label: 'Français', region: 'EU / Africa' },
  { code: 'es', label: 'Español', region: 'Americas / EU' },
  { code: 'ar', label: 'العربية', region: 'MENA' },
  { code: 'zh', label: '中文', region: 'APAC' },
  { code: 'hi', label: 'हिन्दी', region: 'South Asia' },
];

export const CURRENCIES = [
  { code: 'USD', symbol: '$', label: 'US Dollar' },
  { code: 'EUR', symbol: '€', label: 'Euro' },
  { code: 'GBP', symbol: '£', label: 'British Pound' },
  { code: 'INR', symbol: '₹', label: 'Indian Rupee' },
  { code: 'AED', symbol: 'د.إ', label: 'UAE Dirham' },
  { code: 'JPY', symbol: '¥', label: 'Japanese Yen' },
];

export const PRODUCT_CATEGORIES = [
  'Machinery, Tools & Industrial Equipment',
  'Electronics & Electrical Equipment',
  'Agriculture & Agricultural Commodities',
  'Food, Fruits & Beverages',
  'Medical, Healthcare & Pharmaceuticals',
  'Automobiles & Automotive Components',
  'Chemicals & Petrochemical Products',
  'Metals, Minerals & Raw Materials',
  'Textiles, Apparel & Garments',
  'Furniture, Home & Interior Products',
  'Construction & Building Materials',
  'Packaging & Paper Products',
  'Consumer Goods & General Merchandise',
  'Renewable Energy & Power Equipment',
  'Safety & Protective Equipment',
  'Marine, Shipping & Logistics Equipment',
];

export const DISCOVERY_TABS = [
  {
    id: 'ai',
    label: 'AI Mode',
    placeholder:
      'Describe what you need to source, target specs, MOQ, or destination port...',
    helper: 'Smart sourcing assistant query preview (API integration ready)',
    buttonLabel: 'Ask AI',
  },
  {
    id: 'products',
    label: 'Products',
    placeholder:
      'Search global products (e.g., Industrial Machinery, Medical Equipment)...',
    helper: 'Direct product catalog discovery across verified export listings',
    buttonLabel: 'Search',
  },
  {
    id: 'manufacturers',
    label: 'Manufacturers',
    placeholder:
      'Search verified manufacturers, OEM/ODM factories, or ISO certifications...',
    helper: 'Connect directly with audited factories and wholesale exporters',
    buttonLabel: 'Find Suppliers',
  },
  {
    id: 'worldwide',
    label: 'Worldwide',
    placeholder:
      'Search by country, export hub, HS code, or international trade corridor...',
    helper: 'Explore cross-border trade routes and regional sourcing hubs',
    buttonLabel: 'Explore Global',
  },
];

export const SEARCH_SUGGESTIONS = {
  ai: [
    'ISO-certified CNC machine suppliers shipping to Rotterdam',
    'Bulk organic spices export with phytosanitary certificate',
    'Low MOQ medical diagnostic equipment manufacturers',
    'Automotive brake pad OEM factories in Asia & Europe',
    'Solar inverter wholesale pricing for commercial projects',
  ],
  products: [
    'Industrial Machinery',
    'Electronic Components',
    'Agricultural Products',
    'Medical Equipment',
    'Automotive Parts',
    'Stainless Steel Fasteners',
    'Solar Energy Inverters',
  ],
  manufacturers: [
    'Industrial Machinery OEM',
    'Electronic Components Factory',
    'Medical Equipment Exporter',
    'Automotive Parts Supplier',
    'Agricultural Bulk Processor',
  ],
  worldwide: [
    'Export from India to Europe',
    'Electronics hubs in Shenzhen & Taipei',
    'Machinery exporters in Germany',
    'Re-export logistics via Dubai (Jebel Ali)',
    'Port of Singapore transshipment',
  ],
};

export const INITIAL_RECENT_SEARCHES = [
  'Industrial Machinery',
  'Electronic Components',
  'Medical Equipment',
];
