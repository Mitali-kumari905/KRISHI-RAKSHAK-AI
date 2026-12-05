import { useEffect, useState } from "react";
import {
  ShieldCheck,
  Sprout,
  PhoneCall,
  AlertTriangle,
  Camera,
  ClipboardCheck,
} from "lucide-react";
import { CROP_PROTECTION_GUIDES, getCropById } from "../data/agriData";
import { CropId } from "../types";
import { CropPhotoPicker } from "../components/CropPhotoPicker";
import { VoiceButton } from "../components/VoiceButton";

interface CropProtectionScreenProps {
  initialCrop: CropId;
  onStartCropCheck: (crop: CropId) => void;
}

export function CropProtectionScreen({
  initialCrop,
  onStartCropCheck,
}: CropProtectionScreenProps) {
  const [selectedCrop, setSelectedCrop] = useState<CropId>(initialCrop);

  useEffect(() => {
    setSelectedCrop(initialCrop);
  }, [initialCrop]);

  const guide = CROP_PROTECTION_GUIDES[selectedCrop];
  const cropInfo = getCropById(selectedCrop);

  const voiceText = `Crop Protection Guide for ${cropInfo.name}. Step 1, prevent problems early: ${guide.preventiveSteps.join(
    " "
  )} Step 2, safe early care: ${guide.safeEarlyCare.join(
    " "
  )} Safety warning: Never guess chemical dosages. Always ask your local Agriculture Expert Centre or call the toll-free Farmer Helpline at 1800 180 1551.`;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#142218]">
            Crop Protection &amp; Safe Care
          </h1>
          <p className="text-sm sm:text-base text-[#4B5D50] mt-1">
            Tap your crop photo for simple prevention steps, safe care, and expert help.
          </p>
        </div>
        <VoiceButton text={voiceText} label="Listen to Guide" variant="primary" />
      </div>

      {/* Picture-Based Crop Selector */}
      <section className="bg-white border border-[#DDE4D7] rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-base font-bold text-[#142218]">Tap Your Crop Photo</p>
          <span className="text-sm font-bold text-[#15803D]">{cropInfo.name}</span>
        </div>
        <CropPhotoPicker
          selected={selectedCrop}
          onSelect={(val) => {
            if (val !== "All") setSelectedCrop(val);
          }}
          compact
          label="Choose crop for protection guide"
        />
      </section>

      {/* Main 3-Part Protection Guidance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
        {/* 1. Preventive Farming */}
        <section className="bg-white border border-[#DDE4D7] rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Sprout className="w-6 h-6 text-[#15803D] shrink-0" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[#142218]">
              1. Prevent Problems Early
            </h2>
          </div>
          <p className="text-xs font-semibold text-[#546759]">
            {cropInfo.name} · {cropInfo.season}
          </p>
          <ul className="list-disc pl-5 space-y-2.5 text-sm sm:text-base text-[#2F4335] leading-relaxed">
            {guide.preventiveSteps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ul>
        </section>

        {/* 2. Safe Early Care */}
        <section className="bg-white border border-[#DDE4D7] rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-6 h-6 text-[#15803D] shrink-0" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[#142218]">
              2. Safe Early Care
            </h2>
          </div>
          <p className="text-xs font-semibold text-[#546759]">
            Simple field steps before using chemicals
          </p>
          <ul className="list-disc pl-5 space-y-2.5 text-sm sm:text-base text-[#2F4335] leading-relaxed">
            {guide.safeEarlyCare.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ul>
        </section>

        {/* 3. When to Consult an Expert */}
        <section className="bg-white border border-[#DDE4D7] rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-6 h-6 text-[#B45309] shrink-0" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[#142218]">
              3. When to Call an Expert
            </h2>
          </div>
          <p className="text-xs font-semibold text-[#546759]">
            Get help fast if you see these warning signs
          </p>
          <ul className="list-disc pl-5 space-y-2.5 text-sm sm:text-base text-[#2F4335] leading-relaxed">
            {guide.whenToCallExpert.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ul>
        </section>
      </div>

      {/* Chemical Safety Warning & Bihar Expert Consultation Box */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div
          role="note"
          className="lg:col-span-6 bg-[#FEF7E7] border-2 border-[#F0D69A] rounded-2xl p-6 space-y-3"
        >
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-6 h-6 text-[#B45309] shrink-0" aria-hidden="true" />
            <h2 className="text-lg font-extrabold text-[#78350F]">
              Safety Warning: Safe Spraying Rules
            </h2>
          </div>
          <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-[#78350F] leading-relaxed">
            <li>
              Never guess chemical names or dosages. Always confirm exact treatment with your local <strong>Agriculture Expert Centre (KVK)</strong> or <strong>Block Agriculture Officer</strong>.
            </li>
            <li>
              Cover your nose, mouth, hands, and eyes when spraying, and never spray against strong wind.
            </li>
            <li>
              Keep children and animals away from freshly sprayed fields, and wash hands and clothes with soap afterward.
            </li>
            <li>
              Do not spray flowering crops like Mustard during bright daytime hours so honeybees stay safe.
            </li>
          </ul>
        </div>

        <div className="lg:col-span-6 bg-[#EEF5EB] border border-[#CFE0C8] rounded-2xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <ClipboardCheck className="w-6 h-6 text-[#15803D] shrink-0" aria-hidden="true" />
              <h2 className="text-lg font-bold text-[#142218]">
                Visiting Your Local Agriculture Officer
              </h2>
            </div>
            <p className="text-sm sm:text-base text-[#2F4335] leading-relaxed">
              Bring 2 or 3 fresh sick leaves in a clean paper bag along with your saved photo report from <strong>KRISHI RAKSHAK AI</strong>. This helps the officer confirm the exact problem and advise the right safe treatment.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href="tel:18001801551"
              className="inline-flex items-center justify-center gap-2 min-h-[54px] px-5 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-sm sm:text-base whitespace-nowrap shrink-0"
            >
              <PhoneCall className="w-5 h-5" aria-hidden="true" />
              <span>Call Helpline 1800-180-1551</span>
            </a>

            <button
              type="button"
              onClick={() => onStartCropCheck(selectedCrop)}
              className="inline-flex items-center justify-center gap-2 min-h-[54px] px-5 py-3 rounded-xl bg-white border border-[#C6D5BE] hover:bg-[#F7FBF6] text-[#142218] font-bold text-sm sm:text-base cursor-pointer whitespace-nowrap shrink-0"
            >
              <Camera className="w-5 h-5 text-[#15803D]" aria-hidden="true" />
              <span>Check {cropInfo.name} Photo</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
