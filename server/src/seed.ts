import bcrypt from "bcryptjs";
import { connectDB, disconnectDB } from "./db";
import { config } from "./config";
import { Admin } from "./models/Admin";
import { Settings } from "./models/Settings";
import { PricingConfig } from "./models/PricingConfig";
import { Project, ProjectCategory } from "./models/Project";
import { Service } from "./models/Service";
import { Package } from "./models/Package";
import { Testimonial, Banner } from "./models/Testimonial";
import { Product } from "./models/Product";

const projectImages = {
  home: "/images/projects/home-cctv.svg",
  office: "/images/projects/office-cctv.svg",
  commercial: "/images/projects/commercial-cctv.svg",
  industrial: "/images/projects/industrial-cctv.svg",
};

const settingsSeed = {
  key: "settings",
  businessName: "SecureView",
  tagline: "Smart CCTV & Security Solutions",
  phone: "+91 98765 43210",
  whatsapp: "919876543210",
  email: "hello@secureview.in",
  address: "M/s Simran Enterprises, Pelawal, Katkamsandi, Hazaribagh, Jharkhand 825319",
  mapEmbedUrl:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d766.1655880008584!2d85.33933460256632!3d24.012782360721555!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39f49f01f3d89f79%3A0x442abff40eac9edc!2sM%2Fs%20Simran%20Enterprises!5e0!3m2!1sen!2sin!4v1797756445302!5m2!1sen!2sin",
  workingHours: "Mon - Sat, 9:00 AM - 7:00 PM",
  heroHeading: "Smarter Security. Safer Spaces.",
  heroSubheading:
    "Professional CCTV camera installation and smart security solutions for homes, businesses and industries.",
  heroImage: "/images/hero-cctv.svg",
  quotationValidityDays: 15,
  terms: [
    "This quotation is valid for 15 days from the date of issue.",
    "Prices are indicative and subject to change after a physical site inspection.",
    "Cable length beyond the standard scope, civil work and additional hardware are charged separately.",
    "GST is charged as applicable.",
    "Payment terms: 50% advance with order, balance on installation completion.",
    "Product warranty as per manufacturer policy; installation workmanship warranty is 1 year.",
    "Recording retention depends on camera count, resolution and storage capacity.",
  ],
  socialLinks: {
    facebook: "https://facebook.com",
    instagram: "https://instagram.com",
    youtube: "https://youtube.com",
    linkedin: "https://linkedin.com",
  },
  footerText:
    "SecureView designs, installs and maintains CCTV security systems for homes, offices and industry across Bengaluru.",
};

