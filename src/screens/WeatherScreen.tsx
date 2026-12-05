import { useEffect, useState } from "react";
import {
  CloudRain,
  Sun,
  Cloud,
  CloudLightning,
  CloudFog,
  Droplets,
  Wind,
  AlertTriangle,
  Info,
  Camera,
  RefreshCw,
  CheckCircle2,
  Thermometer,
  LocateFixed,
  ShieldCheck,
} from "lucide-react";
import { BIHAR_DISTRICT_LIST, getCropById } from "../data/agriData";
import { CropId, RiskFactorDetail, WeatherResponse } from "../types";
import { CropPhoto } from "../components/CropPhoto";
import { CropPhotoPicker } from "../components/CropPhotoPicker";
import { VoiceButton } from "../components/VoiceButton";

interface WeatherScreenProps {
  onStartCropCheck: (crop: CropId) => void;
}

function WeatherConditionIcon({
  condition,
  className = "w-7 h-7",
}: {
  condition: "sunny" | "cloudy" | "rain" | "storm" | "fog";
  className?: string;
}) {
  if (condition === "sunny") return <Sun className={`${className} text-[#D97706]`} aria-hidden="true" />;
  if (condition === "rain") return <CloudRain className={`${className} text-[#0284C7]`} aria-hidden="true" />;
  if (condition === "storm") return <CloudLightning className={`${className} text-[#B45309]`} aria-hidden="true" />;
  if (condition === "fog") return <CloudFog className={`${className} text-[#64748B]`} aria-hidden="true" />;
  return <Cloud className={`${className} text-[#475569]`} aria-hidden="true" />;
}

function formatShortDay(isoDate: string, idx: number): string {
  if (idx === 0) return "Today";
  if (idx === 1) return "Tomorrow";
  try {
    const d = new Date(`${isoDate}T00:00:00`);
    return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  } catch {
    return isoDate;
  }
}

