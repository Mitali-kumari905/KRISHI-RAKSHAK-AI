import { useEffect, useState } from "react";
import {
  Home,
  Camera,
  CloudRain,
  Users,
  History,
  ArrowLeft,
  Menu,
  X,
  Layers,
  ShieldCheck,
  Type as TypeIcon,
  PhoneCall,
} from "lucide-react";
import { CropId, SavedCropReport, ScreenId } from "./types";
import { deleteCropReport, getAllSavedReports, saveCropReport } from "./lib/storage";
import { stopSpeaking } from "./lib/speech";
import { HomeScreen } from "./screens/HomeScreen";
import { CropDoctorScreen } from "./screens/CropDoctorScreen";
import { WeatherScreen } from "./screens/WeatherScreen";
import { CommunityAlertsScreen } from "./screens/CommunityAlertsScreen";
import { SoilHealthScreen } from "./screens/SoilHealthScreen";
import { CropProtectionScreen } from "./screens/CropProtectionScreen";
import { CropHistoryScreen } from "./screens/CropHistoryScreen";

const SCREEN_TITLES: Record<ScreenId, string> = {
  home: "KRISHI RAKSHAK AI",
  doctor: "AI Crop Doctor",
  weather: "Weather & Risk",
  alerts: "Community Alerts",
  soil: "Soil Health",
  protection: "Crop Protection",
  history: "Crop History",
};

const DESKTOP_NAV_LINKS: { id: ScreenId; label: string }[] = [
  { id: "weather", label: "Weather" },
  { id: "alerts", label: "Alerts" },
  { id: "soil", label: "Soil" },
  { id: "protection", label: "Care Guide" },
  { id: "history", label: "History" },
];

const ALL_MENU_ITEMS: {
  id: ScreenId;
  title: string;
  subtitle: string;
  icon: typeof Home;
}[] = [
  { id: "home", title: "Home", subtitle: "Main picture menu", icon: Home },
  { id: "doctor", title: "AI Crop Doctor", subtitle: "Check a crop photo", icon: Camera },
  { id: "weather", title: "Weather & Risk", subtitle: "Live weather warnings", icon: CloudRain },
  { id: "alerts", title: "Community Alerts", subtitle: "Nearby sample reports", icon: Users },
  { id: "soil", title: "Soil Health", subtitle: "Nutrients vs. disease", icon: Layers },
  { id: "protection", title: "Crop Protection", subtitle: "Safe care & expert help", icon: ShieldCheck },
  { id: "history", title: "Saved History", subtitle: "Offline saved reports", icon: History },
];