const pricingSeed = {
  key: "pricing",
  currency: "INR",
  taxPercent: 18,
  cameraTypes: [
    { id: "indoor-dome", name: "Indoor Dome Camera", price: 1800, tech: "analog" },
    { id: "outdoor-bullet", name: "Outdoor Bullet Camera", price: 2200, tech: "analog" },
    { id: "ptz", name: "PTZ Camera", price: 6500, tech: "ip" },
    { id: "ip", name: "IP Camera", price: 3200, tech: "ip" },
    { id: "wifi", name: "Wi-Fi Camera", price: 2500, tech: "ip" },
  ],
  resolutions: [
    { id: "2mp", name: "2MP HD", priceAdd: 0 },
    { id: "4mp", name: "4MP", priceAdd: 600 },
    { id: "5mp", name: "5MP", priceAdd: 1200 },
    { id: "8mp", name: "8MP / 4K", priceAdd: 2400 },
  ],
  recorders: [
    { id: "dvr-4", name: "DVR 4 Channel", type: "DVR", channels: 4, price: 3500 },
    { id: "dvr-8", name: "DVR 8 Channel", type: "DVR", channels: 8, price: 5500 },
    { id: "dvr-16", name: "DVR 16 Channel", type: "DVR", channels: 16, price: 9500 },
    { id: "nvr-8", name: "NVR 8 Channel", type: "NVR", channels: 8, price: 8500 },
    { id: "nvr-16", name: "NVR 16 Channel", type: "NVR", channels: 16, price: 14500 },
    { id: "nvr-32", name: "NVR 32 Channel", type: "NVR", channels: 32, price: 24000 },
  ],
  storage: [
    { id: "500gb", label: "500GB", sizeGB: 500, price: 2500 },
    { id: "1tb", label: "1TB", sizeGB: 1000, price: 4200 },
    { id: "2tb", label: "2TB", sizeGB: 2000, price: 7000 },
    { id: "4tb", label: "4TB", sizeGB: 4000, price: 12000 },
  ],
  addons: [
    { id: "cable", key: "cable", name: "3+1 Cable & Wiring", price: 1740, unit: "per8Cameras", required: true, autoGroup: "", maxCameras: 0, tech: "analog" },
    { id: "cat6", key: "cable-ip", name: "Cat 6 Cable", price: 3000, unit: "per8Cameras", required: true, autoGroup: "", maxCameras: 0, tech: "ip" },
    { id: "junction", key: "junction", name: "Junction Box 4x4", price: 40, unit: "perCamera", required: true, autoGroup: "", maxCameras: 0, tech: "all" },
    { id: "bnc-dc", key: "connector", name: "BNC & DC Connector", price: 50, unit: "perCamera", required: true, autoGroup: "", maxCameras: 0, tech: "analog" },
    { id: "labour", key: "labour", name: "Installation Labour", price: 500, unit: "perCamera", required: true, autoGroup: "", maxCameras: 0, tech: "all" },
    { id: "power-5a", key: "power", name: "Power Supply 12V 5A", price: 680, unit: "fixed", required: false, autoGroup: "power", maxCameras: 4, tech: "analog" },
    { id: "power-10a", key: "power", name: "Power Supply 12V 10A", price: 980, unit: "fixed", required: false, autoGroup: "power", maxCameras: 8, tech: "analog" },
    { id: "power-20a", key: "power", name: "Power Supply 12V 20A", price: 1650, unit: "fixed", required: false, autoGroup: "power", maxCameras: 0, tech: "analog" },
    { id: "poe-4", key: "poe", name: "PoE Switch 4 Port", price: 1500, unit: "fixed", required: false, autoGroup: "poe", maxCameras: 4, tech: "ip" },
    { id: "poe-8", key: "poe", name: "PoE Switch 8 Port", price: 2500, unit: "per8Cameras", required: false, autoGroup: "poe", maxCameras: 0, tech: "ip" },
    { id: "rj45", key: "rj45", name: "RJ45 Connector", price: 40, unit: "perCamera", required: true, autoGroup: "", maxCameras: 0, tech: "ip" },
    { id: "remote", key: "remote", name: "Remote Mobile Viewing", price: 550, unit: "fixed", required: false, autoGroup: "", maxCameras: 0, tech: "all" },
    { id: "networking", key: "networking", name: "Networking", price: 1200, unit: "fixed", required: false, autoGroup: "", maxCameras: 0, tech: "all" },
    { id: "rack", key: "rack", name: "Rack & Accessories", price: 1150, unit: "fixed", required: false, autoGroup: "", maxCameras: 0, tech: "all" },
    { id: "ups", key: "ups", name: "UPS / Backup", price: 3500, unit: "fixed", required: false, autoGroup: "", maxCameras: 0, tech: "all" },
  ],
  installation: { baseFee: 0, perCamera: 0 },
  customStoragePerGB: 8,
};

const categoriesSeed = [
  { name: "Residential", slug: "residential", order: 1 },
  { name: "Corporate", slug: "corporate", order: 2 },
  { name: "Commercial", slug: "commercial", order: 3 },
  { name: "Industrial", slug: "industrial", order: 4 },
];

