import { useMemo, useState } from "react";
import {
  Layers,
  Camera,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
} from "lucide-react";
import { CropId } from "../types";
import { VoiceButton } from "../components/VoiceButton";
import { CropPhotoPicker } from "../components/CropPhotoPicker";

interface SoilHealthScreenProps {
  onStartCropCheck: (crop: CropId) => void;
}

type SoilType = "Loamy Soil" | "Clay Soil" | "Sandy Soil";
type DrainageType = "Water drains well" | "Water stands in field" | "Soil is very dry";
type PhLevel = "Not tested" | "Acidic (Below 6.0)" | "Balanced (6.5 - 7.5)" | "Alkaline (Above 8.0)";

const LEAF_SIGNS = [
  { id: "pale_old", label: "Lower leaves turning pale yellow evenly" },
  { id: "purple", label: "Purple or reddish leaf edges" },
  { id: "burnt_edge", label: "Brown, dry, or burnt leaf edges" },
  { id: "green_veins", label: "Yellow leaf with dark green lines (young leaves)" },
  { id: "stunted", label: "Short, weak plants with slow growth" },
  { id: "scattered_spots", label: "Scattered dark spots, rings, or white powder" },
];

export function SoilHealthScreen({ onStartCropCheck }: SoilHealthScreenProps) {
  const [crop, setCrop] = useState<CropId>("Rice");
  const [soilType, setSoilType] = useState<SoilType>("Loamy Soil");
  const [drainage, setDrainage] = useState<DrainageType>("Water drains well");
  const [soilPh, setSoilPh] = useState<PhLevel>("Not tested");
  const [selectedSigns, setSelectedSigns] = useState<string[]>(["pale_old"]);

  const toggleSign = (id: string) => {
    setSelectedSigns((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const assessment = useMemo(() => {
    const findings: { title: string; meaning: string; safeStep: string }[] = [];
    let looksLikeDisease = false;

    if (selectedSigns.includes("scattered_spots")) {
      looksLikeDisease = true;
    }

    if (selectedSigns.includes("pale_old")) {
      findings.push({
        title: "Possible Nitrogen Shortage",
        meaning:
          "When lower leaves turn pale yellow evenly across the field, the crop may need nitrogen or standing water may be blocking the roots.",
        safeStep:
          "Mix well-rotted farm compost into the soil before planting and follow your Soil Health Card advice instead of guessing extra fertilizer.",
      });
    }

    if (selectedSigns.includes("purple")) {
      findings.push({
        title: "Possible Phosphorus Shortage",
        meaning:
          "Purple or reddish leaves on young plants in cool winter weather often point to low phosphorus in the soil.",
        safeStep:
          "Ask your local Block Soil Testing Lab for a soil test and apply balanced nutrients before planting.",
      });
    }

    if (selectedSigns.includes("burnt_edge")) {
      findings.push({
        title: "Possible Potassium Shortage",
        meaning:
          "Dry brown edges on older leaves often appear when soil potassium is low. Low potassium also makes leaves weaker against diseases.",
        safeStep:
          "Add organic compost and check potassium on your Soil Health Card before the next crop.",
      });
    }

    if (selectedSigns.includes("green_veins") || soilPh === "Alkaline (Above 8.0)") {
      findings.push({
        title: "Possible Zinc or Iron Shortage",
        meaning:
          "Yellow leaves with dark green lines on young shoots are common in alkaline soils in Bihar.",
        safeStep:
          "Confirm with your local Agriculture Expert Centre (KVK) or Soil Health Card before adding zinc or iron.",
      });
    }

    if (selectedSigns.includes("stunted") || drainage === "Water stands in field") {
      findings.push({
        title: "Root Stress From Standing Water",
        meaning:
          "Even rich soil cannot feed roots when water stands too long in the field. Roots need air to absorb plant food.",
        safeStep:
          "Dig shallow drainage channels to let extra water flow out of the field.",
      });
    }

    if (soilType === "Sandy Soil" && drainage === "Soil is very dry") {
      findings.push({
        title: "Low Moisture and Organic Matter",
        meaning:
          "Sandy soil loses water and plant nutrients quickly. Dry roots cannot pick up food from the soil.",
        safeStep:
          "Add farm compost or green manure crops and give lighter, more regular watering.",
      });
    }

    if (soilPh === "Acidic (Below 6.0)") {
      findings.push({
        title: "Acidic Soil Lock-up",
        meaning:
          "Acidic soil makes it harder for plant roots to take in phosphorus and calcium naturally.",
        safeStep:
          "Show your soil test report to your Block Agriculture Officer for safe soil treatment advice.",
      });
    }

    if (findings.length === 0 && !looksLikeDisease) {
      findings.push({
        title: "Basic Soil Care Looks Good",
        meaning:
          "No clear nutrient shortage signs were chosen. Testing your soil every 2 years keeps your field healthy.",
        safeStep:
          "Get a Soil Health Card from your local agriculture office and add compost between seasons.",
      });
    }

    return { findings, looksLikeDisease };
  }, [selectedSigns, soilType, drainage, soilPh]);

  const voiceSummary = `Soil Health Check for ${crop}. ${
    assessment.looksLikeDisease
      ? "Warning: Scattered spots or white powder usually mean a crop disease, not a soil problem. Please take a leaf photo in AI Crop Doctor. "
      : ""
  }${assessment.findings.map((f) => `${f.title}. ${f.meaning}`).join(" ")}`;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#142218]">
            Soil Health &amp; Nutrient Check
          </h1>
          <p className="text-sm sm:text-base text-[#4B5D50] mt-1">
            Tap your crop photo, soil type, and leaf signs. No typing needed.
          </p>
        </div>
        <VoiceButton text={voiceSummary} label="Listen to Advice" variant="primary" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Picture-Based & Zero-Typing Soil Form */}
        <section className="lg:col-span-6 bg-white border border-[#DDE4D7] rounded-2xl p-5 sm:p-6 space-y-6">
          {/* 1. Picture-Based Crop Selector */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#142218]">1. Tap Your Crop Photo</h2>
              <span className="text-sm font-bold text-[#15803D]">Selected: {crop}</span>
            </div>
            <CropPhotoPicker
              selected={crop}
              onSelect={(val) => {
                if (val !== "All") setCrop(val);
              }}
              compact
              label="Select crop for soil check"
            />
          </div>

          {/* 2. Soil Type */}
          <div className="space-y-2.5">
            <h2 className="text-lg font-bold text-[#142218]">2. Tap Your Soil Type</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(["Loamy Soil", "Clay Soil", "Sandy Soil"] as SoilType[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSoilType(type)}
                  aria-pressed={soilType === type}
                  className={`min-h-[52px] px-4 py-3 rounded-xl text-sm font-bold cursor-pointer transition-colors ${
                    soilType === type
                      ? "bg-[#15803D] text-white"
                      : "bg-[#F3F6F1] text-[#142218] hover:bg-[#E4EDE0] border border-[#CFD9C8]"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Field Water & Drainage */}
          <div className="space-y-2.5">
            <h2 className="text-lg font-bold text-[#142218]">3. Tap Field Water Level</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(["Water drains well", "Water stands in field", "Soil is very dry"] as DrainageType[]).map(
                (item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setDrainage(item)}
                    aria-pressed={drainage === item}
                    className={`min-h-[52px] px-4 py-3 rounded-xl text-sm font-bold cursor-pointer transition-colors ${
                      drainage === item
                        ? "bg-[#15803D] text-white"
                        : "bg-[#F3F6F1] text-[#142218] hover:bg-[#E4EDE0] border border-[#CFD9C8]"
                    }`}
                  >
                    {item}
                  </button>
                )
              )}
            </div>
          </div>

          {/* 4. Optional Soil Test pH */}
          <div className="space-y-2.5">
            <h2 className="text-lg font-bold text-[#142218]">
              4. Soil pH (From Your Soil Card, Optional)
            </h2>
            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  "Not tested",
                  "Acidic (Below 6.0)",
                  "Balanced (6.5 - 7.5)",
                  "Alkaline (Above 8.0)",
                ] as PhLevel[]
              ).map((ph) => (
                <button
                  key={ph}
                  type="button"
                  onClick={() => setSoilPh(ph)}
                  aria-pressed={soilPh === ph}
                  className={`min-h-[50px] px-3.5 py-2.5 rounded-xl text-sm font-bold cursor-pointer transition-colors ${
                    soilPh === ph
                      ? "bg-[#15803D] text-white"
                      : "bg-[#F3F6F1] text-[#142218] hover:bg-[#E4EDE0] border border-[#CFD9C8]"
                  }`}
                >
                  {ph}
                </button>
              ))}
            </div>
          </div>

          {/* 5. Visible Leaf Signs */}
          <div className="space-y-2.5">
            <h2 className="text-lg font-bold text-[#142218]">
              5. Tap Any Leaf Signs You See
            </h2>
            <div className="space-y-2.5">
              {LEAF_SIGNS.map((sign) => {
                const active = selectedSigns.includes(sign.id);
                return (
                  <button
                    key={sign.id}
                    type="button"
                    onClick={() => toggleSign(sign.id)}
                    aria-pressed={active}
                    className={`w-full text-left min-h-[54px] px-4 py-3 rounded-xl text-sm sm:text-base font-medium flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      active
                        ? "bg-[#EAF5EE] border-2 border-[#15803D] text-[#142218] font-bold"
                        : "bg-[#F7F9F5] border border-[#CFD9C8] text-[#2B3D30] hover:bg-[#EEF3EB]"
                    }`}
                  >
                    <span>{sign.label}</span>
                    {active && <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right: Nutrient Guidance & Disease Distinction */}
        <div className="lg:col-span-6 space-y-5">
          {/* Clear Visual Warning if disease signs selected */}
          {assessment.looksLikeDisease && (
            <section
              role="alert"
              className="bg-[#FEF2F2] border-2 border-[#FCA5A5] rounded-2xl p-5 space-y-4"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#FEE2E2] text-[#B91C1C] flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-6 h-6" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-[#991B1B]">
                    Warning: This Looks Like a Crop Disease
                  </h2>
                  <p className="text-sm text-[#7F1D1D] mt-1 leading-relaxed">
                    Scattered dark spots, rings, or white powder usually come from fungus or pests—not soil nutrients. Adding fertilizer will not fix a disease.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onStartCropCheck(crop)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[52px] px-5 py-3 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white font-bold text-sm sm:text-base cursor-pointer"
              >
                <Camera className="w-5 h-5" aria-hidden="true" />
                <span>Check {crop} Leaf Photo in AI Crop Doctor</span>
              </button>
            </section>
          )}

          {/* Likely Soil / Nutrient Guidance */}
          <section className="bg-white border border-[#DDE4D7] rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Layers className="w-6 h-6 text-[#15803D] shrink-0" aria-hidden="true" />
              <h2 className="text-xl font-bold text-[#142218]">
                Possible Soil &amp; Nutrient Meaning ({crop})
              </h2>
            </div>

            <div className="space-y-4">
              {assessment.findings.map((item, idx) => (
                <div
                  key={idx}
                  className="pt-4 first:pt-0 border-t first:border-t-0 border-[#E8EEE4] space-y-1.5"
                >
                  <h3 className="text-base font-bold text-[#142218]">{item.title}</h3>
                  <p className="text-sm sm:text-base text-[#35493B] leading-relaxed">{item.meaning}</p>
                  <p className="text-sm sm:text-base text-[#166534] font-semibold leading-relaxed">
                    Safe next step: {item.safeStep}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Nutrient Problem vs Disease Comparison */}
          <section className="bg-[#F2F6F0] border border-[#D4E0CD] rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#15803D] shrink-0" aria-hidden="true" />
              <h2 className="text-lg font-bold text-[#142218]">
                Nutrient Shortage vs. Crop Disease
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="bg-white border border-[#DDE4D7] rounded-xl p-4 space-y-2">
                <h3 className="font-bold text-[#B45309]">Usually a Soil Nutrient Problem</h3>
                <ul className="list-disc pl-4 space-y-1.5 text-[#35493B]">
                  <li>Yellowing looks smooth and even on both sides of the leaf.</li>
                  <li>Affects many plants together across a wide patch.</li>
                  <li>No insects, eggs, or white fungus seen on leaves.</li>
                  <li>Shows up slowly over 1 to 2 weeks.</li>
                </ul>
              </div>

              <div className="bg-white border border-[#DDE4D7] rounded-xl p-4 space-y-2">
                <h3 className="font-bold text-[#B91C1C]">Usually a Pest or Disease</h3>
                <ul className="list-disc pl-4 space-y-1.5 text-[#35493B]">
                  <li>Random dark spots, holes, chewed edges, or white powder.</li>
                  <li>Starts on a few plants first and spreads to nearby plants.</li>
                  <li>May show tiny insects, worms, or sticky sap under leaves.</li>
                  <li>Spreads fast after rain or heavy fog.</li>
                </ul>
              </div>
            </div>

            <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm font-medium text-[#4B5D50]">
                Not sure which one your plant has?
              </span>
              <button
                type="button"
                onClick={() => onStartCropCheck(crop)}
                className="inline-flex items-center justify-center gap-2 min-h-[50px] px-5 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-bold cursor-pointer whitespace-nowrap shrink-0"
              >
                <Camera className="w-5 h-5" aria-hidden="true" />
                <span>Take a Leaf Photo</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
