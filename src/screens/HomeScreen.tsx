import {
  Camera,
  CloudRain,
  Users,
  Layers,
  ShieldCheck,
  History,
  ArrowRight,
  PhoneCall,
} from "lucide-react";
import { CROPS } from "../data/agriData";
import { CropId, ScreenId } from "../types";
import { CropPhoto } from "../components/CropPhoto";
import { FeatureArt } from "../components/FeatureArt";
import { VoiceButton } from "../components/VoiceButton";

interface HomeScreenProps {
  onNavigate: (screen: ScreenId) => void;
  onStartCropCheck: (crop: CropId) => void;
  savedReportsCount: number;
}

export function HomeScreen({
  onNavigate,
  onStartCropCheck,
  savedReportsCount,
}: HomeScreenProps) {
  const homeVoiceScript =
    "Welcome to Krishi Rakshak AI. Protecting Crops, Empowering Farmers. Tap Check Crop Photo to take a picture of a sick leaf and find pests or diseases. You can also check Bihar weather risk, nearby farmer alerts, soil health, safe crop protection, and your saved crop history.";

  return (
    <div className="space-y-8 md:space-y-10">
      {/* Hero Banner & Dominant Focal Anchor: AI Crop Doctor */}
      <section className="bg-white border border-[#DDE4D7] rounded-3xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-semibold text-[#15803D]">
                  Bihar Farmer Crop Protection
                </p>
                <VoiceButton
                  text={homeVoiceScript}
                  label="Listen to Guide"
                  variant="quiet"
                />
              </div>

              <div className="space-y-2">
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#142218] leading-[1.1]">
                  KRISHI RAKSHAK AI
                </h1>
                <p className="text-lg sm:text-xl font-medium text-[#37513D]">
                  Protecting Crops, Empowering Farmers.
                </p>
              </div>

              <p className="text-base text-[#4B5D50] max-w-xl leading-relaxed">
                Take a clear photo of your Rice, Wheat, Maize, Potato, Tomato, or Mustard plant.
                Find pests, diseases, or nutrient shortages quickly in simple steps.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate("doctor")}
                className="inline-flex items-center justify-center gap-3 min-h-[56px] px-7 py-3.5 rounded-2xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-base sm:text-lg transition-colors cursor-pointer active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                <Camera className="w-6 h-6 shrink-0" aria-hidden="true" />
                <span>Check Crop Photo Now</span>
                <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate("weather")}
                className="inline-flex items-center justify-center gap-2.5 min-h-[56px] px-6 py-3.5 rounded-2xl bg-[#F1F5EE] hover:bg-[#E4EDE0] text-[#142218] font-semibold text-base transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <CloudRain className="w-5 h-5 text-[#0369A1] shrink-0" aria-hidden="true" />
                <span>Today&apos;s Weather Risk</span>
              </button>
            </div>
          </div>

          {/* Photographic Crop Collage Visual */}
          <div className="lg:col-span-5 bg-[#EEF3EA] p-4 sm:p-5 flex flex-col justify-between gap-3">
            <div className="grid grid-cols-3 gap-2.5 h-full min-h-[210px]">
              {CROPS.map((crop) => (
                <button
                  key={crop.id}
                  type="button"
                  onClick={() => onStartCropCheck(crop.id)}
                  className="group relative rounded-2xl overflow-hidden bg-[#DDE7D6] text-left cursor-pointer min-h-[96px] focus-visible:ring-2 focus-visible:ring-[#15803D]"
                  aria-label={`Check ${crop.name} crop`}
                >
                  <CropPhoto
                    src={crop.image}
                    alt={`${crop.name} crop growing in field`}
                    label={crop.name}
                    className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                  <div className="absolute bottom-2 left-2.5 right-2">
                    <span className="block text-sm font-bold text-white leading-tight">
                      {crop.name}
                    </span>
                    <span className="block text-[11px] text-white/90">
                      {crop.season}
                    </span>
                  </div>
                </button>
              ))}
            </div>
            <p className="text-xs font-medium text-[#455548] text-center">
              Tap any crop photo above to start AI Crop Doctor right away
            </p>
          </div>
        </div>
      </section>

      {/* Large Picture-Based Navigation Grid */}
      <section aria-labelledby="home-tools-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="home-tools-heading" className="text-2xl sm:text-3xl font-bold text-[#142218]">
              Choose What You Need
            </h2>
            <p className="text-sm sm:text-base text-[#4B5D50] mt-1">
              Large picture buttons for fast, easy crop care.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {/* 1. AI Crop Doctor */}
          <button
            type="button"
            onClick={() => onNavigate("doctor")}
            className="group flex flex-col text-left bg-white border-2 border-[#15803D] rounded-2xl overflow-hidden hover:bg-[#F7FBF8] transition-colors cursor-pointer active:scale-[0.99]"
          >
            <div className="relative h-36 w-full overflow-hidden bg-[#E5EFE1]">
              <CropPhoto
                src={CROPS[0].image}
                alt="Rice plant leaves ready for AI camera check"
                label="AI Crop Doctor"
                className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
              <div className="absolute bottom-3 left-4 flex items-center gap-2 text-white">
                <Camera className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span className="text-sm font-bold">Main Tool · Camera Check</span>
              </div>
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold text-[#142218]">AI Crop Doctor</h3>
                <p className="text-sm text-[#4B5D50] mt-1 leading-relaxed">
                  Take or upload a leaf photo to find pests, diseases, or nutrient problems.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#15803D]">
                <span>Open Camera Check</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </div>
          </button>

          {/* 2. Weather & Disease Risk */}
          <button
            type="button"
            onClick={() => onNavigate("weather")}
            className="group flex flex-col text-left bg-white border border-[#DDE4D7] hover:border-[#15803D] rounded-2xl overflow-hidden transition-colors cursor-pointer active:scale-[0.99]"
          >
            <div className="h-36 w-full overflow-hidden">
              <FeatureArt type="weather" />
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold text-[#142218]">Weather &amp; Disease Risk</h3>
                <p className="text-sm text-[#4B5D50] mt-1 leading-relaxed">
                  Check live Bihar district weather and crop risk warnings before disease starts.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D]">
                <CloudRain className="w-4 h-4" aria-hidden="true" />
                <span>View Weather Risk</span>
              </span>
            </div>
          </button>

          {/* 3. Community Disease Alerts */}
          <button
            type="button"
            onClick={() => onNavigate("alerts")}
            className="group flex flex-col text-left bg-white border border-[#DDE4D7] hover:border-[#15803D] rounded-2xl overflow-hidden transition-colors cursor-pointer active:scale-[0.99]"
          >
            <div className="h-36 w-full overflow-hidden">
              <FeatureArt type="alerts" />
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold text-[#142218]">Community Alerts</h3>
                <p className="text-sm text-[#4B5D50] mt-1 leading-relaxed">
                  See sample nearby farmer reports across Bihar districts by crop and date.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D]">
                <Users className="w-4 h-4" aria-hidden="true" />
                <span>See Nearby Reports</span>
              </span>
            </div>
          </button>

          {/* 4. Soil Health */}
          <button
            type="button"
            onClick={() => onNavigate("soil")}
            className="group flex flex-col text-left bg-white border border-[#DDE4D7] hover:border-[#15803D] rounded-2xl overflow-hidden transition-colors cursor-pointer active:scale-[0.99]"
          >
            <div className="h-36 w-full overflow-hidden">
              <FeatureArt type="soil" />
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold text-[#142218]">Soil Health</h3>
                <p className="text-sm text-[#4B5D50] mt-1 leading-relaxed">
                  Enter simple soil signs to tell nutrient shortages apart from crop diseases.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D]">
                <Layers className="w-4 h-4" aria-hidden="true" />
                <span>Check Soil Nutrients</span>
              </span>
            </div>
          </button>

          {/* 5. Crop Protection */}
          <button
            type="button"
            onClick={() => onNavigate("protection")}
            className="group flex flex-col text-left bg-white border border-[#DDE4D7] hover:border-[#15803D] rounded-2xl overflow-hidden transition-colors cursor-pointer active:scale-[0.99]"
          >
            <div className="h-36 w-full overflow-hidden">
              <FeatureArt type="protection" />
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold text-[#142218]">Crop Protection</h3>
                <p className="text-sm text-[#4B5D50] mt-1 leading-relaxed">
                  Simple prevention steps, safe early care, and Bihar KVK expert help.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D]">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Open Protection Guide</span>
              </span>
            </div>
          </button>

          {/* 6. Crop History */}
          <button
            type="button"
            onClick={() => onNavigate("history")}
            className="group flex flex-col text-left bg-white border border-[#DDE4D7] hover:border-[#15803D] rounded-2xl overflow-hidden transition-colors cursor-pointer active:scale-[0.99]"
          >
            <div className="h-36 w-full overflow-hidden">
              <FeatureArt type="history" />
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold text-[#142218]">Saved Crop History</h3>
                <p className="text-sm text-[#4B5D50] mt-1 leading-relaxed">
                  View your saved plant photos and past reports anytime, even offline.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] tabular-nums">
                <History className="w-4 h-4" aria-hidden="true" />
                <span>
                  {savedReportsCount === 0
                    ? "View Saved Reports"
                    : `${savedReportsCount} Saved ${savedReportsCount === 1 ? "Report" : "Reports"}`}
                </span>
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* Farmer Helpline Strip */}
      <section className="bg-[#EEF4EB] border border-[#D4E0CD] rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-[#142218]">
            Need an Agriculture Officer in Bihar?
          </h2>
          <p className="text-sm text-[#455548]">
            Toll-Free Farmer Helpline: <strong className="tabular-nums text-[#142218]">1800-180-1551</strong> · Daily 6:00 AM – 10:00 PM · Always confirm pesticide dosage with your local Agriculture Expert Centre (KVK) or Block Agriculture Officer.
          </p>
        </div>
        <a
          href="tel:18001801551"
          className="inline-flex items-center justify-center gap-2 min-h-[52px] px-5 py-3 rounded-xl bg-white border border-[#C6D5BE] hover:bg-[#F7FBF6] text-[#142218] font-bold text-sm transition-colors whitespace-nowrap shrink-0"
        >
          <PhoneCall className="w-5 h-5 text-[#15803D]" aria-hidden="true" />
          <span>Call 1800-180-1551</span>
        </a>
      </section>
    </div>
  );
}