const projectsSeed = [
  {
    title: "Home CCTV Installation",
    slug: "home-cctv-installation",
    category: "Residential",
    location: "Whitefield, Bengaluru",
    coverImage: projectImages.home,
    gallery: [projectImages.home, "/images/hero-cctv.svg"],
    cameraCount: 8,
    cameraTypes: ["Outdoor Bullet", "Indoor Dome"],
    installationDetails:
      "8 × 4MP IP cameras · 8-channel NVR · 2TB surveillance storage · 14-day recording",
    description:
      "A complete perimeter and indoor security setup for a duplex family home. We covered the entrance gate, driveway, living areas and children's room with discreet cabling and mobile viewing for every family member.",
    highlights: [
      "Full perimeter and indoor coverage",
      "Mobile viewing for the whole family",
      "Night vision up to 30 metres",
      "Concealed, weather-proof cabling",
    ],
    featured: true,
    published: true,
    order: 1,
  },
  {
    title: "Office CCTV Installation",
    slug: "office-cctv-installation",
    category: "Corporate",
    location: "Electronic City, Bengaluru",
    coverImage: projectImages.office,
    gallery: [projectImages.office],
    cameraCount: 16,
    cameraTypes: ["Indoor Dome", "PTZ", "IP Camera"],
    installationDetails:
      "16 × 4MP cameras · 16-channel NVR · 4TB storage · Access control integration",
    description:
      "Security for a 120-seat software office across two floors, covering reception, workstations, server room and entry points. The system integrates with access control and gives the facilities team a single live dashboard.",
    highlights: [
      "Reception, server room and floor coverage",
      "Access control integration",
      "Central live monitoring dashboard",
      "Privacy masking for workstations",
    ],
    featured: true,
    published: true,
    order: 2,
  },
  {
    title: "Commercial CCTV Project",
    slug: "commercial-cctv-project",
    category: "Commercial",
    location: "MG Road, Bengaluru",
    coverImage: projectImages.commercial,
    gallery: [projectImages.commercial],
    cameraCount: 24,
    cameraTypes: ["Outdoor Bullet", "PTZ", "IP Camera"],
    installationDetails:
      "24 × 5MP cameras · 32-channel NVR · 8TB storage · Central monitoring station",
    description:
      "A retail and hospitality complex with multiple entry points, parking and a shared central monitoring station. PTZ cameras cover the parking area while fixed cameras watch the storefronts and cash counters.",
    highlights: [
      "Central monitoring for multiple outlets",
      "PTZ parking coverage",
      "Cash counter and storefront views",
      "90-day evidence retention",
    ],
    featured: true,
    published: true,
    order: 3,
  },
  {
    title: "Industrial CCTV Project",
    slug: "industrial-cctv-project",
    category: "Industrial",
    location: "Peenya Industrial Area, Bengaluru",
    coverImage: projectImages.industrial,
    gallery: [projectImages.industrial],
    cameraCount: 32,
    cameraTypes: ["Outdoor Bullet", "PTZ", "IP Camera"],
    installationDetails:
      "32 × 4K cameras · 32-channel NVR · 12TB RAID storage · 24×7 monitoring room",
    description:
      "Large-scale surveillance for a manufacturing unit and warehouse. Explosion-proof housings guard the production line, thermal-sensitive areas and loading docks, with a dedicated 24×7 monitoring room.",
    highlights: [
      "Production line and loading dock coverage",
      "12TB RAID storage with redundancy",
      "Dedicated monitoring room setup",
      "Dust and vibration resistant mounting",
    ],
    featured: true,
    published: true,
    order: 4,
  },
];

const solutionsSeed = [
  {
    title: "Home Security",
    slug: "home-security",
    icon: "House",
    image: projectImages.home,
    shortDescription: "Smart, discreet CCTV for your family, entrance and driveway.",
    features: ["Indoor & outdoor cameras", "Mobile viewing", "Night vision", "Motion alerts"],
  },
  {
    title: "Office Security",
    slug: "office-security",
    icon: "Building2",
    image: projectImages.office,
    shortDescription: "Protect your workplace, server room and reception areas.",
    features: ["Reception monitoring", "Server room access", "Attendance insights", "Access control"],
  },
  {
    title: "Shop Security",
    slug: "shop-security",
    icon: "Store",
    image: projectImages.commercial,
    shortDescription: "Watch your storefront, billing counter and stock area.",
    features: ["Counter coverage", "Shoplifting deterrence", "Multi-outlet view", "Staff monitoring"],
  },
  {
    title: "School Security",
    slug: "school-security",
    icon: "GraduationCap",
    image: projectImages.office,
    shortDescription: "Safe campuses with entry, corridor and playground coverage.",
    features: ["Gate monitoring", "Corridor coverage", "Child-safe practices", "Parent communication"],
  },
  {
    title: "Hospital Security",
    slug: "hospital-security",
    icon: "HeartPulse",
    image: projectImages.office,
    shortDescription: "Discreet surveillance for wards, entrances and pharmacies.",
    features: ["Ward & corridor views", "Pharmacy monitoring", "Emergency exit coverage", "Privacy zones"],
  },
  {
    title: "Factory Security",
    slug: "factory-security",
    icon: "Factory",
    image: projectImages.industrial,
    shortDescription: "Industrial-grade surveillance for production and safety.",
    features: ["Production line views", "Safety monitoring", "Wide-area PTZ", "Dust-resistant mounts"],
  },
  {
    title: "Warehouse Security",
    slug: "warehouse-security",
    icon: "Warehouse",
    image: projectImages.industrial,
    shortDescription: "Track stock movement, docks and dark corners at scale.",
    features: ["Loading dock coverage", "Aisle cameras", "Motion alerts", "Long retention"],
  },
  {
    title: "Commercial Security",
    slug: "commercial-security",
    icon: "Building",
    image: projectImages.commercial,
    shortDescription: "Complete surveillance for complexes, malls and showrooms.",
    features: ["Central monitoring", "Parking coverage", "Multi-site dashboards", "Evidence retention"],
  },
];

