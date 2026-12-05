import { useEffect, useRef, useState } from "react";
import {
  Camera,
  Upload,
  Check,
  AlertTriangle,
  ShieldAlert,
  Sparkles,
  RotateCcw,
  Save,
  ShieldCheck,
  X,
  Loader2,
  CheckCircle2,
  Info,
  Eye,
  HelpCircle,
  ListChecks,
  Sprout,
} from "lucide-react";
import { CROPS, QUICK_SYMPTOMS, getCropById } from "../data/agriData";
import { CropId, DiagnosisResult, SavedCropReport, ScreenId } from "../types";
import { CropPhoto } from "../components/CropPhoto";
import { VoiceButton } from "../components/VoiceButton";
import { compressImageToDataUrl, createThumbnailDataUrl } from "../lib/imageUtils";

interface CropDoctorScreenProps {
  initialCrop: CropId;
  onSaveReport: (report: SavedCropReport) => Promise<void>;
  onNavigate: (screen: ScreenId, crop?: CropId) => void;
}

export function CropDoctorScreen({
  initialCrop,
  onSaveReport,
  onNavigate,
}: CropDoctorScreenProps) {
  const [selectedCrop, setSelectedCrop] = useState<CropId>(initialCrop);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [photoMimeType, setPhotoMimeType] = useState<string>("image/jpeg");
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [diagnosis, setDiagnosis] = useState<DiagnosisResult | null>(null);
  const [savedFlag, setSavedFlag] = useState(false);

  // Live camera modal state (works on laptops & modern phones)
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const fileUploadRef = useRef<HTMLInputElement | null>(null);
  const nativeCameraRef = useRef<HTMLInputElement | null>(null);
  const resultSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setSelectedCrop(initialCrop);
  }, [initialCrop]);

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopCameraStream();
  }, []);

  const handleOpenCamera = async () => {
    setCameraError(null);
    setErrorMsg(null);
    // Try live WebRTC camera preview first; fallback to native camera input if unavailable
    if (typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 } },
          audio: false,
        });
        streamRef.current = stream;
        setCameraOpen(true);
        requestAnimationFrame(() => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play().catch(() => {});
          }
        });
        return;
      } catch {
        setCameraError(
          "Could not open live camera preview. Opening phone camera or photo picker instead."
        );
      }
    }
    nativeCameraRef.current?.click();
  };

  const handleCaptureFrame = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement("canvas");
    const maxDim = 1024;
    let w = video.videoWidth || 800;
    let h = video.videoHeight || 600;
    if (w > maxDim || h > maxDim) {
      if (w >= h) {
        h = Math.round((h * maxDim) / w);
        w = maxDim;
      } else {
        w = Math.round((w * maxDim) / h);
        h = maxDim;
      }
    }
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(video, 0, 0, w, h);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
      setPhotoDataUrl(dataUrl);
      setPhotoMimeType("image/jpeg");
      setDiagnosis(null);
      setSavedFlag(false);
      setErrorMsg(null);
    }
    stopCameraStream();
    setCameraOpen(false);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setDiagnosis(null);
    setSavedFlag(false);
    try {
      const { dataUrl, mimeType } = await compressImageToDataUrl(file);
      setPhotoDataUrl(dataUrl);
      setPhotoMimeType(mimeType);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not load this image.");
    } finally {
      e.target.value = "";
    }
  };

  const toggleSymptom = (symptom: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(symptom) ? prev.filter((s) => s !== symptom) : [...prev, symptom]
    );
  };

  const handleAnalyze = async () => {
    if (!photoDataUrl) {
      setErrorMsg("Please take or upload a clear crop photo first.");
      return;
    }

    setAnalyzing(true);
    setErrorMsg(null);
    setDiagnosis(null);
    setSavedFlag(false);

    try {
      const res = await fetch("/api/analyze-crop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          crop: selectedCrop,
          imageBase64: photoDataUrl,
          mimeType: photoMimeType,
          symptomNotes: selectedSymptoms,
        }),
      });

      const payload = (await res.json()) as {
        result?: DiagnosisResult;
        error?: string;
      };

      if (!res.ok || !payload.result) {
        throw new Error(
          payload.error || "Could not inspect the crop photo right now. Please try again."
        );
      }

      setDiagnosis(payload.result);

      // Automatically save clear analyses to offline Crop History
      if (payload.result.imageQuality === "clear") {
        const thumb = await createThumbnailDataUrl(photoDataUrl, 480);
        const report: SavedCropReport = {
          id: `rep_${Date.now()}`,
          crop: selectedCrop,
          createdAt: new Date().toISOString(),
          imageDataUrl: thumb,
          symptomNotes: selectedSymptoms,
          result: payload.result,
        };
        await onSaveReport(report);
        setSavedFlag(true);
      }

      setTimeout(() => {
        resultSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Network error while checking the photo. Please try again."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const handleReset = () => {
    setPhotoDataUrl(null);
    setDiagnosis(null);
    setSelectedSymptoms([]);
    setErrorMsg(null);
    setSavedFlag(false);
  };

  const cropObj = getCropById(selectedCrop);
  const doctorInstructionsSpeech =
    "AI Crop Doctor. Step 1: Tap the photo of your crop, such as Rice, Wheat, Maize, Potato, Tomato, or Mustard. Step 2: Take a close, bright photo of one sick leaf or plant part. Step 3: Tap Check Plant Photo to see possible pests, diseases, and safe next steps.";

  const categoryColor = (cat: DiagnosisResult["category"]) => {
    if (cat === "Healthy") return "text-[#15803D]";
    if (cat === "Pest" || cat === "Disease") return "text-[#B91C1C]";
    if (cat === "Nutrient Deficiency") return "text-[#B45309]";
    return "text-[#92400E]";
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Screen Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#142218]">
            AI Crop Doctor
          </h1>
          <p className="text-sm sm:text-base text-[#4B5D50] mt-1">
            Select your crop, take a clear leaf photo, and check for pests or diseases.
          </p>
        </div>
        <VoiceButton text={doctorInstructionsSpeech} label="Listen to Steps" />
      </div>

      {/* Main 2-Column Workspace on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Step 1 Crop Selection & Step 2 Photo Input */}
        <div className="lg:col-span-7 space-y-6">
          {/* Step 1: Photo-Based Crop Selector */}
          <section className="bg-white border border-[#DDE4D7] rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg sm:text-xl font-bold text-[#142218]">
                1. Tap Your Crop
              </h2>
              <span className="text-sm font-semibold text-[#15803D]">
                Selected: {cropObj.name}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {CROPS.map((crop) => {
                const isSelected = crop.id === selectedCrop;
                return (
                  <button
                    key={crop.id}
                    type="button"
                    onClick={() => setSelectedCrop(crop.id)}
                    aria-pressed={isSelected}
                    className={`group relative rounded-2xl overflow-hidden text-left transition-transform cursor-pointer active:scale-[0.98] ${
                      isSelected
                        ? "ring-4 ring-[#15803D] ring-offset-2"
                        : "border border-[#DDE4D7] hover:border-[#15803D]"
                    }`}
                  >
                    <div className="aspect-[4/3] w-full relative bg-[#E5EFE1]">
                      <CropPhoto
                        src={crop.image}
                        alt={`${crop.name} crop`}
                        label={crop.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                      {isSelected && (
                        <div className="absolute top-2 right-2 w-7 h-7 rounded-full bg-[#15803D] text-white flex items-center justify-center">
                          <Check className="w-4 h-4 stroke-[3]" aria-hidden="true" />
                        </div>
                      )}
                      <div className="absolute bottom-2 left-3 right-2">
                        <p className="text-base font-bold text-white leading-tight">
                          {crop.name}
                        </p>
                        <p className="text-xs text-white/90">{crop.season}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 2: Camera Capture & Photo Upload */}
          <section className="bg-white border border-[#DDE4D7] rounded-2xl p-5 sm:p-6 space-y-5">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-[#142218]">
                2. Take or Upload Plant Photo
              </h2>
              <p className="text-sm text-[#4B5D50] mt-1">
                Hold your phone close to one affected leaf, stem, or pod in bright daylight.
              </p>
            </div>

            {/* Hidden Inputs */}
            <input
              ref={nativeCameraRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Capture crop photo with camera"
            />
            <input
              ref={fileUploadRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Upload crop photo from device"
            />

            {/* Two Big Accessible Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleOpenCamera}
                className="flex items-center justify-center gap-3 min-h-[64px] px-5 py-4 rounded-2xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-base transition-colors cursor-pointer active:scale-[0.98]"
              >
                <Camera className="w-6 h-6 shrink-0" aria-hidden="true" />
                <span>Take Photo (Camera)</span>
              </button>

              <button
                type="button"
                onClick={() => fileUploadRef.current?.click()}
                className="flex items-center justify-center gap-3 min-h-[64px] px-5 py-4 rounded-2xl bg-[#EFF4EC] hover:bg-[#E2ECDD] border border-[#CAD8C3] text-[#142218] font-bold text-base transition-colors cursor-pointer active:scale-[0.98]"
              >
                <Upload className="w-6 h-6 text-[#15803D] shrink-0" aria-hidden="true" />
                <span>Upload From Gallery</span>
              </button>
            </div>

            {cameraError && (
              <p className="text-xs text-[#92400E] bg-[#FEF7E7] border border-[#F3DCAB] rounded-xl px-4 py-2.5">
                {cameraError}
              </p>
            )}

            {/* Selected Photo Preview */}
            {photoDataUrl ? (
              <div className="space-y-3">
                <div className="relative rounded-2xl overflow-hidden bg-[#142218] border border-[#DDE4D7]">
                  <img
                    src={photoDataUrl}
                    alt={`Uploaded ${selectedCrop} plant for AI check`}
                    className="w-full max-h-[340px] object-contain mx-auto"
                  />
                  <button
                    type="button"
                    onClick={handleReset}
                    aria-label="Remove photo"
                    className="absolute top-3 right-3 min-w-[44px] min-h-[44px] rounded-xl bg-black/70 hover:bg-black text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-xs text-[#4B5D50]">
                  Photo ready for <strong>{selectedCrop}</strong>. Make sure the sick spots or insects are clearly visible.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl bg-[#F7F9F5] border border-dashed border-[#C7D4BF] p-5 text-sm text-[#4B5D50] space-y-2">
                <p className="font-semibold text-[#142218]">Tips for a clear crop photo:</p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Stand in daylight and avoid dark shadows over the leaf.</li>
                  <li>Focus closely on the spotted, chewed, or yellow part.</li>
                  <li>Keep the phone steady so the picture is not blurry.</li>
                </ul>
              </div>
            )}

            {/* Optional Zero-Typing Symptom Taps */}
            <div className="space-y-2.5 pt-1">
              <p className="text-sm font-semibold text-[#142218]">
                Optional: Tap what you see on the plant (no typing needed)
              </p>
              <div className="flex flex-wrap gap-2">
                {QUICK_SYMPTOMS.map((symptom) => {
                  const active = selectedSymptoms.includes(symptom);
                  return (
                    <button
                      key={symptom}
                      type="button"
                      onClick={() => toggleSymptom(symptom)}
                      aria-pressed={active}
                      className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                        active
                          ? "bg-[#15803D] text-white"
                          : "bg-[#F3F6F1] text-[#283B2D] hover:bg-[#E6EFE2] border border-[#D9E2D4]"
                      }`}
                    >
                      {symptom}
                    </button>
                  );
                })}
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-sm"
              >
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-bold">Could Not Check Photo</p>
                    <p className="mt-0.5 leading-relaxed">{errorMsg}</p>
                  </div>
                </div>
                {photoDataUrl && (
                  <button
                    type="button"
                    onClick={handleAnalyze}
                    disabled={analyzing}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#FCA5A5] hover:bg-[#FEE2E2] text-[#991B1B] font-bold text-sm cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>Try Again</span>
                  </button>
                )}
              </div>
            )}

            {/* Analyze CTA */}
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={!photoDataUrl || analyzing}
              className="w-full flex items-center justify-center gap-3 min-h-[58px] px-6 py-4 rounded-2xl bg-[#142218] hover:bg-[#1F3526] disabled:bg-[#9CA99F] disabled:cursor-not-allowed text-white font-bold text-base sm:text-lg transition-colors cursor-pointer active:scale-[0.99]"
            >
              {analyzing ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin shrink-0" aria-hidden="true" />
                  <span>Checking {selectedCrop} Photo with AI...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>Check {selectedCrop} Photo Now</span>
                </>
              )}
            </button>
          </section>
        </div>

        {/* Right Column: Step 3 AI Analysis Result */}
        <div ref={resultSectionRef} className="lg:col-span-5 space-y-5">
          {!diagnosis && !analyzing && (
            <div className="bg-white border border-[#DDE4D7] rounded-2xl p-6 space-y-4">
              <h2 className="text-xl font-bold text-[#142218]">
                Your Crop Report Will Appear Here
              </h2>
              <p className="text-sm text-[#4B5D50] leading-relaxed">
                After you upload or capture a clear photo of your <strong>{selectedCrop}</strong> plant and press <strong>Check {selectedCrop} Photo Now</strong>, KRISHI RAKSHAK AI will inspect the photo and show:
              </p>
              <ul className="space-y-2.5 text-sm text-[#2E4234]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Suspected pest, disease, or nutrient shortage (clearly separated from a confirmed lab diagnosis)</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Visible symptoms, possible causes, confidence, and uncertainty</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Safe next steps and voice read-aloud</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Automatic offline save to Crop History</span>
                </li>
              </ul>
              <div className="pt-3 border-t border-[#E8EEE4] text-xs text-[#546759] flex items-start gap-2">
                <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#15803D]" aria-hidden="true" />
                <span>
                  Safety Promise: If a photo is unclear, the app will ask for a clearer picture instead of guessing. It never invents pesticide dosages.
                </span>
              </div>
            </div>
          )}

          {analyzing && (
            <div
              role="status"
              aria-live="polite"
              className="bg-white border border-[#DDE4D7] rounded-2xl p-8 text-center space-y-5"
            >
              <div className="w-16 h-16 rounded-2xl bg-[#EEF5EB] text-[#15803D] flex items-center justify-center mx-auto">
                <Loader2 className="w-9 h-9 animate-spin" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-xl font-bold text-[#142218]">
                  Checking Your {selectedCrop} Photo...
                </h2>
                <p className="text-sm text-[#4B5D50] max-w-sm mx-auto leading-relaxed">
                  Sending photo securely to AI to inspect leaf spots, insect marks, and nutrient signs. Please wait a few seconds.
                </p>
              </div>
              <div className="flex items-center justify-center gap-2 text-xs font-semibold text-[#15803D]">
                <span>1. Checking clarity</span>
                <span aria-hidden="true">·</span>
                <span>2. Checking pests &amp; disease</span>
                <span aria-hidden="true">·</span>
                <span>3. Preparing safe steps</span>
              </div>
            </div>
          )}

          {/* Unclear / Not a Crop Response */}
          {diagnosis && diagnosis.imageQuality !== "clear" && (
            <div
              role="alert"
              className="bg-[#FFFBEB] border border-[#F5D08A] rounded-2xl p-6 space-y-5"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#FEF3C7] text-[#B45309] flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-7 h-7" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-[#92400E]">
                    {diagnosis.diagnosisStatus || "Unclear Photo — Retake Needed"}
                  </p>
                  <h2 className="text-xl font-extrabold text-[#78350F]">
                    Please Upload a Clearer Crop Photo
                  </h2>
                  <p className="text-sm text-[#92400E] leading-relaxed">
                    {diagnosis.unclearReason ||
                      "This photo is too blurry, dark, or does not clearly show a crop leaf. We never guess a crop problem without a clear picture."}
                  </p>
                </div>
              </div>

              <div className="bg-white/80 border border-[#F3DCAB] rounded-xl p-4 text-sm text-[#78350F] space-y-1">
                <p className="font-bold">How to take a better photo:</p>
                <p>Move closer to one affected leaf, hold still in daylight, and avoid blurry shadows.</p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <VoiceButton
                  text={
                    diagnosis.spokenSummary ||
                    diagnosis.unclearReason ||
                    "This photo is not clear enough. Please take a closer, brighter photo of one affected leaf."
                  }
                  label="Listen"
                />
                <button
                  type="button"
                  onClick={handleOpenCamera}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-sm cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Camera className="w-4 h-4" aria-hidden="true" />
                  <span>Take Another Photo</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileUploadRef.current?.click()}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-xl bg-white border border-[#D4B475] hover:bg-[#FEF3C7] text-[#78350F] font-bold text-sm cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  <span>Choose Photo</span>
                </button>
              </div>
            </div>
          )}

          {/* Clear AI Diagnosis Report */}
          {diagnosis && diagnosis.imageQuality === "clear" && (
            <article className="bg-white border border-[#DDE4D7] rounded-2xl p-6 space-y-5">
              {/* Top Visual Status Banner: Clearly Distinguish Suspected Issue from Confirmed Diagnosis */}
              <div
                className={`p-4 rounded-xl border flex items-start gap-3 ${
                  diagnosis.isHealthy
                    ? "bg-[#EEF7F0] border-[#BFE2C8] text-[#14532D]"
                    : "bg-[#EEF6FB] border-[#C6DFEE] text-[#103850]"
                }`}
              >
                {diagnosis.isHealthy ? (
                  <CheckCircle2 className="w-6 h-6 text-[#15803D] shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <Info className="w-6 h-6 text-[#0369A1] shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <div className="space-y-0.5">
                  <p className="text-sm font-extrabold">
                    {diagnosis.diagnosisStatus ||
                      (diagnosis.isHealthy
                        ? "No Clear Problem Seen — Visual Check Only"
                        : "Suspected Issue — Not a Confirmed Diagnosis")}
                  </p>
                  <p className="text-xs leading-relaxed opacity-90">
                    {diagnosis.isHealthy
                      ? "A photo check shows healthy-looking leaves, but continue checking your field regularly."
                      : "This result is a visual suggestion from your photo—not a confirmed lab diagnosis. Check more plants and confirm with a local KVK officer before spraying."}
                  </p>
                </div>
              </div>

              {/* Crop Name + Possible Problem Header */}
              <div className="space-y-2.5 pb-4 border-b border-[#E6ECE1]">
                <div className="flex items-center flex-wrap gap-2 text-sm font-semibold text-[#546759]">
                  <span className="inline-flex items-center gap-1.5 text-[#142218]">
                    <Sprout className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                    Crop: {diagnosis.cropName || selectedCrop}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className={categoryColor(diagnosis.category)}>
                    {diagnosis.category}
                  </span>
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#546759]">
                    {diagnosis.isHealthy ? "Visual Finding" : "Possible Problem"}
                  </p>
                  <h2 className="text-2xl font-extrabold text-[#142218] mt-0.5">
                    {diagnosis.problemName}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <VoiceButton
                    text={diagnosis.spokenSummary}
                    label="Listen to Report"
                    variant="primary"
                  />
                  {savedFlag && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
                      <Save className="w-4 h-4" aria-hidden="true" />
                      Saved offline to History
                    </span>
                  )}
                </div>
              </div>

              {/* Confidence & Uncertainty Block */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-[#F7F9F5] border border-[#E4EBE0] rounded-xl p-4">
                <div className="sm:col-span-4 space-y-1">
                  <p className="text-xs font-semibold text-[#546759]">AI Confidence</p>
                  <p className="text-lg font-extrabold text-[#142218]">
                    {diagnosis.confidence}
                  </p>
                  <p className="text-xs text-[#4B5D50] leading-snug">
                    {diagnosis.confidenceNote}
                  </p>
                </div>
                <div className="sm:col-span-8 sm:border-l sm:border-[#DDE4D7] sm:pl-4 space-y-1">
                  <p className="text-xs font-bold text-[#142218] flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-[#B45309] shrink-0" aria-hidden="true" />
                    <span>Uncertainty &amp; What Could Look Similar</span>
                  </p>
                  <p className="text-sm text-[#35493B] leading-relaxed">
                    {diagnosis.uncertainty ||
                      "A single photo cannot show roots, soil condition, or tiny fungus spores. Confirm on your field with your local Agriculture Expert Centre (KVK)."}
                  </p>
                </div>
              </div>

              {/* Visible Symptoms */}
              {diagnosis.observedSymptoms.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-base font-bold text-[#142218] flex items-center gap-2">
                    <Eye className="w-5 h-5 text-[#15803D] shrink-0" aria-hidden="true" />
                    <span>Visible Symptoms Seen in Photo</span>
                  </h3>
                  <ul className="list-disc pl-6 space-y-1.5 text-sm sm:text-base text-[#2D4032] leading-relaxed">
                    {diagnosis.observedSymptoms.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Possible Causes */}
              {diagnosis.possibleCauses.length > 0 && (
                <div className="space-y-2.5 pt-3 border-t border-[#EDF2E9]">
                  <h3 className="text-base font-bold text-[#142218] flex items-center gap-2">
                    <Info className="w-5 h-5 text-[#0369A1] shrink-0" aria-hidden="true" />
                    <span>Possible Causes</span>
                  </h3>
                  <ul className="list-disc pl-6 space-y-1.5 text-sm sm:text-base text-[#2D4032] leading-relaxed">
                    {diagnosis.possibleCauses.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Recommended Safe Next Steps */}
              {diagnosis.recommendedNextSteps.length > 0 && (
                <div className="space-y-2.5 pt-3 border-t border-[#EDF2E9]">
                  <h3 className="text-base font-bold text-[#142218] flex items-center gap-2">
                    <ListChecks className="w-5 h-5 text-[#15803D] shrink-0" aria-hidden="true" />
                    <span>Recommended Safe Next Steps</span>
                  </h3>
                  <ol className="space-y-2 text-sm sm:text-base text-[#1E3123] leading-relaxed">
                    {diagnosis.recommendedNextSteps.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-lg bg-[#EEF4EB] text-[#15803D] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                          {idx + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Safety Reminder */}
              <div className="p-4 rounded-xl bg-[#FEF7E7] border-2 border-[#F0D69A] text-sm text-[#78350F] flex items-start gap-3">
                <ShieldAlert className="w-6 h-6 shrink-0 mt-0.5 text-[#B45309]" aria-hidden="true" />
                <div>
                  <p className="font-extrabold">Safety Warning: No Pesticide Dosages Given</p>
                  <p className="mt-0.5 leading-relaxed">
                    {diagnosis.safetyWarning ||
                      "Do not guess or mix pesticide dosages. Show this saved report and a fresh leaf to your local Agriculture Expert Centre (KVK), Block Agriculture Officer, or call the Farmer Helpline (1800-180-1551) before spraying."}
                  </p>
                </div>
              </div>

              {/* Connected Follow-up Actions */}
              <div className="flex flex-wrap gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate("protection", selectedCrop)}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2 rounded-xl bg-[#EEF4EB] hover:bg-[#E0EBDB] text-[#142218] font-semibold text-sm cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ShieldCheck className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                  <span>{selectedCrop} Protection Guide</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2 rounded-xl bg-white border border-[#CFD9C8] hover:bg-[#F5F8F3] text-[#142218] font-semibold text-sm cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Check Another Plant</span>
                </button>
              </div>
            </article>
          )}
        </div>
      </div>

      {/* Live Camera Capture Modal */}
      {cameraOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Take crop photo"
        >
          <div className="bg-white rounded-3xl overflow-hidden max-w-lg w-full shadow-2xl">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#DDE4D7]">
              <h3 className="font-bold text-base text-[#142218]">
                Point Camera at {selectedCrop} Leaf
              </h3>
              <button
                type="button"
                onClick={() => {
                  stopCameraStream();
                  setCameraOpen(false);
                }}
                aria-label="Close camera"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl hover:bg-[#F1F5EE] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-black aspect-[4/3] w-full flex items-center justify-center">
              <video
                ref={videoRef}
                playsInline
                autoPlay
                muted
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4 flex items-center justify-between gap-3 bg-white">
              <button
                type="button"
                onClick={() => {
                  stopCameraStream();
                  setCameraOpen(false);
                }}
                className="min-h-[52px] px-5 rounded-xl bg-[#EEF3EB] text-[#142218] font-semibold text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCaptureFrame}
                className="flex-1 inline-flex items-center justify-center gap-2 min-h-[52px] px-6 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-base cursor-pointer"
              >
                <Camera className="w-5 h-5" aria-hidden="true" />
                <span>Capture Photo</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
