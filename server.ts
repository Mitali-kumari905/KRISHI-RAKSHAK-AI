import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DIST_DIR = path.resolve(__dirname, "dist");
const IS_PROD =
  process.env.NODE_ENV === "production" ||
  (process.env.NODE_ENV !== "development" && fs.existsSync(path.join(DIST_DIR, "index.html")));

const VALID_CROPS = ["Rice", "Wheat", "Maize", "Potato", "Tomato", "Mustard"] as const;
type CropName = (typeof VALID_CROPS)[number];

const BIHAR_DISTRICTS: Record<string, { name: string; lat: number; lon: number; zone: string }> = {
  patna: { name: "Patna", lat: 25.5941, lon: 85.1376, zone: "South Bihar Alluvial Plain" },
  nalanda: { name: "Nalanda", lat: 25.1367, lon: 85.4438, zone: "South Bihar Alluvial Plain" },
  gaya: { name: "Gaya", lat: 24.7914, lon: 85.0002, zone: "South Bihar Plain" },
  muzaffarpur: { name: "Muzaffarpur", lat: 26.1197, lon: 85.3910, zone: "North West Alluvial Plain" },
  vaishali: { name: "Vaishali", lat: 25.6858, lon: 85.2146, zone: "North West Alluvial Plain" },
  darbhanga: { name: "Darbhanga", lat: 26.1542, lon: 85.8918, zone: "North Bihar Flood Plain" },
  samastipur: { name: "Samastipur", lat: 25.8629, lon: 85.7810, zone: "North West Alluvial Plain" },
  bhagalpur: { name: "Bhagalpur", lat: 25.2425, lon: 86.9842, zone: "South East Alluvial Plain" },
  purnia: { name: "Purnia", lat: 25.7771, lon: 87.4753, zone: "North East Alluvial Plain" },
  begusarai: { name: "Begusarai", lat: 25.4182, lon: 86.1272, zone: "North Bihar Alluvial Plain" },
  rohtas: { name: "Rohtas", lat: 24.9537, lon: 84.0117, zone: "South West Plain" },
  saran: { name: "Saran", lat: 25.8560, lon: 84.8568, zone: "North West Alluvial Plain" },
};

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("GEMINI_API_KEY_MISSING");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

type RiskTier = "High" | "Medium" | "Low";

interface RiskFactorDetail {
  status: RiskTier;
  summary: string;
}

interface CropRiskItem {
  crop: CropName;
  riskLevel: RiskTier;
  riskStatusLabel: string;
  possibleThreat: string;
  weatherReason: string;
  watchFor: string;
  preventiveAction: string;
  factors: {
    temperature: RiskFactorDetail;
    humidity: RiskFactorDetail;
    rainfall: RiskFactorDetail;
  };
}

function tierScore(t: RiskTier): number {
  return t === "High" ? 2 : t === "Medium" ? 1 : 0;
}

function overallTierFromFactors(
  temp: RiskTier,
  hum: RiskTier,
  rain: RiskTier
): RiskTier {
  const total = tierScore(temp) + tierScore(hum) + tierScore(rain);
  if (total >= 5 || (temp === "High" && hum === "High")) return "High";
  if (total >= 3 || hum === "High" || rain === "High") return "Medium";
  return "Low";
}