const servicesSeed = [
  {
    title: "CCTV Installation & Setup",
    slug: "cctv-installation",
    icon: "Wrench",
    shortDescription: "Design, cabling, mounting and configuration done right the first time.",
    features: ["Site survey & camera plan", "Clean concealed cabling", "Mobile app setup", "Testing & handover"],
  },
  {
    title: "Annual Maintenance (AMC)",
    slug: "annual-maintenance",
    icon: "ShieldCheck",
    shortDescription: "Scheduled health checks, cleaning and priority repairs for your system.",
    features: ["Quarterly inspections", "Lens cleaning", "Firmware updates", "Priority support"],
  },
  {
    title: "Remote Monitoring",
    slug: "remote-monitoring",
    icon: "Smartphone",
    shortDescription: "See what matters from anywhere with a secure mobile and web dashboard.",
    features: ["Live view", "Playback & exports", "Motion notifications", "Multi-user access"],
  },
  {
    title: "Security Audit & Consultation",
    slug: "security-audit",
    icon: "ClipboardCheck",
    shortDescription: "An independent review of your premises with a practical camera plan.",
    features: ["Risk assessment", "Camera placement plan", "Budget recommendation", "Vendor-neutral advice"],
  },
];

const packagesSeed = [
  {
    name: "Basic CCTV Setup",
    slug: "basic-cctv-setup",
    recommendedFor: "1-2 BHK homes & small shops",
    cameraQty: 4,
    resolution: "2MP",
    storage: "500GB",
    features: ["4 HD cameras", "4-channel DVR", "Basic installation", "Mobile app setup", "1 year warranty"],
    startingPrice: 18999,
    popular: false,
    published: true,
    order: 1,
  },
  {
    name: "Standard CCTV Setup",
    slug: "standard-cctv-setup",
    recommendedFor: "3 BHK homes, offices & retail",
    cameraQty: 8,
    resolution: "4MP",
    storage: "1TB",
    features: ["8 HD cameras", "8-channel NVR", "1TB storage", "Remote viewing", "Full installation", "1 year warranty"],
    startingPrice: 34999,
    popular: true,
    published: true,
    order: 2,
  },
  {
    name: "Premium CCTV Setup",
    slug: "premium-cctv-setup",
    recommendedFor: "Large homes, showrooms & schools",
    cameraQty: 16,
    resolution: "5MP",
    storage: "2TB",
    features: ["16 HD cameras", "16-channel NVR", "2TB storage", "PTZ camera included", "UPS backup", "2 year warranty"],
    startingPrice: 64999,
    popular: false,
    published: true,
    order: 3,
  },
  {
    name: "Enterprise CCTV Setup",
    slug: "enterprise-cctv-setup",
    recommendedFor: "Factories, warehouses & campuses",
    cameraQty: 32,
    resolution: "8MP / 4K",
    storage: "4TB",
    features: ["32 4K cameras", "32-channel NVR", "4TB RAID storage", "Central monitoring", "Network design", "Priority support"],
    startingPrice: 129999,
    popular: false,
    published: true,
    order: 4,
  },
];

