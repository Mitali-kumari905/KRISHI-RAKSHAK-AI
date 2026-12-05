import { useState } from "react";
import {
  Users,
  Camera,
  Plus,
  AlertTriangle,
  X,
  CheckCircle2,
  MapPin,
} from "lucide-react";
import {
  BIHAR_DISTRICT_LIST,
  QUICK_ALERT_PROBLEMS,
  SAMPLE_COMMUNITY_ALERTS,
  getCropById,
} from "../data/agriData";
import { CommunityAlert, CropId } from "../types";
import { CropPhoto } from "../components/CropPhoto";
import { CropPhotoPicker } from "../components/CropPhotoPicker";
import { VoiceButton } from "../components/VoiceButton";

interface CommunityAlertsScreenProps {
  onStartCropCheck: (crop: CropId) => void;
}

export function CommunityAlertsScreen({ onStartCropCheck }: CommunityAlertsScreenProps) {
  const [alerts, setAlerts] = useState<CommunityAlert[]>(SAMPLE_COMMUNITY_ALERTS);
  const [cropFilter, setCropFilter] = useState<CropId | "All">("All");
  const [districtFilter, setDistrictFilter] = useState<string>("All");
  const [showReportForm, setShowReportForm] = useState(false);

  // Minimal-typing demo submission fields
  const [newCrop, setNewCrop] = useState<CropId>("Rice");
  const [newDistrict, setNewDistrict] = useState<string>("Patna");
  const [selectedPreset, setSelectedPreset] = useState<number>(0);
  const [customNote, setCustomNote] = useState<string>("");
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const visibleAlerts = alerts.filter((a) => {
    const matchCrop = cropFilter === "All" || a.crop === cropFilter;
    const matchDist = districtFilter === "All" || a.district === districtFilter;
    return matchCrop && matchDist;
  });

  const handleSubmitDemoAlert = (e: React.FormEvent) => {
    e.preventDefault();
    const preset = QUICK_ALERT_PROBLEMS[selectedPreset] || QUICK_ALERT_PROBLEMS[0];
    const problemTitle = customNote.trim() || preset.label;

    const created: CommunityAlert = {
      id: `local-demo-${Date.now()}`,
      crop: newCrop,
      problemName: problemTitle,
      category: preset.category,
      district: newDistrict,
      block: `${newDistrict} Area`,
      reportDate: "Just now",
      reportCount: 1,
      summary: "Shared on this phone as a sample demonstration alert.",
      actionTip: "Check nearby plants and verify leaf signs with AI Crop Doctor or your local Agriculture Centre (KVK).",
      isDemo: true,
    };

    setAlerts((prev) => [created, ...prev]);
    setCustomNote("");
    setShowReportForm(false);
    setSubmittedNotice(true);
    setTimeout(() => setSubmittedNotice(false), 5000);
  };

  const alertsVoiceScript =
    "Community Disease Alerts. Warning: These are sample reports from nearby farmers in Bihar to show how village alerts work. Tap a crop photo to filter reports, and tap Check My Crop if you see similar signs in your field.";

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#142218]">
            Community Disease Alerts
          </h1>
          <p className="text-sm sm:text-base text-[#4B5D50] mt-1">
            Similar crop problems reported by nearby farmers across Bihar.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <VoiceButton text={alertsVoiceScript} label="Listen" />
          <button
            type="button"
            onClick={() => setShowReportForm((v) => !v)}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-sm cursor-pointer whitespace-nowrap shrink-0"
          >
            {showReportForm ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
            <span>{showReportForm ? "Close Form" : "Share Sample Report"}</span>
          </button>
        </div>
      </div>

      {/* Clear Visual Warning: Sample Demonstration Data */}
      <section
        role="note"
        className="bg-[#FFFBEB] border-2 border-[#F3D89B] rounded-2xl p-4 sm:p-5 flex items-start gap-3.5"
      >
        <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] text-[#B45309] flex items-center justify-center shrink-0">
          <AlertTriangle className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="text-sm text-[#78350F] leading-relaxed">
          <p className="font-extrabold">Sample Demonstration Reports Only</p>
          <p className="mt-0.5">
            The farmer reports below are clearly labelled <strong>sample data</strong> showing how local crop alerts work until live village reporting is connected.
          </p>
        </div>
      </section>

      {submittedNotice && (
        <div
          role="status"
          className="bg-[#EEF7F0] border border-[#BFE2C8] rounded-2xl p-4 flex items-center gap-2.5 text-sm font-bold text-[#166534]"
        >
          <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>Your sample report was added to the list below.</span>
        </div>
      )}

      {/* Minimal-Typing Demo Report Form */}
      {showReportForm && (
        <form
          onSubmit={handleSubmitDemoAlert}
          className="bg-white border border-[#DDE4D7] rounded-2xl p-5 sm:p-6 space-y-5"
        >
          <div>
            <h2 className="text-xl font-bold text-[#142218]">
              Share a Sample Farmer Alert (Tap to Fill)
            </h2>
            <p className="text-sm text-[#4B5D50] mt-0.5">
              Tap your crop photo, district, and what you see. Typing is optional.
            </p>
          </div>

          <div className="space-y-2.5">
            <p className="text-sm font-bold text-[#142218]">1. Tap Your Crop Photo</p>
            <CropPhotoPicker
              selected={newCrop}
              onSelect={(val) => {
                if (val !== "All") setNewCrop(val);
              }}
              compact
              label="Choose crop for sample alert"
            />
          </div>

          <div className="space-y-2.5">
            <p className="text-sm font-bold text-[#142218]">2. Tap What You See on the Plant</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {QUICK_ALERT_PROBLEMS.map((item, idx) => {
                const active = selectedPreset === idx;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setSelectedPreset(idx)}
                    aria-pressed={active}
                    className={`min-h-[50px] px-4 py-2.5 rounded-xl text-left text-sm font-semibold flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                      active
                        ? "bg-[#15803D] text-white"
                        : "bg-[#F3F6F1] text-[#142218] hover:bg-[#E4EDE0] border border-[#CFD9C8]"
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className={`text-xs ${active ? "text-white/90" : "text-[#546759]"}`}>
                      {item.category}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="alert-district" className="block text-sm font-bold text-[#142218] mb-1.5">
                3. Select Your Bihar District
              </label>
              <select
                id="alert-district"
                value={newDistrict}
                onChange={(e) => setNewDistrict(e.target.value)}
                className="w-full min-h-[50px] px-4 rounded-xl border border-[#CFD9C8] bg-white text-sm font-semibold text-[#142218]"
              >
                {BIHAR_DISTRICT_LIST.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="alert-note" className="block text-sm font-bold text-[#142218] mb-1.5">
                Optional Short Note (Not Required)
              </label>
              <input
                id="alert-note"
                type="text"
                placeholder="Leave blank to use tapped sign above"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                className="w-full min-h-[50px] px-4 rounded-xl border border-[#CFD9C8] bg-white text-sm text-[#142218]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={() => setShowReportForm(false)}
              className="min-h-[48px] px-5 rounded-xl bg-[#EEF3EB] text-sm font-bold text-[#142218] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[48px] px-6 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-bold cursor-pointer"
            >
              Post Sample Alert
            </button>
          </div>
        </form>
      )}

      {/* Picture-Based Crop & District Filter */}
      <section className="bg-white border border-[#DDE4D7] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm font-bold text-[#142218]">Filter Reports by Crop Photo</p>
          <div className="flex items-center gap-2 shrink-0">
            <label htmlFor="filter-district" className="text-sm font-semibold text-[#4B5D50] whitespace-nowrap">
              District:
            </label>
            <select
              id="filter-district"
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              className="min-h-[46px] px-3.5 rounded-xl border border-[#CFD9C8] bg-white text-sm font-semibold text-[#142218]"
            >
              <option value="All">All Bihar Districts</option>
              {BIHAR_DISTRICT_LIST.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <CropPhotoPicker
          selected={cropFilter}
          onSelect={setCropFilter}
          includeAll
          compact
          label="Filter community alerts by crop"
        />
      </section>

      {/* Alert List */}
      {visibleAlerts.length === 0 ? (
        <div className="bg-white border border-[#DDE4D7] rounded-2xl p-8 text-center space-y-2">
          <p className="text-base font-bold text-[#142218]">
            No sample reports match this filter.
          </p>
          <p className="text-sm text-[#4B5D50]">
            Tap Show All Crops or choose All Bihar Districts above.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleAlerts.map((alert) => {
            const cropInfo = getCropById(alert.crop);
            return (
              <article
                key={alert.id}
                className="bg-white border border-[#DDE4D7] rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-[#E5EFE1]">
                    <CropPhoto
                      src={cropInfo.image}
                      alt={cropInfo.name}
                      label={cropInfo.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center flex-wrap gap-1.5 text-xs font-semibold text-[#546759]">
                      <span className="text-[#15803D]">{cropInfo.name}</span>
                      <span aria-hidden="true">·</span>
                      <span>{alert.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>Sample Data</span>
                    </div>

                    <h2 className="text-lg font-bold text-[#142218] leading-snug">
                      {alert.problemName}
                    </h2>

                    <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-[#4B5D50] tabular-nums">
                      <span className="inline-flex items-center gap-1 font-semibold text-[#2C3F31]">
                        <MapPin className="w-3.5 h-3.5 text-[#B45309]" aria-hidden="true" />
                        {alert.district} ({alert.block})
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{alert.reportDate}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-sm text-[#35493B] leading-relaxed">
                  <p>{alert.summary}</p>
                  <p className="text-xs sm:text-sm text-[#4B5D50]">
                    <strong className="text-[#142218]">Field tip:</strong> {alert.actionTip}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#EDF2E9] flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#B45309] tabular-nums">
                    <Users className="w-4 h-4" aria-hidden="true" />
                    {alert.reportCount} similar {alert.reportCount === 1 ? "report" : "reports"}
                  </span>

                  <button
                    type="button"
                    onClick={() => onStartCropCheck(alert.crop)}
                    className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2 rounded-xl bg-[#EEF4EB] hover:bg-[#DFEBDA] text-[#142218] text-sm font-bold cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Camera className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                    <span>Check My {cropInfo.name}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
