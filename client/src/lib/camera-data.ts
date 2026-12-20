export interface CameraInfo {
  slug: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  image: string;
  features: string[];
  bestFor: string[];
  specs: { label: string; value: string }[];
  faqs: { question: string; answer: string }[];
}

export const cameraCatalog: CameraInfo[] = [
  {
    slug: "indoor",
    name: "Indoor Cameras",
    shortName: "Indoor",
    tagline: "Discreet coverage for the spaces you live and work in.",
    description:
      "Indoor dome and compact cameras are designed to blend into ceilings and corners while keeping an eye on entrances, corridors, cabins and living areas. They are ideal where aesthetics and clear close-range detail matter.",
    image: "/images/projects/office-cctv.svg",
    features: [
      "Compact dome design that blends into interiors",
      "Sharp close-range detail for faces and counters",
      "Two-way audio on select models",
      "Privacy masking for private areas",
    ],
    bestFor: ["Homes", "Offices", "Shops", "Schools", "Clinics"],
    specs: [
      { label: "Resolution", value: "2MP – 8MP" },
      { label: "Lens", value: "2.8mm – 4mm wide angle" },
      { label: "Night vision", value: "Up to 20m IR" },
      { label: "Housing", value: "Indoor dome" },
    ],
    faqs: [
      {
        question: "Can indoor cameras see in the dark?",
        answer:
          "Yes. Most indoor models include infrared LEDs for clear black-and-white footage in low light, with colour night vision available on premium models.",
      },
      {
        question: "Will they record audio?",
        answer:
          "Select models include a microphone. Audio recording can be disabled in settings where it is not permitted.",
      },
    ],
  },
  {
    slug: "outdoor",
    name: "Outdoor Cameras",
    shortName: "Outdoor",
    tagline: "Weatherproof eyes for entrances, perimeters and parking.",
    description:
      "Outdoor bullet and turret cameras are built to handle rain, dust and heat while covering gates, driveways, compounds and open areas. With stronger IR and wider dynamic range, they keep details usable in day and night conditions.",
    image: "/images/projects/home-cctv.svg",
    features: [
      "IP66 / IP67 weather-resistant housings",
      "Long-range IR for night coverage",
      "Wide dynamic range for harsh sunlight",
      "Motion-triggered alerts and zones",
    ],
    bestFor: ["Home perimeter", "Office entrances", "Parking areas", "Factories"],
    specs: [
      { label: "Resolution", value: "2MP – 8MP / 4K" },
      { label: "Night vision", value: "Up to 40m IR" },
      { label: "Protection", value: "IP66 / IP67" },
      { label: "Housing", value: "Bullet / turret" },
    ],
    faqs: [
      {
        question: "Do outdoor cameras need extra protection?",
        answer:
          "Not usually. IP-rated cameras handle direct rain and dust. We still mount them under eaves where possible to extend their life and reduce lens glare.",
      },
      {
        question: "Can they survive a power cut?",
        answer:
          "With a UPS add-on, the recorder and cameras keep running for hours. Our estimator lets you include a UPS in the configuration.",
      },
    ],
  },
  {
    slug: "ptz",
    name: "PTZ Cameras",
    shortName: "PTZ",
    tagline: "Pan, tilt and zoom across large areas with a single camera.",
    description:
      "PTZ (pan-tilt-zoom) cameras move to follow activity and zoom into details from a distance. They are perfect for large compounds, warehouses and parking lots where fixed cameras would need many units to cover the same area.",
    image: "/images/projects/commercial-cctv.svg",
    features: [
      "Motorised pan, tilt and optical zoom",
      "Auto-tracking on supported models",
      "Preset tours and patrol patterns",
      "Long-range IR or laser illumination",
    ],
    bestFor: ["Warehouses", "Parking lots", "Campuses", "Industrial sites"],
    specs: [
      { label: "Resolution", value: "4MP – 8MP" },
      { label: "Zoom", value: "10x – 30x optical" },
      { label: "Movement", value: "360° pan / 90° tilt" },
      { label: "Housing", value: "IP66 outdoor PTZ" },
    ],
    faqs: [
      {
        question: "Does a PTZ camera replace fixed cameras?",
        answer:
          "It complements them. PTZ cameras are great for active areas, while fixed cameras keep constant watch on critical points like gates and cash counters.",
      },
      {
        question: "Can I control it myself?",
        answer:
          "Yes. Authorised users can move the camera from the mobile app or web dashboard, and save presets for quick views.",
      },
    ],
  },
];

export function getCameraInfo(slug: string): CameraInfo | undefined {
  return cameraCatalog.find((camera) => camera.slug === slug);
}