const testimonialsSeed = [
  {
    name: "Ananya Rao",
    rating: 5,
    review:
      "The team planned the camera positions properly and explained every option. Mobile viewing works perfectly and the cabling is invisible. Very professional.",
    projectType: "Home CCTV · Whitefield",
    order: 1,
  },
  {
    name: "Vikram Shetty",
    rating: 5,
    review:
      "We had 16 cameras installed across our office in two days. The quotation matched the final invoice and access control integration was seamless.",
    projectType: "Office CCTV · Electronic City",
    order: 2,
  },
  {
    name: "Priya Nair",
    rating: 5,
    review:
      "The estimator gave me a realistic budget before the site visit. What impressed me most was the neat installation and the follow-up support.",
    projectType: "Shop CCTV · Indiranagar",
    order: 3,
  },
  {
    name: "Rahul Mehta",
    rating: 4,
    review:
      "Solid industrial installation. The monitoring room setup and RAID storage were handled by people who clearly know what they are doing.",
    projectType: "Factory CCTV · Peenya",
    order: 4,
  },
];

const bannersSeed = [
  {
    title: "Smarter Security. Safer Spaces.",
    subtitle:
      "Professional CCTV camera installation and smart security solutions for homes, businesses and industries.",
    image: "/images/hero-cctv.svg",
    link: "/projects",
    placement: "hero",
    active: true,
    order: 1,
  },
  {
    title: "Know your CCTV cost in minutes",
    subtitle: "Configure your cameras, storage and installation online and download a detailed quotation.",
    image: "",
    link: "/estimator",
    placement: "estimator",
    active: true,
    order: 2,
  },
];

const domeFrames = Array.from(
  { length: 8 },
  (_, index) => `/images/products/dome-${index + 1}.svg`
);

const productsSeed = [
  {
    name: "4MP Indoor Dome Camera",
    slug: "4mp-indoor-dome-camera",
    category: "Camera",
    brand: "SecureView",
    tech: "analog",
    coverImage: "/images/products/dome-1.svg",
    spinImages: domeFrames,
    gallery: ["/images/products/dome-1.svg"],
    shortDescription:
      "A discreet 4MP dome camera for living rooms, reception areas and corridors.",
    description:
      "The 4MP Indoor Dome Camera blends into any ceiling while delivering sharp, colour-rich footage. Its wide-angle lens covers an entire room, and infrared LEDs keep the picture clear in complete darkness.\n\nIdeal for homes, clinics, offices and retail floors. Supports mobile viewing, motion alerts and privacy masking for private areas.",
    specs: [
      "Resolution: 4MP (2560 × 1440)",
      "Lens: 2.8mm wide angle",
      "Night vision: Up to 30m IR",
      "Housing: Indoor dome, IK08",
      "Power: 12V DC / PoE",
      "Storage: NVR / DVR",
    ],
    features: [
      "Sharp 4MP detail for faces and counters",
      "Infrared night vision",
      "Privacy masking for private areas",
      "Mobile app live view",
    ],
    published: true,
    order: 1,
  },
  {
    name: "5MP Outdoor Bullet Camera",
    slug: "5mp-outdoor-bullet-camera",
    category: "Camera",
    brand: "SecureView",
    tech: "analog",
    coverImage: "/images/products/bullet-camera.svg",
    spinImages: [],
    gallery: [],
    shortDescription: "Weatherproof 5MP bullet camera for gates, driveways and perimeters.",
    description:
      "Built for the outdoors, this 5MP bullet camera handles rain, dust and harsh sunlight while keeping details usable. Long-range infrared covers driveways and gates at night.\n\nA sturdy metal housing and IP67 protection make it a reliable choice for homes, factories and commercial compounds.",
    specs: [
      "Resolution: 5MP",
      "Protection: IP67 weatherproof",
      "Night vision: Up to 40m IR",
      "Lens: 4mm",
      "Power: 12V DC / PoE",
      "Housing: Metal bullet",
    ],
    features: [
      "IP67 weather protection",
      "Long-range night vision",
      "Wide dynamic range",
      "Motion-triggered alerts",
    ],
    published: true,
    order: 2,
  },
  {
    name: "8 Channel NVR",
    slug: "8-channel-nvr",
    category: "NVR",
    brand: "SecureView",
    coverImage: "/images/products/nvr.svg",
    spinImages: [],
    gallery: [],
    shortDescription: "Network video recorder for up to 8 IP cameras with 4K support.",
    description:
      "The 8 Channel NVR records and manages footage from up to eight IP cameras. It supports 4K decoding on the HDMI output, mobile and web viewing, and a single SATA bay for surveillance-grade storage.\n\nDesigned to sit quietly in a rack or shelf with low power consumption.",
    specs: [
      "Channels: 8",
      "Resolution: Up to 8MP / 4K decoding",
      "Storage: 1 × SATA up to 8TB",
      "Network: 1 × Gigabit Ethernet",
      "Video output: HDMI / VGA",
      "Power: 12V DC",
    ],
    features: [
      "4K HDMI output",
      "Mobile and web viewing",
      "Smart motion detection",
      "Low power consumption",
    ],
    published: true,
    order: 3,
  },
  {
    name: "4 Channel DVR",
    slug: "4-channel-dvr",
    category: "DVR",
    brand: "SecureView",
    coverImage: "/images/products/dvr.svg",
    spinImages: [],
    gallery: [],
    shortDescription: "Compact 4 channel DVR for analog HD camera systems.",
    description:
      "A compact digital video recorder for small homes and shops running up to four analog HD cameras. It includes a simple on-screen menu, mobile viewing and a single hard disk bay.\n\nWorks with the 3+1 cable and BNC/DC connectors included in our analog estimates.",
    specs: [
      "Channels: 4",
      "Resolution: Up to 5MP",
      "Storage: 1 × SATA up to 6TB",
      "Video output: HDMI / VGA",
      "Power: 12V DC",
    ],
    features: [
      "Plug-and-play with analog HD cameras",
      "HDMI and VGA output",
      "Mobile remote viewing",
      "Simple on-screen setup",
    ],
    published: true,
    order: 4,
  },
];