function formatObservedTime(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function factorColor(status: RiskFactorDetail["status"]): string {
  if (status === "High") return "text-[#B91C1C]";
  if (status === "Medium") return "text-[#B45309]";
  return "text-[#15803D]";
}

export function WeatherScreen({ onStartCropCheck }: WeatherScreenProps) {
  const [district, setDistrict] = useState<string>("patna");
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [gpsNote, setGpsNote] = useState<string | null>(null);
  const [selectedCropFilter, setSelectedCropFilter] = useState<CropId | "All">("All");
  const [weather, setWeather] = useState<WeatherResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadWeather = async (dist: string, coords: { lat: number; lon: number } | null) => {
    setLoading(true);
    setError(null);
    try {
      const query = coords
        ? `lat=${encodeURIComponent(coords.lat)}&lon=${encodeURIComponent(coords.lon)}`
        : `district=${encodeURIComponent(dist)}`;
      const res = await fetch(`/api/weather?${query}`);
      const data = (await res.json()) as WeatherResponse & { error?: string };
      if (!res.ok || data.error) {
        throw new Error(data.error || "Could not load live weather right now.");
      }
      setWeather(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load live weather right now. Please check your internet connection."
      );
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWeather(district, gpsCoords);
  }, [district, gpsCoords]);

  const handleSelectDistrict = (distId: string) => {
    setGpsCoords(null);
    setGpsNote(null);
    setDistrict(distId);
  };

  const handleUseMyLocation = () => {
    setGpsNote(null);
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setGpsNote("GPS location is not available on this device. Please choose your Bihar district below.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsCoords({
          lat: Number(pos.coords.latitude.toFixed(4)),
          lon: Number(pos.coords.longitude.toFixed(4)),
        });
      },
      () => {
        setGpsNote("Location permission was denied. Showing your selected Bihar district instead.");
      },
      { timeout: 8000 }
    );
  };

  const filteredRisks = weather
    ? selectedCropFilter === "All"
      ? weather.risks
      : weather.risks.filter((r) => r.crop === selectedCropFilter)
    : [];

  const weatherSpeech = weather
    ? `Live weather for ${weather.district}. Temperature is ${weather.current.tempC} degrees, humidity is ${weather.current.humidity} percent with morning peak up to ${weather.current.peakHumidity} percent, and today's rainfall is ${weather.current.todayRainMm} millimeters with a ${weather.current.rainProb} percent rain chance. Remember, environmental weather risk is not a confirmed crop disease. Check your leaves in AI Crop Doctor if you see spots or insects.`
    : "Check live Bihar weather and crop-specific environmental disease risks.";

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#142218]">
            Weather &amp; Disease Risk
          </h1>
          <p className="text-sm sm:text-base text-[#4B5D50] mt-1">
            Live temperature, humidity, and rainfall indicators for Bihar crops.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <VoiceButton text={weatherSpeech} label="Listen" />
          <button
            type="button"
            onClick={() => loadWeather(district, gpsCoords)}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#CFD9C8] hover:bg-[#F1F5EE] text-sm font-semibold text-[#142218] cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Clear Distinction: Environmental Weather Risk vs Confirmed Disease */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[#EEF6FB] border border-[#C6DFEE] rounded-2xl p-4 sm:p-5 flex items-start gap-3">
          <Info className="w-5 h-5 text-[#0369A1] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-sm text-[#103850] leading-relaxed">
            <p className="font-bold">Environmental Risk (Shown Here)</p>
            <p className="mt-0.5">
              Measures whether today&apos;s <strong>temperature, humidity, and rainfall</strong> can help crop diseases or pests grow. It does <strong>not</strong> mean your field is already infected.
            </p>
          </div>
        </div>

        <div className="bg-[#EEF5EB] border border-[#CFE0C8] rounded-2xl p-4 sm:p-5 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-sm text-[#1B3A24] leading-relaxed">
            <p className="font-bold">Confirmed Disease (Requires Leaf Check)</p>
            <p className="mt-0.5">
              Disease is confirmed only when you see real leaf spots, blight, or insects on your crop and verify them with <strong>AI Crop Doctor</strong> or your local <strong>KVK officer</strong>.
            </p>
          </div>
        </div>
      </section>

      {/* Location Selector: Bihar Districts + Optional Live GPS */}
      <section className="bg-white border border-[#DDE4D7] rounded-2xl p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-bold text-[#142218]">
            Choose Your Bihar District or Use Field GPS
          </span>
          <button
            type="button"
            onClick={handleUseMyLocation}
            className={`inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              gpsCoords
                ? "bg-[#142218] text-white"
                : "bg-[#EEF4EB] hover:bg-[#DFEBDA] text-[#142218] border border-[#CAD8C3]"
            }`}
          >
            <LocateFixed className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{gpsCoords ? "Using GPS Location" : "Use My Field GPS"}</span>
          </button>
        </div>

        {gpsNote && (
          <p className="text-xs text-[#92400E] bg-[#FFFBEB] border border-[#F3D89B] rounded-xl px-3.5 py-2">
            {gpsNote}
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          {BIHAR_DISTRICT_LIST.map((d) => {
            const active = !gpsCoords && district === d.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => handleSelectDistrict(d.id)}
                aria-pressed={active}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? "bg-[#15803D] text-white"
                    : "bg-[#F3F6F1] text-[#283B2D] hover:bg-[#E4EDE0] border border-[#DAE3D5]"
                }`}
              >
                {d.name}
              </button>
            );
          })}
        </div>
      </section>

      {/* Loading & Error States (No Fabricated Fallback Weather) */}
      {loading && (
        <div
          role="status"
          aria-live="polite"
          className="bg-white border border-[#DDE4D7] rounded-2xl p-8 text-center text-[#4B5D50]"
        >
          Fetching live meteorological weather data for{" "}
          {gpsCoords
            ? "your GPS location"
            : BIHAR_DISTRICT_LIST.find((d) => d.id === district)?.name}
          ...
        </div>
      )}

      {!loading && error && (
        <div
          role="alert"
          className="bg-[#FEF2F2] border border-[#FECACA] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[#991B1B]"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-sm">
              <p className="font-bold">Live Weather Unavailable</p>
              <p className="mt-0.5">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => loadWeather(district, gpsCoords)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#FCA5A5] text-sm font-bold text-[#991B1B] cursor-pointer whitespace-nowrap shrink-0"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Live Weather Summary + 4-Day Forecast */}
      {!loading && weather && (
        <>
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Current Live Conditions */}
            <div className="lg:col-span-5 bg-white border border-[#DDE4D7] rounded-2xl p-6 flex flex-col justify-between gap-5">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#546759]">
                    {weather.district} · {weather.zone}
                  </p>
                  <div className="flex items-baseline gap-3 pt-1">
                    <span className="text-5xl font-extrabold text-[#142218] tabular-nums">
                      {weather.current.tempC}°C
                    </span>
                    <span className="text-base font-semibold text-[#3B5141]">
                      {weather.current.label}
                    </span>
                  </div>
                  <p className="text-xs text-[#546759] tabular-nums">
                    Today: {weather.current.minTempC}°C min · {weather.current.maxTempC}°C max · Dew point {weather.current.dewPointC}°C
                  </p>
                </div>
                <WeatherConditionIcon condition={weather.current.condition} className="w-10 h-10 shrink-0" />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[#E8EEE4]">
                <div>
                  <span className="text-xs text-[#546759] flex items-center gap-1">
                    <Droplets className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
                    Humidity
                  </span>
                  <p className="text-lg font-bold text-[#142218] tabular-nums mt-0.5">
                    {weather.current.humidity}%
                  </p>
                  <p className="text-[11px] text-[#546759] tabular-nums">
                    Peak {weather.current.peakHumidity}%
                  </p>
                </div>
                <div>
                  <span className="text-xs text-[#546759] flex items-center gap-1">
                    <CloudRain className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
                    Rainfall
                  </span>
                  <p className="text-lg font-bold text-[#142218] tabular-nums mt-0.5">
                    {weather.current.todayRainMm} mm
                  </p>
                  <p className="text-[11px] text-[#546759] tabular-nums">
                    3-day {weather.current.rain3DayMm} mm
                  </p>
                </div>
                <div>
                  <span className="text-xs text-[#546759] flex items-center gap-1">
                    <CloudRain className="w-3.5 h-3.5 text-[#0369A1]" aria-hidden="true" />
                    Rain Chance
                  </span>
                  <p className="text-lg font-bold text-[#142218] tabular-nums mt-0.5">
                    {weather.current.rainProb}%
                  </p>
                  <p className="text-[11px] text-[#546759]">Today max</p>
                </div>
                <div>
                  <span className="text-xs text-[#546759] flex items-center gap-1">
                    <Wind className="w-3.5 h-3.5 text-[#475569]" aria-hidden="true" />
                    Wind
                  </span>
                  <p className="text-lg font-bold text-[#142218] tabular-nums mt-0.5">
                    {weather.current.windKmh} km/h
                  </p>
                  <p className="text-[11px] text-[#546759]">Surface</p>
                </div>
              </div>

              <p className="text-[11px] text-[#5E7163] pt-3 border-t border-[#EFF3EC] tabular-nums">
                Source: {weather.source} · Updated {formatObservedTime(weather.updatedAt)}
              </p>
            </div>

            {/* 4-Day Forecast */}
            <div className="lg:col-span-7 bg-white border border-[#DDE4D7] rounded-2xl p-6 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-[#142218]">Next 4 Days Weather Outlook</h2>
                <span className="text-xs text-[#546759]">Temp · Peak Humidity · Rain</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {weather.forecast.map((day, idx) => (
                  <div
                    key={day.date}
                    className="rounded-xl bg-[#F7F9F5] border border-[#E4EBE0] p-3.5 flex flex-col justify-between gap-2.5"
                  >
                    <p className="text-xs font-bold text-[#142218]">
                      {formatShortDay(day.date, idx)}
                    </p>
                    <WeatherConditionIcon condition={day.condition} className="w-6 h-6" />
                    <div className="space-y-0.5">
                      <p className="text-sm font-bold text-[#142218] tabular-nums">
                        {day.maxTemp}° / {day.minTemp}°C
                      </p>
                      <p className="text-xs text-[#4B5D50] tabular-nums">
                        Humidity ≤ {day.maxHumidity}%
                      </p>
                      <p className="text-xs text-[#0369A1] font-medium tabular-nums">
                        {day.rainMm} mm · {day.rainProb}%
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Crop-Specific Disease Risk Indicators */}
          <section className="space-y-4">
            <div className="bg-white border border-[#DDE4D7] rounded-2xl p-5 space-y-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#142218]">
                  Crop-Specific Environmental Risk Indicators
                </h2>
                <p className="text-sm text-[#4B5D50] tabular-nums mt-1">
                  Based on live temperature ({weather.current.minTempC}°–{weather.current.maxTempC}°C), humidity ({weather.current.humidity}% / peak {weather.current.peakHumidity}%), and rainfall ({weather.current.todayRainMm} mm today). Tap a crop photo to filter.
                </p>
              </div>

              <CropPhotoPicker
                selected={selectedCropFilter}
                onSelect={setSelectedCropFilter}
                includeAll
                compact
                label="Filter weather risk by crop photo"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredRisks.map((risk) => {
                const cropInfo = getCropById(risk.crop);
                const levelTextColor =
                  risk.riskLevel === "High"
                    ? "text-[#B91C1C]"
                    : risk.riskLevel === "Medium"
                    ? "text-[#B45309]"
                    : "text-[#15803D]";

                return (
                  <article
                    key={risk.crop}
                    className="bg-white border border-[#DDE4D7] rounded-2xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-[#E4EFE0]">
                        <CropPhoto
                          src={cropInfo.image}
                          alt={cropInfo.name}
                          label={cropInfo.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center flex-wrap gap-2 text-xs font-bold">
                          <span className="text-[#142218]">{cropInfo.name}</span>
                          <span aria-hidden="true" className="text-[#94A396]">·</span>
                          <span className={`inline-flex items-center gap-1 ${levelTextColor}`}>
                            {risk.riskLevel === "Low" ? (
                              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                            ) : (
                              <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                            )}
                            {risk.riskLevel} Environmental Risk
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-[#142218] leading-snug">
                          {risk.possibleThreat}
                        </h3>
                        <p className="text-xs font-semibold text-[#0369A1]">
                          {risk.riskStatusLabel}
                        </p>
                      </div>
                    </div>

                    {/* 3 Explicit Weather Driver Indicators: Temperature, Humidity, Rainfall */}
                    <div className="grid grid-cols-3 gap-2 bg-[#F7F9F5] border border-[#E4EBE0] rounded-xl p-3 text-xs">
                      <div className="space-y-0.5">
                        <span className="text-[#546759] flex items-center gap-1 font-medium">
                          <Thermometer className="w-3.5 h-3.5 text-[#D97706] shrink-0" aria-hidden="true" />
                          Temp
                        </span>
                        <p className={`font-bold ${factorColor(risk.factors.temperature.status)}`}>
                          {risk.factors.temperature.status}
                        </p>
                        <p className="text-[11px] text-[#4B5D50] tabular-nums leading-tight">
                          {risk.factors.temperature.summary}
                        </p>
                      </div>

                      <div className="space-y-0.5 border-l border-[#E0E7DB] pl-2">
                        <span className="text-[#546759] flex items-center gap-1 font-medium">
                          <Droplets className="w-3.5 h-3.5 text-[#0284C7] shrink-0" aria-hidden="true" />
                          Humidity
                        </span>
                        <p className={`font-bold ${factorColor(risk.factors.humidity.status)}`}>
                          {risk.factors.humidity.status}
                        </p>
                        <p className="text-[11px] text-[#4B5D50] tabular-nums leading-tight">
                          {risk.factors.humidity.summary}
                        </p>
                      </div>

                      <div className="space-y-0.5 border-l border-[#E0E7DB] pl-2">
                        <span className="text-[#546759] flex items-center gap-1 font-medium">
                          <CloudRain className="w-3.5 h-3.5 text-[#0369A1] shrink-0" aria-hidden="true" />
                          Rainfall
                        </span>
                        <p className={`font-bold ${factorColor(risk.factors.rainfall.status)}`}>
                          {risk.factors.rainfall.status}
                        </p>
                        <p className="text-[11px] text-[#4B5D50] tabular-nums leading-tight">
                          {risk.factors.rainfall.summary}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2 text-sm text-[#3A4E40] leading-relaxed">
                      <p>
                        <strong className="text-[#142218]">Weather link:</strong> {risk.weatherReason}
                      </p>
                      <p>
                        <strong className="text-[#142218]">Inspect leaves for:</strong> {risk.watchFor}
                      </p>
                      <p className="text-[#166534]">
                        <strong>Safe precaution:</strong> {risk.preventiveAction}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#EDF2E9] flex items-center justify-between gap-3">
                      <span className="text-xs text-[#546759]">
                        Weather risk only · Confirm on leaf
                      </span>
                      <button
                        type="button"
                        onClick={() => onStartCropCheck(risk.crop)}
                        className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-[#EEF4EB] hover:bg-[#DFEBDA] text-[#142218] text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Camera className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                        <span>Check {cropInfo.name} Photo</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
