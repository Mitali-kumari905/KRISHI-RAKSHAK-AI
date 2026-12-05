import { CommunityAlert, CropId, CropInfo } from "../types";

export const CROPS: CropInfo[] = [
  {
    id: "Rice",
    name: "Rice",
    localName: "Monsoon grain",
    season: "Monsoon crop",
    image: "/src/assets/images/crop_rice_1796451212947.jpg",
    shortHint: "Rice leaves, stems & grain",
  },
  {
    id: "Wheat",
    name: "Wheat",
    localName: "Winter grain",
    season: "Winter crop",
    image: "/src/assets/images/crop_wheat_1796451213453.jpg",
    shortHint: "Wheat leaves & grain heads",
  },
  {
    id: "Maize",
    name: "Maize",
    localName: "Corn crop",
    season: "All-season crop",
    image: "/src/assets/images/crop_maize_1796451212547.jpg",
    shortHint: "Corn leaves, stalks & cobs",
  },
  {
    id: "Potato",
    name: "Potato",
    localName: "Root vegetable",
    season: "Winter crop",
    image: "/src/assets/images/crop_potato_1796451214158.jpg",
    shortHint: "Potato leaves & soil ridges",
  },
  {
    id: "Tomato",
    name: "Tomato",
    localName: "Vegetable vine",
    season: "All-season crop",
    image: "/src/assets/images/crop_tomato_1796451213990.jpg",
    shortHint: "Tomato leaves, stems & fruit",
  },
  {
    id: "Mustard",
    name: "Mustard",
    localName: "Oilseed crop",
    season: "Winter crop",
    image: "/src/assets/images/crop_mustard_1796451214993.jpg",
    shortHint: "Yellow flowers, leaves & pods",
  },
];

export function getCropById(id: CropId): CropInfo {
  return CROPS.find((c) => c.id === id) || CROPS[0];
}

export const BIHAR_DISTRICT_LIST = [
  { id: "patna", name: "Patna" },
  { id: "nalanda", name: "Nalanda" },
  { id: "gaya", name: "Gaya" },
  { id: "muzaffarpur", name: "Muzaffarpur" },
  { id: "vaishali", name: "Vaishali" },
  { id: "darbhanga", name: "Darbhanga" },
  { id: "samastipur", name: "Samastipur" },
  { id: "bhagalpur", name: "Bhagalpur" },
  { id: "purnia", name: "Purnia" },
  { id: "begusarai", name: "Begusarai" },
  { id: "rohtas", name: "Rohtas" },
  { id: "saran", name: "Saran" },
];

export const QUICK_SYMPTOMS = [
  "Yellow leaves",
  "Brown or black spots",
  "Holes or chewed leaves",
  "White powder on leaves",
  "Curled or twisted leaves",
  "Wilting or drying plant",
  "Small insects visible",
  "Rotting stem or fruit",
];

export const QUICK_ALERT_PROBLEMS: { label: string; category: "Pest" | "Disease" }[] = [
  { label: "Dark spots or leaf blight", category: "Disease" },
  { label: "Yellow or orange leaf rust", category: "Disease" },
  { label: "White powder on leaves", category: "Disease" },
  { label: "Small insects on flowers or leaves", category: "Pest" },
  { label: "Caterpillars eating leaves", category: "Pest" },
  { label: "Curled leaves with whiteflies", category: "Pest" },
];