/**
 * Idempotent seed: inserts defaults only when records don't exist, so admin
 * edits are never overwritten by a restart.
 */
export async function runSeed(): Promise<void> {
  const adminEmail = config.adminEmail.toLowerCase();
  const existingAdmin = await Admin.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await Admin.create({
      name: "SecureView Admin",
      email: adminEmail,
      passwordHash: await bcrypt.hash(config.adminPassword, 10),
      role: "admin",
    });
    console.log(`Admin account created: ${adminEmail}`);
  }

  await Settings.findOneAndUpdate(
    { key: "settings" },
    { $setOnInsert: settingsSeed },
    { upsert: true, setDefaultsOnInsert: true }
  );

  await PricingConfig.findOneAndUpdate(
    { key: "pricing" },
    { $setOnInsert: pricingSeed },
    { upsert: true, setDefaultsOnInsert: true }
  );

  for (const category of categoriesSeed) {
    await ProjectCategory.updateOne(
      { slug: category.slug },
      { $setOnInsert: category },
      { upsert: true }
    );
  }

  for (const project of projectsSeed) {
    await Project.updateOne({ slug: project.slug }, { $setOnInsert: project }, { upsert: true });
  }

  for (const solution of solutionsSeed) {
    await Service.updateOne(
      { slug: solution.slug },
      {
        $setOnInsert: {
          ...solution,
          kind: "solution",
          description: solution.shortDescription,
          published: true,
          order: solutionsSeed.indexOf(solution) + 1,
        },
      },
      { upsert: true }
    );
  }

  for (const service of servicesSeed) {
    await Service.updateOne(
      { slug: service.slug },
      {
        $setOnInsert: {
          ...service,
          kind: "service",
          image: "",
          description: service.shortDescription,
          published: true,
          order: servicesSeed.indexOf(service) + 1,
        },
      },
      { upsert: true }
    );
  }

  for (const pkg of packagesSeed) {
    await Package.updateOne({ slug: pkg.slug }, { $setOnInsert: pkg }, { upsert: true });
  }

  for (const testimonial of testimonialsSeed) {
    await Testimonial.updateOne(
      { name: testimonial.name, projectType: testimonial.projectType },
      { $setOnInsert: { ...testimonial, published: true, avatar: "" } },
      { upsert: true }
    );
  }

  for (const banner of bannersSeed) {
    await Banner.updateOne(
      { title: banner.title, placement: banner.placement },
      { $setOnInsert: banner },
      { upsert: true }
    );
  }

  for (const product of productsSeed) {
    await Product.updateOne({ slug: product.slug }, { $setOnInsert: product }, { upsert: true });
  }

  console.log("Seed check complete.");
}

if (require.main === module) {
  (async () => {
    await connectDB();
    await runSeed();
    await disconnectDB();
    process.exit(0);
  })().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
