export interface SocialLinks {
  facebook: string;
  instagram: string;
  youtube: string;
  linkedin: string;
}

export interface Settings {
  _id?: string;
  businessName: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  mapEmbedUrl: string;
  workingHours: string;
  heroHeading: string;
  heroSubheading: string;
  heroImage: string;
  quotationValidityDays: number;
  terms: string[];
  socialLinks: SocialLinks;
  footerText: string;
}

export interface Project {
  _id: string;
  title: string;
  slug: string;
  category: string;
  location: string;
  coverImage: string;
  gallery: string[];
  cameraCount: number;
  cameraTypes: string[];
  installationDetails: string;
  description: string;
  highlights: string[];
  featured: boolean;
  published: boolean;
  order: number;
  createdAt?: string;
}

export interface ProjectCategory {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  order: number;
}

export interface Service {
  _id: string;
  title: string;
  slug: string;
  kind: "solution" | "service";
  icon: string;
  image: string;
  shortDescription: string;
  description: string;
  features: string[];
  published: boolean;
  order: number;
}

export interface Package {
  _id: string;
  name: string;
  slug: string;
  recommendedFor: string;
  cameraQty: number;
  resolution: string;
  storage: string;
  features: string[];
  startingPrice: number;
  popular: boolean;
  published: boolean;
  order: number;
}

export interface Testimonial {
  _id: string;
  name: string;
  avatar: string;
  rating: number;
  review: string;
  projectType: string;
  published: boolean;
  order: number;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  category: string;
  brand: string;
  tech: "" | "analog" | "ip";
  coverImage: string;
  spinImages: string[];
  gallery: string[];
  shortDescription: string;
  description: string;
  specs: string[];
  features: string[];
  published: boolean;
  order: number;
  createdAt?: string;
}

export interface Banner {
  _id: string;
  title: string;
  subtitle: string;
  image: string;
  link: string;
  placement: "hero" | "promo" | "estimator";
  active: boolean;
  order: number;
}

export interface CameraType {
  id: string;
  name: string;
  price: number;
  tech: "analog" | "ip";
}

export interface Resolution {
  id: string;
  name: string;
  priceAdd: number;
}

export interface Recorder {
  id: string;
  name: string;
  type: "DVR" | "NVR";
  channels: number;
  price: number;
}

export interface StorageOption {
  id: string;
  label: string;
  sizeGB: number;
  price: number;
}

export interface Addon {
  id: string;
  key: string;
  name: string;
  price: number;
  unit: "perCamera" | "fixed" | "per8Cameras";
  required: boolean;
  autoGroup: string;
  maxCameras: number;
  tech: "all" | "analog" | "ip";
}

export interface PricingConfig {
  _id?: string;
  currency: string;
  taxPercent: number;
  cameraTypes: CameraType[];
  resolutions: Resolution[];
  recorders: Recorder[];
  storage: StorageOption[];
  addons: Addon[];
  installation: { baseFee: number; perCamera: number };
  customStoragePerGB: number;
}

export interface HomeData {
  settings: Settings | null;
  banners: Banner[];
  projects: Project[];
  solutions: Service[];
  services: Service[];
  packages: Package[];
  testimonials: Testimonial[];
  categories: ProjectCategory[];
  products: Product[];
}

export interface EstimateItem {
  label: string;
  detail: string;
  qty: number;
  unitPrice: number;
  amount: number;
}

export interface EstimateConfig {
  location: string;
  cameraQty: number;
  cameraLines: { cameraTypeId: string; cameraTypeName: string; qty: number }[];
  cameraTypeId: string;
  cameraTypeName: string;
  resolutionId: string;
  resolutionName: string;
  recorderId: string;
  recorderName: string;
  storageId: string;
  storageName: string;
  addonIds: string[];
  addonNames: string[];
}

export interface EstimateResult {
  items: EstimateItem[];
  subtotal: number;
  taxPercent: number;
  taxAmount: number;
  total: number;
  taxIncluded: boolean;
  currency: string;
  config: EstimateConfig;
}

export interface QuotationCustomer {
  name: string;
  mobile: string;
  email: string;
  address: string;
  notes: string;
}

export interface Quotation {
  _id: string;
  quotationNo: string;
  accessToken?: string;
  customer: QuotationCustomer;
  config: EstimateConfig;
  items: EstimateItem[];
  subtotal: number;
  taxPercent: number;
  taxAmount: number;
  total: number;
  taxIncluded: boolean;
  currency: string;
  validityDays: number;
  validUntil: string;
  status: "generated" | "sent" | "accepted" | "expired";
  createdAt: string;
}

export interface QuotationResponse {
  quotation: Quotation;
  pdfUrl: string;
  whatsappMessage: string;
}

export const LEAD_STATUSES = [
  "New",
  "Contacted",
  "Follow-up",
  "Site Visit Scheduled",
  "Quotation Sent",
  "Converted",
  "Closed",
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export interface Lead {
  _id: string;
  name: string;
  mobile: string;
  email: string;
  address: string;
  source: "estimator" | "contact" | "site-visit" | "whatsapp" | "package";
  message: string;
  configSummary: string;
  estimatedAmount: number;
  quotationNo: string;
  status: LeadStatus;
  notes: string;
  createdAt: string;
}

export interface ContactMessage {
  _id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pages: number;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
}

export interface DashboardData {
  counts: {
    projects: number;
    services: number;
    packages: number;
    testimonials: number;
    quotations: number;
    leads: number;
    newLeads: number;
    unreadMessages: number;
  };
  quotationValue: number;
  convertedLeads: number;
  recentLeads: Lead[];
  recentQuotations: Quotation[];
  leadsByStatus: { _id: string; count: number }[];
}

export interface ReportsData {
  quotationMonthly: { _id: { year: number; month: number }; count: number; value: number }[];
  leadsByStatus: { _id: string; count: number }[];
  topCameras: { _id: string; count: number; value: number }[];
  totals: { count: number; value: number; average: number };
}

export interface AnalyticsData {
  periodDays: number;
  summary: {
    pageviews: number;
    uniqueVisitors: number;
    estimateViews: number;
    estimateAttempts: number;
    quotations: number;
    conversionRate: number;
  };
  today: {
    pageviews: number;
    uniqueVisitors: number;
    estimateAttempts: number;
  };
  daily: { date: string; pageviews: number; estimateAttempts: number; visitors: number }[];
  topCities: {
    city: string;
    region: string;
    country: string;
    visitors: number;
    pageviews: number;
    estimateAttempts: number;
  }[];
  topPages: { path: string; views: number; visitors: number }[];
  recentEvents: {
    id: string;
    type: "pageview" | "estimate_attempt";
    path: string;
    referrer: string;
    city: string;
    region: string;
    country: string;
    device: string;
    details: string;
    amount: number;
    visitor: string;
    createdAt: string;
  }[];
  recentQuotations: {
    _id: string;
    quotationNo: string;
    customer: { name: string; mobile: string };
    total: number;
    createdAt: string;
  }[];
}