function computeDiseaseRisks(params: {
  tempC: number;
  minTempC: number;
  maxTempC: number;
  humidity: number;
  peakHumidity: number;
  rainProb: number;
  todayRainMm: number;
  rain3DayMm: number;
}): CropRiskItem[] {
  const {
    tempC,
    minTempC,
    maxTempC,
    humidity,
    peakHumidity,
    rainProb,
    todayRainMm,
    rain3DayMm,
  } = params;

  const tNow = Math.round(tempC);
  const tMin = Math.round(minTempC);
  const tMax = Math.round(maxTempC);
  const hNow = Math.round(humidity);
  const hPeak = Math.round(Math.max(humidity, peakHumidity));
  const rProb = Math.round(rainProb);
  const rToday = Number(todayRainMm.toFixed(1));
  const r3Day = Number(rain3DayMm.toFixed(1));

  const STATUS_NOTE = "Environmental Risk Only — Not a Confirmed Disease";
  const risks: CropRiskItem[] = [];

  // 1. RICE (Blast, Sheath Blight, Brown Spot, Bacterial Leaf Blight)
  {
    const tempTier: RiskTier =
      tNow >= 22 && tNow <= 32 ? "High" : tMax >= 20 && tMax <= 35 ? "Medium" : "Low";
    const humTier: RiskTier = hPeak >= 85 || hNow >= 78 ? "High" : hPeak >= 70 || hNow >= 65 ? "Medium" : "Low";
    const rainTier: RiskTier =
      rToday >= 5 || r3Day >= 15 || rProb >= 65
        ? "High"
        : rToday > 0 || r3Day >= 3 || rProb >= 35
        ? "Medium"
        : "Low";
    const overall = overallTierFromFactors(tempTier, humTier, rainTier);

    risks.push({
      crop: "Rice",
      riskLevel: overall,
      riskStatusLabel: STATUS_NOTE,
      possibleThreat:
        overall === "High"
          ? "Rice Blast or Sheath Blight"
          : overall === "Medium"
          ? "Brown Spot or Leaf Blight"
          : "Low fungal weather risk today",
      weatherReason:
        overall === "High"
          ? `Warm air (${tNow}°C), high moisture (peak ${hPeak}% humidity), and rain (${rToday} mm today, ${rProb}% chance) keep paddy leaves wet for long hours.`
          : overall === "Medium"
          ? `Moderate moisture (current ${hNow}%, peak ${hPeak}%) with ${rProb}% rain chance can allow leaf spots on stressed paddy plots.`
          : `Cooler or drier conditions (${tNow}°C, ${hNow}% humidity, ${rToday} mm rain) limit rapid fungal spread on rice today.`,
      watchFor:
        overall === "Low"
          ? "Check occasionally for dried central shoots (stem borer) and keep water levels even."
          : "Diamond-shaped grey-brown spots on leaves, yellow leaf tips, or wet grey patches near the water line.",
      preventiveAction:
        overall === "Low"
          ? "Maintain balanced irrigation and keep field bunds free of weeds."
          : "Drain stagnant excess water if field is flooded, avoid extra urea right now, and inspect lower tillers closely.",
      factors: {
        temperature: {
          status: tempTier,
          summary: `${tMin}°–${tMax}°C (now ${tNow}°C)`,
        },
        humidity: {
          status: humTier,
          summary: `${hNow}% now · peak ${hPeak}%`,
        },
        rainfall: {
          status: rainTier,
          summary: `${rToday} mm today · ${rProb}% chance`,
        },
      },
    });
  }

  // 2. WHEAT (Yellow/Brown Rust, Leaf Blight, Aphids)
  {
    const tempTier: RiskTier =
      tNow >= 12 && tNow <= 24 ? "High" : tMin >= 10 && tMax <= 28 ? "Medium" : "Low";
    const humTier: RiskTier = hPeak >= 85 || hNow >= 75 ? "High" : hPeak >= 70 || hNow >= 60 ? "Medium" : "Low";
    const rainTier: RiskTier =
      rToday >= 3 || r3Day >= 10 || rProb >= 55
        ? "High"
        : rToday > 0 || r3Day >= 2 || rProb >= 30
        ? "Medium"
        : "Low";
    const overall = overallTierFromFactors(tempTier, humTier, rainTier);

    risks.push({
      crop: "Wheat",
      riskLevel: overall,
      riskStatusLabel: STATUS_NOTE,
      possibleThreat:
        overall === "High"
          ? "Yellow or Brown Rust"
          : overall === "Medium"
          ? "Early Rust Spore or Leaf Blight Risk"
          : "Low rust weather risk today",
      weatherReason:
        overall === "High"
          ? `Cool weather (${tMin}°–${tMax}°C), high moisture (peak ${hPeak}%), and rainfall (${r3Day} mm over 3 days) strongly favor wheat rust spores.`
          : overall === "Medium"
          ? `Cool mornings (${tMin}°C) with morning moisture up to ${hPeak}% can create dew on wheat blades even with ${rToday} mm rain.`
          : `Drier air (${hNow}% humidity) and low rainfall (${rToday} mm today) reduce rapid wheat rust development.`,
      watchFor:
        "Yellow or orange powdery stripes/dots on upper wheat leaves that rub off as dust on your fingers.",
      preventiveAction:
        overall === "Low"
          ? "Follow regular irrigation schedule and walk field edges once a week."
          : "Avoid late-evening irrigation during cool humid nights and inspect shaded edges of the plot early morning.",
      factors: {
        temperature: {
          status: tempTier,
          summary: `${tMin}°–${tMax}°C (cool rust zone)`,
        },
        humidity: {
          status: humTier,
          summary: `${hNow}% now · peak ${hPeak}%`,
        },
        rainfall: {
          status: rainTier,
          summary: `${rToday} mm today · 3-day ${r3Day} mm`,
        },
      },
    });
  }

  // 3. MAIZE (Maydis Leaf Blight, Turcicum Blight, Stalk Rot, Fall Armyworm)
  {
    const tempTier: RiskTier =
      tNow >= 22 && tNow <= 32 ? "High" : tMax >= 18 && tMax <= 34 ? "Medium" : "Low";
    const humTier: RiskTier = hPeak >= 85 || hNow >= 75 ? "High" : hPeak >= 70 || hNow >= 60 ? "Medium" : "Low";
    const rainTier: RiskTier =
      rToday >= 5 || r3Day >= 15 || rProb >= 60
        ? "High"
        : rToday > 0 || r3Day >= 3 || rProb >= 35
        ? "Medium"
        : "Low";
    const overall = overallTierFromFactors(tempTier, humTier, rainTier);

    risks.push({
      crop: "Maize",
      riskLevel: overall,
      riskStatusLabel: STATUS_NOTE,
      possibleThreat:
        overall === "High"
          ? "Leaf Blight or Stalk Rot Risk"
          : overall === "Medium"
          ? "Moderate Leaf Spot or Whorl Pest Activity"
          : "Low fungal weather risk today",
      weatherReason:
        overall === "High"
          ? `Warm humid air (${tNow}°C, peak ${hPeak}% humidity) plus rainfall (${r3Day} mm expected) keeps water trapped inside maize leaf whorls.`
          : overall === "Medium"
          ? `Mild temperatures (${tMin}°–${tMax}°C) and ${hPeak}% peak humidity support light leaf spot or caterpillar activity in whorls.`
          : `Low rainfall (${rToday} mm) and moderate humidity (${hNow}%) keep fungal pressure low on maize.`,
      watchFor:
        "Long tan-brown streaks on lower leaves, soft rot near the stalk base, or ragged holes inside the top leaf funnel.",
      preventiveAction:
        overall === "Low"
          ? "Check soil moisture and gently inspect the top leaf whorl twice a week."
          : "Keep drainage furrows open so rain water does not stand around maize roots.",
      factors: {
        temperature: {
          status: tempTier,
          summary: `${tMin}°–${tMax}°C (now ${tNow}°C)`,
        },
        humidity: {
          status: humTier,
          summary: `${hNow}% now · peak ${hPeak}%`,
        },
        rainfall: {
          status: rainTier,
          summary: `${rToday} mm today · ${rProb}% chance`,
        },
      },
    });
  }

  // 4. POTATO (Late Blight — Pachheti Jhulsaa — & Early Blight)
  {
    const tempTier: RiskTier =
      tMin <= 18 && tMax <= 25 ? "High" : tNow >= 10 && tNow <= 27 ? "Medium" : "Low";
    const humTier: RiskTier = hPeak >= 85 || hNow >= 78 ? "High" : hPeak >= 72 || hNow >= 65 ? "Medium" : "Low";
    const rainTier: RiskTier =
      rToday >= 2 || r3Day >= 8 || rProb >= 50
        ? "High"
        : rToday > 0 || r3Day >= 1 || rProb >= 25
        ? "Medium"
        : "Low";
    const overall = overallTierFromFactors(tempTier, humTier, rainTier);

    risks.push({
      crop: "Potato",
      riskLevel: overall,
      riskStatusLabel: STATUS_NOTE,
      possibleThreat:
        overall === "High"
          ? "Late Blight Weather Risk"
          : overall === "Medium"
          ? "Early Blight or Morning Dew Risk"
          : "Low blight weather risk today",
      weatherReason:
        overall === "High"
          ? `Cool temperatures (${tMin}°–${tMax}°C) paired with heavy moisture (peak ${hPeak}% humidity) and rain risk (${rProb}%) match Bihar Late Blight conditions.`
          : overall === "Medium"
          ? `Cool nights (${tMin}°C) and peak humidity around ${hPeak}% can leave morning dew on potato foliage even with ${rToday} mm rain.`
          : `Drier daytime air (${hNow}% humidity) and ${rToday} mm rain slow blight spore spread today.`,
      watchFor:
        "Dark water-soaked patches on leaf tips/edges with white fuzzy growth underneath early in the morning, or dark target rings on older leaves.",
      preventiveAction:
        overall === "Low"
          ? "Keep ridges firm so tubers stay covered and inspect lower foliage once a week."
          : "Avoid irrigating in cold foggy evenings, keep furrows drained, and check lower leaves each morning.",
      factors: {
        temperature: {
          status: tempTier,
          summary: `${tMin}°–${tMax}°C (cool blight window)`,
        },
        humidity: {
          status: humTier,
          summary: `${hNow}% now · peak ${hPeak}%`,
        },
        rainfall: {
          status: rainTier,
          summary: `${rToday} mm today · ${rProb}% chance`,
        },
      },
    });
  }

  // 5. TOMATO (Early/Late Blight, Leaf Mold, Whitefly/Leaf Curl)
  {
    const tempTier: RiskTier =
      tNow >= 16 && tNow <= 28 ? "High" : tMax >= 14 && tMax <= 32 ? "Medium" : "Low";
    const humTier: RiskTier = hPeak >= 82 || hNow >= 75 ? "High" : hPeak >= 68 || hNow >= 60 ? "Medium" : "Low";
    const rainTier: RiskTier =
      rToday >= 3 || r3Day >= 10 || rProb >= 55
        ? "High"
        : rToday > 0 || r3Day >= 2 || rProb >= 30
        ? "Medium"
        : "Low";
    const overall = overallTierFromFactors(tempTier, humTier, rainTier);

    risks.push({
      crop: "Tomato",
      riskLevel: overall,
      riskStatusLabel: STATUS_NOTE,
      possibleThreat:
        overall === "High"
          ? "Tomato Early / Late Blight or Leaf Mold"
          : overall === "Medium"
          ? "Moderate Leaf Spot or Sucking Pest Risk"
          : "Low fungal risk; monitor for whitefly in dry warmth",
      weatherReason:
        overall === "High"
          ? `Mild temperatures (${tMin}°–${tMax}°C), high moisture (peak ${hPeak}%), and rainfall (${r3Day} mm over 3 days) keep tomato vines damp.`
          : overall === "Medium"
          ? `Morning humidity (${hPeak}%) and ${rProb}% rain chance create moderate leaf wetness on lower tomato leaves.`
          : `Low rainfall (${rToday} mm) and drier air (${hNow}% humidity) reduce fungal leaf spots today.`,
      watchFor:
        overall === "Low"
          ? "Tiny white flies under leaves or young leaves curling upward."
          : "Dark ringed spots on lower leaves, yellow patches, or dark soft spots near fruit stems.",
      preventiveAction:
        "Water near plant roots instead of splashing leaves, stake vines off wet ground, and remove lower leaves touching soil.",
      factors: {
        temperature: {
          status: tempTier,
          summary: `${tMin}°–${tMax}°C (now ${tNow}°C)`,
        },
        humidity: {
          status: humTier,
          summary: `${hNow}% now · peak ${hPeak}%`,
        },
        rainfall: {
          status: rainTier,
          summary: `${rToday} mm today · ${rProb}% chance`,
        },
      },
    });
  }

  // 6. MUSTARD (Alternaria Blight, White Rust, Mustard Aphid — Mahu/Chepa)
  {
    const tempTier: RiskTier =
      tMin >= 10 && tMax <= 26 ? "High" : tNow >= 10 && tNow <= 28 ? "Medium" : "Low";
    const humTier: RiskTier = hPeak >= 82 || hNow >= 74 ? "High" : hPeak >= 68 || hNow >= 55 ? "Medium" : "Low";
    const rainTier: RiskTier =
      rToday >= 2 || r3Day >= 8 || rProb >= 50
        ? "High"
        : rToday > 0 || r3Day >= 1 || rProb >= 25
        ? "Medium"
        : "Low";
    const overall = overallTierFromFactors(tempTier, humTier, rainTier);

    risks.push({
      crop: "Mustard",
      riskLevel: overall,
      riskStatusLabel: STATUS_NOTE,
      possibleThreat:
        overall === "High"
          ? "Alternaria Blight or White Rust"
          : overall === "Medium"
          ? "Mustard Aphid or Dew Blight Risk"
          : "Low blight weather risk today",
      weatherReason:
        overall === "High"
          ? `Cool weather (${tMin}°–${tMax}°C), heavy moisture (peak ${hPeak}%), and rain (${rProb}% chance) strongly favor mustard blight and white rust.`
          : overall === "Medium"
          ? `Mild winter temperatures (${tMin}°–${tMax}°C) with ${hPeak}% peak humidity favor aphid colonies on flower tops and morning dew spots.`
          : `Drier air (${hNow}% humidity) and ${rToday} mm rainfall keep mustard leaf blight risk low today.`,
      watchFor:
        "Clusters of tiny green-yellow aphids on yellow flower tips, dark round spots on pods, or chalky white blisters under leaves.",
      preventiveAction:
        "Inspect tender flower shoots twice a week, avoid over-watering, and never spray during daytime when honeybees visit flowers.",
      factors: {
        temperature: {
          status: tempTier,
          summary: `${tMin}°–${tMax}°C (cool winter zone)`,
        },
        humidity: {
          status: humTier,
          summary: `${hNow}% now · peak ${hPeak}%`,
        },
        rainfall: {
          status: rainTier,
          summary: `${rToday} mm today · ${rProb}% chance`,
        },
      },
    });
  }

  return risks;
}

