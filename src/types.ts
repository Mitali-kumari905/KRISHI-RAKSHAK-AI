export type CropId = "Rice" | "Wheat" | "Maize" | "Potato" | "Tomato" | "Mustard";

export type ScreenId =
  | "home"
  | "doctor"
  | "weather"
  | "alerts"
  | "soil"
  | "protection"
  | "history";

export interface CropInfo {
  id: CropId;
  name: string;
  localName: string;
  season: string;
  image: string;
  shortHint: string;
}

export interface DiagnosisResult {
  cropName?: string;
  imageQuality: "clear" | "unclear" | "not_a_crop";
  unclearReason: string;
  isHealthy: boolean;
  diagnosisStatus?: string;
  category: "Pest" | "Disease" | "Nutrient Deficiency" | "Healthy" | "Unclear";
  problemName: string;
  confidence: "High" | "Medium" | "Low";
  confidenceNote: string;
  uncertainty?: string;
  observedSymptoms: string[];
  possibleCauses: string[];
  recommendedNextSteps: string[];
  safetyWarning: string;
  spokenSummary: string;
}

export interface SavedCropReport {
  id: string;
  crop: CropId;
  createdAt: string;
  imageDataUrl: string;
  symptomNotes: string[];
  result: DiagnosisResult;
}

export interface WeatherForecastDay {
  date: string;
  maxTemp: number;
  minTemp: number;
  maxHumidity: number;
  rainProb: number;
  rainMm: number;
  label: string;
  condition: "sunny" | "cloudy" | "rain" | "storm" | "fog";
}

export interface RiskFactorDetail {
  status: "High" | "Medium" | "Low";
  summary: string;
}

export interface CropWeatherRisk {
  crop: CropId;
  riskLevel: "High" | "Medium" | "Low";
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

export interface WeatherResponse {
  district: string;
  zone: string;
  source: string;
  coordinates: {
    lat: number;
    lon: number;
  };
  updatedAt: string;
  current: {
    tempC: number;
    minTempC: number;
    maxTempC: number;
    dewPointC: number;
    humidity: number;
    peakHumidity: number;
    rainMm: number;
    todayRainMm: number;
    rain3DayMm: number;
    rainProb: number;
    windKmh: number;
    label: string;
    condition: "sunny" | "cloudy" | "rain" | "storm" | "fog";
  };
  forecast: WeatherForecastDay[];
  risks: CropWeatherRisk[];
  disclaimer: string;
}

export interface CommunityAlert {
  id: string;
  crop: CropId;
  problemName: string;
  category: "Pest" | "Disease";
  district: string;
  block: string;
  reportDate: string;
  reportCount: number;
  summary: string;
  actionTip: string;
  isDemo: boolean;
}