// Clearly labelled demonstration reports until live community reporting is connected
export const SAMPLE_COMMUNITY_ALERTS: CommunityAlert[] = [
  {
    id: "demo-1",
    crop: "Potato",
    problemName: "Late Blight",
    category: "Disease",
    district: "Nalanda",
    block: "Biharsharif & Harnaut",
    reportDate: "2 days ago",
    reportCount: 19,
    summary: "Farmers saw dark wet patches on leaf edges after foggy mornings.",
    actionTip: "Check lower leaves each morning and keep soil ridges well drained. Ask your local Agriculture Centre (KVK) if spots spread fast.",
    isDemo: true,
  },
  {
    id: "demo-2",
    crop: "Mustard",
    problemName: "Mustard Aphids",
    category: "Pest",
    district: "Samastipur",
    block: "Pusa & Tajpur",
    reportDate: "3 days ago",
    reportCount: 14,
    summary: "Small green-yellow insects gathered on flower tops during cloudy weather.",
    actionTip: "Check flower shoots each day and remove heavily crowded twig tips early before pods form.",
    isDemo: true,
  },
  {
    id: "demo-3",
    crop: "Wheat",
    problemName: "Yellow Rust Signs",
    category: "Disease",
    district: "Patna",
    block: "Bihta & Danapur",
    reportDate: "4 days ago",
    reportCount: 9,
    summary: "Yellow powdery stripes seen on upper wheat leaves in cool humid areas.",
    actionTip: "Rub a yellow leaf gently with a white cloth to check for yellow dust. Take a photo with AI Crop Doctor.",
    isDemo: true,
  },
  {
    id: "demo-4",
    crop: "Maize",
    problemName: "Fall Armyworm",
    category: "Pest",
    district: "Purnia",
    block: "Kasba & Banmankhi",
    reportDate: "5 days ago",
    reportCount: 16,
    summary: "Ragged holes in young corn top leaves with sawdust-like droppings.",
    actionTip: "Look inside the top leaf funnel early in the morning. Contact your Block Agriculture Office for safe steps.",
    isDemo: true,
  },
  {
    id: "demo-5",
    crop: "Tomato",
    problemName: "Leaf Curl and Whitefly",
    category: "Pest",
    district: "Vaishali",
    block: "Hajipur & Mahua",
    reportDate: "6 days ago",
    reportCount: 11,
    summary: "Young tomato leaves curling upward with tiny white flies under the leaves.",
    actionTip: "Use yellow sticky traps to spot whiteflies early and remove badly curled young plants.",
    isDemo: true,
  },
  {
    id: "demo-6",
    crop: "Rice",
    problemName: "Brown Spot",
    category: "Disease",
    district: "Rohtas",
    block: "Sasaram & Bikramganj",
    reportDate: "1 week ago",
    reportCount: 12,
    summary: "Oval brown spots seen on rice leaves in fields with uneven moisture.",
    actionTip: "Keep balanced soil nutrition and do not let rice fields dry out and crack between waterings.",
    isDemo: true,
  },
];

export interface CropProtectionGuide {
  crop: CropId;
  preventiveSteps: string[];
  safeEarlyCare: string[];
  whenToCallExpert: string[];
}