function weatherCodeToLabel(code: number): { label: string; condition: "sunny" | "cloudy" | "rain" | "storm" | "fog" } {
  if (code === 0) return { label: "Clear Sky", condition: "sunny" };
  if (code <= 3) return { label: "Partly Cloudy", condition: "cloudy" };
  if (code === 45 || code === 48) return { label: "Morning Fog / Mist", condition: "fog" };
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return { label: "Rain / Showers", condition: "rain" };
  if (code >= 95) return { label: "Thunderstorm", condition: "storm" };
  return { label: "Cloudy", condition: "cloudy" };
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: "15mb" }));

  // Health endpoint
  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ status: "ok", service: "KRISHI RAKSHAK AI" });
  });

  // Live Bihar Weather + Crop-Specific Disease Risk API (Real Open-Meteo Data Only)
  app.get("/api/weather", async (req: Request, res: Response) => {
    try {
      const latParam = req.query.lat !== undefined ? Number(req.query.lat) : NaN;
      const lonParam = req.query.lon !== undefined ? Number(req.query.lon) : NaN;
      const hasValidCoords =
        Number.isFinite(latParam) &&
        Number.isFinite(lonParam) &&
        latParam >= -90 &&
        latParam <= 90 &&
        lonParam >= -180 &&
        lonParam <= 180;

      const rawDistrict = String(req.query.district || "patna").toLowerCase().trim();
      const districtObj = BIHAR_DISTRICTS[rawDistrict] || BIHAR_DISTRICTS.patna;

      const targetLat = hasValidCoords ? latParam : districtObj.lat;
      const targetLon = hasValidCoords ? lonParam : districtObj.lon;
      const locationName = hasValidCoords ? "Your Field Location (GPS)" : districtObj.name;
      const locationZone = hasValidCoords
        ? `${targetLat.toFixed(2)}°N, ${targetLon.toFixed(2)}°E`
        : districtObj.zone;

      const url = new URL("https://api.open-meteo.com/v1/forecast");
      url.searchParams.set("latitude", String(targetLat));
      url.searchParams.set("longitude", String(targetLon));
      url.searchParams.set(
        "current",
        "temperature_2m,relative_humidity_2m,dew_point_2m,precipitation,rain,weather_code,wind_speed_10m"
      );
      url.searchParams.set(
        "daily",
        "weather_code,temperature_2m_max,temperature_2m_min,relative_humidity_2m_max,precipitation_probability_max,precipitation_sum"
      );
      url.searchParams.set("timezone", "Asia/Kolkata");
      url.searchParams.set("forecast_days", "4");

      const upstream = await fetch(url.toString(), {
        headers: { "User-Agent": "KrishiRakshakAI/1.0" },
        signal: AbortSignal.timeout(10000),
      });

      if (!upstream.ok) {
        res.status(502).json({
          error:
            "Live weather service is temporarily unavailable. We do not show fake weather data—please try again in a moment.",
        });
        return;
      }

      const data = (await upstream.json()) as {
        current?: {
          time: string;
          temperature_2m: number;
          relative_humidity_2m: number;
          dew_point_2m?: number;
          precipitation: number;
          rain: number;
          weather_code: number;
          wind_speed_10m: number;
        };
        daily?: {
          time: string[];
          weather_code: number[];
          temperature_2m_max: number[];
          temperature_2m_min: number[];
          relative_humidity_2m_max?: number[];
          precipitation_probability_max: number[];
          precipitation_sum: number[];
        };
      };

      if (!data.current || !data.daily) {
        res.status(502).json({
          error: "Live weather response was incomplete. Please tap Refresh to try again.",
        });
        return;
      }

      const currentCode = weatherCodeToLabel(data.current.weather_code);
      const todayRainProb = data.daily.precipitation_probability_max?.[0] ?? 0;
      const todayRainMm = data.daily.precipitation_sum?.[0] ?? data.current.precipitation ?? 0;
      const rain3DayMm = (data.daily.precipitation_sum ?? [])
        .slice(0, 3)
        .reduce((acc, v) => acc + (Number.isFinite(v) ? v : 0), 0);
      const todayMinTemp = data.daily.temperature_2m_min?.[0] ?? data.current.temperature_2m;
      const todayMaxTemp = data.daily.temperature_2m_max?.[0] ?? data.current.temperature_2m;
      const peakHumidity = Math.max(
        data.current.relative_humidity_2m,
        data.daily.relative_humidity_2m_max?.[0] ?? data.current.relative_humidity_2m
      );

      const risks = computeDiseaseRisks({
        tempC: data.current.temperature_2m,
        minTempC: todayMinTemp,
        maxTempC: todayMaxTemp,
        humidity: data.current.relative_humidity_2m,
        peakHumidity,
        rainProb: todayRainProb,
        todayRainMm,
        rain3DayMm,
      });

      const forecast = data.daily.time.slice(0, 4).map((dateStr, i) => {
        const dayCode = weatherCodeToLabel(data.daily!.weather_code[i] ?? 0);
        return {
          date: dateStr,
          maxTemp: Math.round(data.daily!.temperature_2m_max[i] ?? 0),
          minTemp: Math.round(data.daily!.temperature_2m_min[i] ?? 0),
          maxHumidity: Math.round(data.daily!.relative_humidity_2m_max?.[i] ?? peakHumidity),
          rainProb: Math.round(data.daily!.precipitation_probability_max[i] ?? 0),
          rainMm: Number((data.daily!.precipitation_sum[i] ?? 0).toFixed(1)),
          label: dayCode.label,
          condition: dayCode.condition,
        };
      });

      res.json({
        district: locationName,
        zone: locationZone,
        source: "Open-Meteo Live Meteorological Forecast",
        coordinates: {
          lat: Number(targetLat.toFixed(4)),
          lon: Number(targetLon.toFixed(4)),
        },
        updatedAt: data.current.time,
        current: {
          tempC: Math.round(data.current.temperature_2m),
          minTempC: Math.round(todayMinTemp),
          maxTempC: Math.round(todayMaxTemp),
          dewPointC: Math.round(data.current.dew_point_2m ?? todayMinTemp),
          humidity: Math.round(data.current.relative_humidity_2m),
          peakHumidity: Math.round(peakHumidity),
          rainMm: Number((data.current.precipitation ?? 0).toFixed(1)),
          todayRainMm: Number(todayRainMm.toFixed(1)),
          rain3DayMm: Number(rain3DayMm.toFixed(1)),
          rainProb: Math.round(todayRainProb),
          windKmh: Math.round(data.current.wind_speed_10m),
          label: currentCode.label,
          condition: currentCode.condition,
        },
        forecast,
        risks,
        disclaimer:
          "Environmental weather risk only shows whether today's temperature, humidity, and rainfall can help diseases grow. It is NOT a confirmed disease on your field. Always inspect leaves or check a photo in AI Crop Doctor.",
      });
    } catch (err) {
      console.error("Weather fetch error:", err);
      res.status(503).json({
        error:
          "Unable to fetch real live weather right now. Please check your internet connection and tap Try Again.",
      });
    }
  });

  // Helper: retry transient Gemini errors with exponential backoff
  async function generateWithRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
    let lastError: unknown;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await fn();
      } catch (err: unknown) {
        lastError = err;
        const msg = String((err as { message?: string })?.message || "");
        const isTransient =
          msg.includes("500") ||
          msg.includes("502") ||
          msg.includes("503") ||
          msg.includes("504") ||
          msg.includes("ECONNRESET") ||
          msg.includes("ETIMEDOUT") ||
          msg.includes("fetch failed");
        if (!isTransient || attempt === maxRetries) {
          throw err;
        }
        const delayMs = 600 * Math.pow(2, attempt);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
    throw lastError;
  }

  // Server-side guard to guarantee no pesticide dosage numbers ever slip into farmer next steps
  function sanitizeSafeSteps(steps: unknown): string[] {
    if (!Array.isArray(steps)) return [];
    const dosagePattern =
      /\b\d+(\.\d+)?\s*(ml|g|gm|gram|grams|kg|l|liter|litre|liters|litres|ppm|tsp|tbsp)\b.*(water|acre|hectare|spray|mix|tank|pump)?/i;
    return steps
      .filter((s): s is string => typeof s === "string" && s.trim().length > 0)
      .map((step) => {
        if (dosagePattern.test(step)) {
          return "Confirm any exact treatment or spray dosage with your local Agriculture Expert Centre (KVK) or Block Agriculture Officer before applying.";
        }
        return step.trim();
      });
  }

  // Real Gemini Multimodal Plant Pest & Disease Detection API
  app.post("/api/analyze-crop", async (req: Request, res: Response) => {
    try {
      const { crop, imageBase64, mimeType, symptomNotes } = req.body as {
        crop?: string;
        imageBase64?: string;
        mimeType?: string;
        symptomNotes?: string[];
      };

      if (!crop || !VALID_CROPS.includes(crop as CropName)) {
        res.status(400).json({
          error: "Please select one of the 6 supported crops: Rice, Wheat, Maize, Potato, Tomato, or Mustard.",
        });
        return;
      }

      if (!imageBase64 || typeof imageBase64 !== "string") {
        res.status(400).json({ error: "Please upload or capture a plant photo first." });
        return;
      }

      const allowedMime = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
      const safeMime = mimeType && allowedMime.includes(mimeType) ? mimeType : "image/jpeg";

      // Strip data URL prefix if present
      const cleanBase64 = imageBase64.includes(",")
        ? imageBase64.split(",")[1]
        : imageBase64;

      if (!cleanBase64 || cleanBase64.length < 100) {
        res.status(400).json({
          error: "The uploaded image appears empty or invalid. Please take another photo.",
        });
        return;
      }

      // Guard against overly huge payloads (~10MB raw limit)
      if (cleanBase64.length > 14_000_000) {
        res.status(413).json({
          error: "This image file is too large. Please take a smaller photo or upload a regular phone picture.",
        });
        return;
      }

      const ai = getGeminiClient();

      const farmerNotes =
        Array.isArray(symptomNotes) && symptomNotes.length > 0
          ? `The farmer also tapped these visible signs: ${symptomNotes.slice(0, 6).join(", ")}.`
          : "No extra notes were provided by the farmer.";

      const systemInstruction = `You are KRISHI RAKSHAK AI, an agricultural plant health assistant helping farmers in Bihar, India inspect photographs of Rice, Wheat, Maize, Potato, Tomato, and Mustard crops.

STRICT SAFETY AND ACCURACY RULES:
1. NEVER invent a diagnosis if the photo is blurry, dark, too far away, obstructed, or does not clearly show a plant/leaf/stem/crop. If unclear, set imageQuality to "unclear" (or "not_a_crop" if it shows a person, room, paper, object, or non-plant), set category to "Unclear", set diagnosisStatus to "Unclear Photo — Retake Needed", set problemName to "Photo Not Clear Enough", and gently ask the farmer to upload a closer, well-lit photo of one affected leaf or plant part.
2. ALWAYS distinguish a suspected visual finding from a confirmed diagnosis. A single photograph cannot confirm a plant disease like a lab test or field officer visit can. Set diagnosisStatus to "Suspected Issue — Not a Confirmed Diagnosis" whenever a pest, disease, or nutrient deficiency is suspected, or "No Clear Problem Seen — Visual Check Only" if healthy. Always explain clearly in the uncertainty field what cannot be confirmed from the photo alone and what other issues could look similar.
3. NEVER prescribe pesticide dosages, chemical mixing ratios (no ml/liter, g/acre, kg/hectare, brand recipes), or unsafe chemical instructions. Recommend only safe cultural, preventive, and inspection next steps, and advise confirming any treatment and exact dosage with a local Agriculture Expert Centre (KVK), Block Agriculture Officer, or the Farmer Helpline (1800-180-1551).
4. Write strictly in VERY SIMPLE, warm, clear English ONLY. Do not include Hindi or non-English words. Use short sentences suitable for farmers with limited reading ability, and avoid heavy scientific jargon.
5. Distinguish clearly between Pest (insects/larvae/chewing/sucking damage), Disease (fungal/bacterial/viral spots, blight, rust, wilt), Nutrient Deficiency (uniform yellowing, edge scorching, interveinal chlorosis), and Healthy crop.`;

      const promptText = `Selected crop by farmer: ${crop}.
${farmerNotes}

Carefully examine the photograph. First check if it clearly shows a crop plant, leaf, stem, pod, or fruit. If it is blurry, too dark, too far away, or not a crop, set imageQuality to "unclear" or "not_a_crop" and ask for a clearer photo without guessing. If clear, report the cropName, the most likely suspected pest, disease, nutrient deficiency, or healthy state, visible symptoms, possible causes, honest confidence, clear uncertainty (why a photo is not a confirmed diagnosis and what else might look similar), and safe next steps in very simple English.`;

      const response = await generateWithRetry(() =>
        ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: safeMime,
                  data: cleanBase64,
                },
              },
              { text: promptText },
            ],
          },
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                cropName: {
                  type: Type.STRING,
                  description:
                    "Name of the crop analysed (e.g. Rice, Wheat, Maize, Potato, Tomato, Mustard). Note briefly if the plant in the photo looks different from the selected crop.",
                },
                imageQuality: {
                  type: Type.STRING,
                  description: "Must be one of: clear, unclear, not_a_crop",
                },
                unclearReason: {
                  type: Type.STRING,
                  description:
                    "If imageQuality is not clear, simple English explanation of what went wrong and how to retake a clear photo. Empty string if clear.",
                },
                isHealthy: {
                  type: Type.BOOLEAN,
                  description:
                    "True only if the photo is clear and the plant looks healthy with no obvious pest/disease/deficiency.",
                },
                diagnosisStatus: {
                  type: Type.STRING,
                  description:
                    "Must clearly distinguish suspected finding from confirmed diagnosis: 'Suspected Issue — Not a Confirmed Diagnosis', 'No Clear Problem Seen — Visual Check Only', or 'Unclear Photo — Retake Needed'.",
                },
                category: {
                  type: Type.STRING,
                  description: "Must be one of: Pest, Disease, Nutrient Deficiency, Healthy, Unclear",
                },
                problemName: {
                  type: Type.STRING,
                  description:
                    "Simple clear name of the possible pest, disease, nutrient problem, or Healthy Plant / Photo Not Clear.",
                },
                confidence: {
                  type: Type.STRING,
                  description: "Must be one of: High, Medium, Low",
                },
                confidenceNote: {
                  type: Type.STRING,
                  description: "One short plain-language sentence explaining what this confidence means.",
                },
                uncertainty: {
                  type: Type.STRING,
                  description:
                    "1 to 2 simple sentences clearly explaining what cannot be confirmed from this photo alone, what similar problems could look alike, and why a field check or KVK expert confirms the diagnosis.",
                },
                observedSymptoms: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "2 to 4 short, simple sentences describing visible signs in the photo.",
                },
                possibleCauses: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "2 to 3 short, simple reasons why this problem happens (weather, insects, soil, water).",
                },
                recommendedNextSteps: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "3 to 4 safe, practical next steps without any pesticide dosage numbers.",
                },
                safetyWarning: {
                  type: Type.STRING,
                  description:
                    "Short safety reminder about avoiding unverified chemical sprays and consulting KVK or Block Agriculture Officer.",
                },
                spokenSummary: {
                  type: Type.STRING,
                  description:
                    "A friendly 3 to 4 sentence summary in very simple English designed to be read aloud to a farmer, mentioning that this is a suspected visual check and not a confirmed lab diagnosis.",
                },
              },
              required: [
                "cropName",
                "imageQuality",
                "unclearReason",
                "isHealthy",
                "diagnosisStatus",
                "category",
                "problemName",
                "confidence",
                "confidenceNote",
                "uncertainty",
                "observedSymptoms",
                "possibleCauses",
                "recommendedNextSteps",
                "safetyWarning",
                "spokenSummary",
              ],
            },
          },
        })
      );

      const rawText = (response.text ?? "").trim();
      if (!rawText) {
        res.status(502).json({
          error: "The AI service returned an empty answer. Please try again with a clear photo.",
        });
        return;
      }

      let parsed: Record<string, unknown>;
      try {
        parsed = JSON.parse(rawText) as Record<string, unknown>;
      } catch {
        res.status(502).json({
          error: "The AI returned an unreadable response. Please tap Try Again with your crop photo.",
        });
        return;
      }

      const normalizedQuality =
        parsed.imageQuality === "clear" ||
        parsed.imageQuality === "unclear" ||
        parsed.imageQuality === "not_a_crop"
          ? parsed.imageQuality
          : "unclear";

      const isHealthy = Boolean(parsed.isHealthy) && normalizedQuality === "clear";
      const safeStatus =
        normalizedQuality !== "clear"
          ? "Unclear Photo — Retake Needed"
          : isHealthy
          ? "No Clear Problem Seen — Visual Check Only"
          : "Suspected Issue — Not a Confirmed Diagnosis";

      const sanitizedResult = {
        cropName: typeof parsed.cropName === "string" && parsed.cropName.trim() ? parsed.cropName.trim() : crop,
        imageQuality: normalizedQuality,
        unclearReason: typeof parsed.unclearReason === "string" ? parsed.unclearReason.trim() : "",
        isHealthy,
        diagnosisStatus:
          typeof parsed.diagnosisStatus === "string" && parsed.diagnosisStatus.trim()
            ? parsed.diagnosisStatus.trim()
            : safeStatus,
        category:
          normalizedQuality !== "clear"
            ? "Unclear"
            : typeof parsed.category === "string"
            ? parsed.category
            : "Unclear",
        problemName:
          typeof parsed.problemName === "string" && parsed.problemName.trim()
            ? parsed.problemName.trim()
            : normalizedQuality === "clear"
            ? "Possible Crop Stress"
            : "Photo Not Clear Enough",
        confidence:
          parsed.confidence === "High" || parsed.confidence === "Medium" || parsed.confidence === "Low"
            ? parsed.confidence
            : "Low",
        confidenceNote:
          typeof parsed.confidenceNote === "string" && parsed.confidenceNote.trim()
            ? parsed.confidenceNote.trim()
            : "This is a visual estimate from one photograph, not a confirmed field or lab diagnosis.",
        uncertainty:
          typeof parsed.uncertainty === "string" && parsed.uncertainty.trim()
            ? parsed.uncertainty.trim()
            : "A single photo cannot show roots, soil condition, or tiny fungus spores. Please check more plants in your field and confirm with your local Agriculture Expert Centre (KVK).",
        observedSymptoms: Array.isArray(parsed.observedSymptoms)
          ? parsed.observedSymptoms.filter((x): x is string => typeof x === "string" && x.trim().length > 0)
          : [],
        possibleCauses: Array.isArray(parsed.possibleCauses)
          ? parsed.possibleCauses.filter((x): x is string => typeof x === "string" && x.trim().length > 0)
          : [],
        recommendedNextSteps: sanitizeSafeSteps(parsed.recommendedNextSteps),
        safetyWarning:
          typeof parsed.safetyWarning === "string" && parsed.safetyWarning.trim()
            ? parsed.safetyWarning.trim()
            : "Never guess or mix chemical pesticide dosages on your own. Confirm safe treatment and exact dosage with your local Agriculture Expert Centre (KVK), Block Agriculture Officer, or the Farmer Helpline (1800-180-1551).",
        spokenSummary:
          typeof parsed.spokenSummary === "string" && parsed.spokenSummary.trim()
            ? parsed.spokenSummary.trim()
            : `Visual check for ${crop} is complete. This is a suspected finding, not a confirmed diagnosis. Please review the safe next steps and check with your local Agriculture Expert Centre.`,
      };

      res.json({
        crop,
        analyzedAt: new Date().toISOString(),
        result: sanitizedResult,
      });
    } catch (err: unknown) {
      const errorObj = err as { message?: string; status?: number; code?: number };
      const msg = errorObj?.message || "Unknown AI analysis error";
      console.error("Crop analysis error:", err);

      if (msg === "GEMINI_API_KEY_MISSING") {
        res.status(503).json({
          error: "AI analysis key is not configured on the server. Please check the Settings > Secrets panel.",
        });
        return;
      }

      if (msg.includes("403") || msg.includes("PERMISSION_DENIED") || msg.includes("API_KEY_INVALID")) {
        res.status(403).json({
          error: "The AI API key could not be verified. Please check your key in Settings > Secrets.",
        });
        return;
      }

      if (msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED")) {
        res.status(429).json({
          error: "The AI service is busy right now. Please wait a few seconds and tap Try Again.",
        });
        return;
      }

      res.status(500).json({
        error: "Could not complete the crop photo check right now. Please check your internet connection and tap Try Again.",
      });
    }
  });

  if (IS_PROD) {
    app.use(express.static(DIST_DIR));
    app.use((_req, res) => {
      const indexFile = path.join(DIST_DIR, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build files not found. Run npm run build first.");
      }
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`KRISHI RAKSHAK AI running at http://0.0.0.0:${PORT} (mode: ${IS_PROD ? "production" : "development"})`);
  });
}

createApp().catch((err) => {
  console.error("Failed to start KRISHI RAKSHAK AI server:", err);
  process.exit(1);
});