export default function App() {
  const [activeScreen, setActiveScreen] = useState<ScreenId>("home");
  const [activeCrop, setActiveCrop] = useState<CropId>("Rice");
  const [savedReports, setSavedReports] = useState<SavedCropReport[]>([]);
  const [loadingReports, setLoadingReports] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [largeText, setLargeText] = useState<boolean>(() => {
    try {
      return localStorage.getItem("krishi_large_text") === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle("large-text", largeText);
    try {
      localStorage.setItem("krishi_large_text", String(largeText));
    } catch {
      // Ignore storage errors
    }
  }, [largeText]);

  useEffect(() => {
    let mounted = true;
    getAllSavedReports()
      .then((items) => {
        if (mounted) setSavedReports(items);
      })
      .finally(() => {
        if (mounted) setLoadingReports(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const navigateTo = (screen: ScreenId, crop?: CropId) => {
    stopSpeaking();
    setMobileMenuOpen(false);
    if (crop) {
      setActiveCrop(crop);
    }
    setActiveScreen(screen);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleStartCropCheck = (crop: CropId) => {
    navigateTo("doctor", crop);
  };

  const handleSaveReport = async (report: SavedCropReport) => {
    await saveCropReport(report);
    setSavedReports((prev) => [report, ...prev.filter((r) => r.id !== report.id)]);
  };

  const handleDeleteReport = async (id: string) => {
    await deleteCropReport(id);
    setSavedReports((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8F5] text-[#142218]">
      {/* Skip link for keyboard and screen-reader accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded-xl focus:bg-[#15803D] focus:text-white focus:font-bold"
      >
        Skip to main content
      </a>

      {/* Top Bar: Clean 3-Zone Contract on Desktop, Compact App Bar (48px) on Mobile */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#DDE4D7]">
        {/* Desktop Header */}
        <div className="hidden md:flex items-center justify-between gap-8 max-w-7xl mx-auto px-6 h-16">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateTo("home")}
            className="font-display text-xl font-extrabold tracking-tight text-[#142218] hover:text-[#15803D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            KRISHI RAKSHAK AI
          </button>

          {/* Zone 2: 5 Concise Single-Line Text Navigation Links */}
          <nav aria-label="Primary navigation" className="flex items-center gap-7 text-sm font-semibold text-[#455548]">
            {DESKTOP_NAV_LINKS.map((link) => {
              const isCurrent = activeScreen === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => navigateTo(link.id)}
                  aria-current={isCurrent ? "page" : undefined}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isCurrent
                      ? "border-[#15803D] text-[#15803D]"
                      : "border-transparent hover:text-[#142218] hover:border-[#B8C7B2]"
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <button
            type="button"
            onClick={() => navigateTo("doctor")}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Camera className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Check Crop</span>
          </button>
        </div>

        {/* Mobile Compact Top Bar (48px) */}
        <div className="flex md:hidden items-center justify-between px-4 h-12">
          {activeScreen === "home" ? (
            <span className="font-display text-base font-extrabold tracking-tight text-[#15803D] whitespace-nowrap shrink-0">
              KRISHI RAKSHAK AI
            </span>
          ) : (
            <button
              type="button"
              onClick={() => navigateTo("home")}
              className="inline-flex items-center gap-1.5 min-h-[44px] -ml-2 px-2 text-sm font-bold text-[#142218] cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" aria-hidden="true" />
              <span>Home</span>
            </button>
          )}

          {activeScreen !== "home" && (
            <span className="font-display text-sm font-bold text-[#142218] truncate px-2">
              {SCREEN_TITLES[activeScreen]}
            </span>
          )}

          <button
            type="button"
            onClick={() => navigateTo("doctor")}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-lg bg-[#15803D] text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Scan</span>
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main
        id="main-content"
        className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-24 md:pb-12 space-y-5"
      >
        {/* Lightweight Non-Sticky Reading Accessibility Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E5ECE0]">
          <p className="text-xs sm:text-sm font-medium text-[#4B5D50]">
            Simple English · Tap any Listen button to hear instructions aloud
          </p>
          <button
            type="button"
            onClick={() => setLargeText((prev) => !prev)}
            aria-pressed={largeText}
            className={`inline-flex items-center gap-2 min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              largeText
                ? "bg-[#142218] text-white"
                : "bg-white border border-[#CFD9C8] hover:bg-[#EEF4EB] text-[#142218]"
            }`}
          >
            <TypeIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{largeText ? "Text Size: Large" : "Make Text Larger"}</span>
          </button>
        </div>

        {activeScreen === "home" && (
          <HomeScreen
            onNavigate={navigateTo}
            onStartCropCheck={handleStartCropCheck}
            savedReportsCount={savedReports.length}
          />
        )}

        {activeScreen === "doctor" && (
          <CropDoctorScreen
            initialCrop={activeCrop}
            onSaveReport={handleSaveReport}
            onNavigate={navigateTo}
          />
        )}

        {activeScreen === "weather" && (
          <WeatherScreen onStartCropCheck={handleStartCropCheck} />
        )}

        {activeScreen === "alerts" && (
          <CommunityAlertsScreen onStartCropCheck={handleStartCropCheck} />
        )}

        {activeScreen === "soil" && (
          <SoilHealthScreen onStartCropCheck={handleStartCropCheck} />
        )}

        {activeScreen === "protection" && (
          <CropProtectionScreen
            initialCrop={activeCrop}
            onStartCropCheck={handleStartCropCheck}
          />
        )}

        {activeScreen === "history" && (
          <CropHistoryScreen
            reports={savedReports}
            loading={loadingReports}
            onDeleteReport={handleDeleteReport}
            onNavigate={navigateTo}
          />
        )}
      </main>

      {/* Quiet Desktop Footer */}
      <footer className="hidden md:block border-t border-[#DDE4D7] bg-white">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-[#546759]">
          <p className="font-semibold text-[#142218]">
            KRISHI RAKSHAK AI · Protecting Crops, Empowering Farmers
          </p>
          <p>
            AI visual guidance for Bihar crops · Always confirm pesticide dosage with your local Agriculture Expert Centre (KVK) or Farmer Helpline (1800-180-1551)
          </p>
        </div>
      </footer>

      {/* Mobile Full-Menu Bottom Sheet (All 7 Screens Reachable From Anywhere) */}
      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end"
          role="dialog"
          aria-modal="true"
          aria-label="All app screens"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-full bg-white rounded-t-3xl p-5 pb-safe max-h-[85vh] overflow-y-auto space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-[#CFD9C8] rounded-full mx-auto" />
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#142218]">All Farming Tools</h2>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="min-w-[44px] min-h-[44px] rounded-xl bg-[#F3F6F1] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {ALL_MENU_ITEMS.map((item) => {
                const Icon = item.icon;
                const current = activeScreen === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    className={`w-full min-h-[58px] px-4 py-3 rounded-2xl flex items-center gap-3.5 text-left transition-colors cursor-pointer ${
                      current
                        ? "bg-[#15803D] text-white"
                        : "bg-[#F7F9F5] border border-[#DDE4D7] text-[#142218] active:bg-[#EAF3E6]"
                    }`}
                  >
                    <Icon className="w-6 h-6 shrink-0" aria-hidden="true" />
                    <div>
                      <p className="text-base font-bold leading-tight">{item.title}</p>
                      <p className={`text-xs mt-0.5 ${current ? "text-white/90" : "text-[#4B5D50]"}`}>
                        {item.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="pt-2 border-t border-[#E6ECE1] flex flex-col gap-2.5">
              <a
                href="tel:18001801551"
                className="w-full min-h-[52px] px-4 py-3 rounded-2xl bg-[#EEF5EB] border border-[#CFE0C8] text-[#142218] font-bold text-sm flex items-center justify-center gap-2"
              >
                <PhoneCall className="w-5 h-5 text-[#15803D]" aria-hidden="true" />
                <span>Call Toll-Free Farmer Helpline: 1800-180-1551</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Fixed Mobile Bottom Thumb Navigation (60px height — combined 108px stays under 15% mobile sticky cap) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#DDE4D7] pb-safe"
      >
        <div className="grid grid-cols-5 h-[60px] items-center">
          {(
            [
              { id: "home", label: "Home", icon: Home },
              { id: "doctor", label: "Doctor", icon: Camera },
              { id: "weather", label: "Weather", icon: CloudRain },
              { id: "history", label: "History", icon: History },
            ] as { id: ScreenId; label: string; icon: typeof Home }[]
          ).map((item) => {
            const Icon = item.icon;
            const active = activeScreen === item.id && !mobileMenuOpen;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center justify-center min-h-[50px] gap-0.5 transition-colors cursor-pointer ${
                  active ? "text-[#15803D] font-bold" : "text-[#4B5D50] font-medium"
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span className="text-[11px] leading-none">{item.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-expanded={mobileMenuOpen}
            className={`flex flex-col items-center justify-center min-h-[50px] gap-0.5 transition-colors cursor-pointer ${
              mobileMenuOpen || activeScreen === "alerts" || activeScreen === "soil" || activeScreen === "protection"
                ? "text-[#15803D] font-bold"
                : "text-[#4B5D50] font-medium"
            }`}
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
            <span className="text-[11px] leading-none">All Tools</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