export const CROP_PROTECTION_GUIDES: Record<CropId, CropProtectionGuide> = {
  Rice: {
    crop: "Rice",
    preventiveSteps: [
      "Plant clean, certified disease-free rice seeds.",
      "Leave enough space between plants so air moves easily.",
      "Do not let stale water stand for too many days; drain briefly when needed.",
      "Keep field borders clear of weeds where insects hide.",
    ],
    safeEarlyCare: [
      "Walk your field twice a week and check both leaf tops and plant bases.",
      "Put T-shaped wooden sticks in the field so birds perch and eat harmful caterpillars.",
      "Remove and destroy badly spotted or dead central shoots away from the field.",
      "Do not mix random chemical sprays on your own.",
    ],
    whenToCallExpert: [
      "Grey diamond spots spread across many plants within 2 to 3 days.",
      "Large patches of rice turn brown and dry up quickly.",
      "More than 1 in 10 stems show dried central shoots.",
    ],
  },
  Wheat: {
    crop: "Wheat",
    preventiveSteps: [
      "Plant rust-tolerant wheat seeds recommended by your local Agriculture Centre (KVK).",
      "Sow on time in November to avoid late heat and disease spikes.",
      "Use balanced fertilizer; too much nitrogen makes soft leaves that attract rust and insects.",
      "Drain extra winter rain water out of low spots quickly.",
    ],
    safeEarlyCare: [
      "Check leaves each morning for yellow or orange dust that rubs off on fingers.",
      "Protect ladybird beetles in the field because they eat wheat aphids naturally.",
      "Avoid watering late in the evening when fog and heavy dew are expected.",
    ],
    whenToCallExpert: [
      "Yellow powdery stripes appear on several rows of wheat leaves.",
      "Groups of small green insects cover young wheat grain heads.",
      "Grain heads turn black and dusty.",
    ],
  },
  Maize: {
    crop: "Maize",
    preventiveSteps: [
      "Plough deeply in summer so sunlight kills hidden pest pupae in the soil.",
      "Plant on raised soil ridges in rainy areas so water does not stand around roots.",
      "Keep rows clear of weeds during the first 30 days.",
      "Grow beans or lentils in the next season to break pest cycles.",
    ],
    safeEarlyCare: [
      "Open the top leaf funnel gently every 3 to 4 days to check for tiny holes or caterpillar droppings.",
      "Pick off and destroy insect egg clusters found under young leaves.",
      "Use insect monitoring traps recommended by your local Agriculture Centre (KVK).",
    ],
    whenToCallExpert: [
      "More than 1 in 10 plants show fresh ragged chewing inside the top funnel.",
      "Stalks rot at the base and fall over after heavy rain.",
      "Long brown dead streaks spread across upper leaves.",
    ],
  },
  Potato: {
    crop: "Potato",
    preventiveSteps: [
      "Always plant healthy, certified seed potatoes—never plant rotting tubers.",
      "Build firm soil ridges so potatoes stay covered and extra rain drains away.",
      "Avoid watering during cold, foggy evenings when Late Blight spreads fastest.",
      "Keep potato plots away from older tomato plots because both share the same blight.",
    ],
    safeEarlyCare: [
      "Check lower leaves every morning during cool, humid, or foggy weeks.",
      "Carefully pick and bury the first few sick leaves away from the field.",
      "Keep soil ridges weed-free so morning sun dries dew off the leaves faster.",
    ],
    whenToCallExpert: [
      "Dark wet patches appear on leaf tips with white fuzz underneath in foggy weather.",
      "Plants droop suddenly even when the soil is moist.",
      "Potatoes show dark sunken rot spots when checked.",
    ],
  },
  Tomato: {
    crop: "Tomato",
    preventiveSteps: [
      "Grow young seedlings under fine insect net to block whiteflies early.",
      "Tie tomato plants to wooden stakes so leaves and fruit stay off wet soil.",
      "Water near the roots instead of splashing water onto the leaves.",
      "Do not plant tomato right after potato or eggplant in the same plot.",
    ],
    safeEarlyCare: [
      "Hang yellow sticky cards around the plot to catch whiteflies and aphids safely.",
      "Remove lower yellow leaves touching the soil so air flows freely.",
      "Remove and dispose of any young plant with severe leaf curl early.",
    ],
    whenToCallExpert: [
      "Many tomatoes show round pest holes or black sunken spots at the bottom.",
      "Whole plants droop and die rapidly in warm weather.",
      "Dark spots spread quickly up the plant after rain.",
    ],
  },
  Mustard: {
    crop: "Mustard",
    preventiveSteps: [
      "Plant mustard on time in late October or early November to avoid heavy insect attacks.",
      "Thin crowded plants so sunlight reaches lower leaves and dries moisture.",
      "Avoid too much nitrogen fertilizer, which makes soft shoots that attract aphids.",
      "Clear old plant stems after harvest so disease spores do not stay in the soil.",
    ],
    safeEarlyCare: [
      "Check yellow flower tops twice a week for groups of tiny green-yellow aphids.",
      "Pluck and bury the first heavily covered twigs before insects spread across the field.",
      "Protect honeybees: never spray during bright daytime hours when bees visit flowers.",
    ],
    whenToCallExpert: [
      "Sticky sap and dense insect clusters cover more than 1 in 5 flower shoots.",
      "Chalky white blisters or twisted swollen stems appear.",
      "Dark round spots spread rapidly on developing seed pods.",
    ],
  },
};
