import { useState } from "react";
import {
  History,
  Camera,
  Trash2,
  ChevronDown,
  ChevronUp,
  WifiOff,
  ShieldCheck,
} from "lucide-react";
import { CropId, SavedCropReport, ScreenId } from "../types";
import { VoiceButton } from "../components/VoiceButton";
import { CropPhotoPicker } from "../components/CropPhotoPicker";

interface CropHistoryScreenProps {
  reports: SavedCropReport[];
  loading: boolean;
  onDeleteReport: (id: string) => Promise<void>;
  onNavigate: (screen: ScreenId, crop?: CropId) => void;
}

function formatReportDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function CropHistoryScreen({
  reports,
  loading,
  onDeleteReport,
  onNavigate,
}: CropHistoryScreenProps) {
  const [filterCrop, setFilterCrop] = useState<CropId | "All">("All");
  const [expandedId, setExpandedId] = useState<string | null>(
    reports[0]?.id ?? null
  );

  const availableCrops = Array.from(new Set(reports.map((r) => r.crop)));
  const visibleReports =
    filterCrop === "All"
      ? reports
      : reports.filter((r) => r.crop === filterCrop);

  const historyVoiceText =
    reports.length === 0
      ? "Saved Crop History. You have no saved crop reports yet. Tap Open AI Crop Doctor to take your first plant photo."
      : `Saved Crop History. You have ${reports.length} saved crop ${
          reports.length === 1 ? "report" : "reports"
        } stored on this phone for offline viewing. Tap Listen on any report to hear its summary again.`;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#142218]">
            Saved Crop History
          </h1>
          <p className="text-sm sm:text-base text-[#4B5D50] mt-1">
            Your past crop photos and reports saved on this phone.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <VoiceButton text={historyVoiceText} label="Listen" />
          <button
            type="button"
            onClick={() => onNavigate("doctor")}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-sm cursor-pointer whitespace-nowrap shrink-0"
          >
            <Camera className="w-5 h-5" aria-hidden="true" />
            <span>New Crop Photo Check</span>
          </button>
        </div>
      </div>

      {/* Offline Availability Info */}
      <div className="bg-[#EEF5EB] border border-[#D4E0CD] rounded-2xl p-4 flex items-center gap-3 text-sm text-[#243B2A]">
        <WifiOff className="w-5 h-5 text-[#15803D] shrink-0" aria-hidden="true" />
        <span>
          <strong>Works Offline:</strong> Saved crop photos and reports stay on your phone so you can show them at your local Agriculture Expert Centre (KVK) without internet.
        </span>
      </div>

      {/* Picture-Based Crop Filter */}
      {reports.length > 0 && availableCrops.length > 1 && (
        <section className="bg-white border border-[#DDE4D7] rounded-2xl p-5 space-y-3">
          <p className="text-sm font-bold text-[#142218]">Filter Saved Reports by Crop Photo</p>
          <CropPhotoPicker
            selected={filterCrop}
            onSelect={setFilterCrop}
            includeAll
            compact
            availableCrops={availableCrops}
            label="Filter saved crop reports"
          />
        </section>
      )}

      {/* Loading */}
      {loading && (
        <div className="bg-white border border-[#DDE4D7] rounded-2xl p-8 text-center text-[#4B5D50]">
          Loading saved reports from this phone...
        </div>
      )}

      {/* Empty State */}
      {!loading && reports.length === 0 && (
        <div className="bg-white border border-[#DDE4D7] rounded-3xl p-8 sm:p-10 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-[#EEF4EB] text-[#15803D] flex items-center justify-center mx-auto">
            <History className="w-8 h-8" aria-hidden="true" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h2 className="text-xl font-bold text-[#142218]">
              No Saved Crop Reports Yet
            </h2>
            <p className="text-sm sm:text-base text-[#4B5D50] leading-relaxed">
              Take your first plant photo in AI Crop Doctor. Clear reports save here automatically so you can open them anytime, even offline.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("doctor")}
            className="inline-flex items-center justify-center gap-2.5 min-h-[56px] px-7 py-3.5 rounded-2xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-base cursor-pointer"
          >
            <Camera className="w-5 h-5" aria-hidden="true" />
            <span>Open AI Crop Doctor</span>
          </button>
        </div>
      )}

      {/* Report List */}
      {!loading && visibleReports.length > 0 && (
        <div className="space-y-4">
          {visibleReports.map((report) => {
            const isOpen = expandedId === report.id;
            const categoryTextColor =
              report.result.category === "Healthy"
                ? "text-[#15803D]"
                : report.result.category === "Nutrient Deficiency"
                ? "text-[#B45309]"
                : "text-[#B91C1C]";

            return (
              <article
                key={report.id}
                className="bg-white border border-[#DDE4D7] rounded-2xl overflow-hidden"
              >
                <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4 min-w-0">
                    <img
                      src={report.imageDataUrl}
                      alt={`Saved ${report.crop} plant photo`}
                      className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover bg-[#142218] shrink-0 border border-[#DDE4D7]"
                    />
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center flex-wrap gap-1.5 text-xs font-semibold text-[#546759]">
                        <span className="text-[#142218]">{report.crop}</span>
                        <span aria-hidden="true">·</span>
                        <span className={categoryTextColor}>{report.result.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>Confidence: {report.result.confidence}</span>
                      </div>
                      <h2 className="text-lg sm:text-xl font-bold text-[#142218] leading-snug">
                        {report.result.problemName}
                      </h2>
                      <p className="text-xs text-[#546759] tabular-nums">
                        Checked on {formatReportDate(report.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center flex-wrap gap-2.5 shrink-0">
                    <VoiceButton
                      text={report.result.spokenSummary}
                      label="Listen"
                      variant="quiet"
                    />
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : report.id)}
                      aria-expanded={isOpen}
                      className="inline-flex items-center gap-1.5 min-h-[48px] px-4 py-2 rounded-xl bg-white border border-[#CFD9C8] hover:bg-[#F5F8F3] text-sm font-bold text-[#142218] cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>{isOpen ? "Hide Details" : "View Details"}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="px-5 pb-5 pt-4 border-t border-[#E8EEE4] bg-[#FAFBF9] space-y-4">
                    <div className="text-xs sm:text-sm text-[#103850] bg-[#EEF6FB] border border-[#C6DFEE] rounded-xl p-3.5 space-y-1">
                      <p className="font-bold">
                        {report.result.diagnosisStatus ||
                          (report.result.isHealthy
                            ? "No Clear Problem Seen — Visual Check Only"
                            : "Suspected Issue — Not a Confirmed Diagnosis")}
                      </p>
                      {report.result.uncertainty && (
                        <p className="leading-relaxed">{report.result.uncertainty}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm sm:text-base">
                      <div className="space-y-2">
                        <h3 className="font-bold text-[#142218]">Visible Symptoms</h3>
                        <ul className="list-disc pl-5 space-y-1 text-[#35493B]">
                          {report.result.observedSymptoms.map((s, idx) => (
                            <li key={idx}>{s}</li>
                          ))}
                        </ul>

                        {report.result.possibleCauses.length > 0 && (
                          <div className="pt-2">
                            <h3 className="font-bold text-[#142218] mb-1">Possible Causes</h3>
                            <ul className="list-disc pl-5 space-y-1 text-[#35493B]">
                              {report.result.possibleCauses.map((c, idx) => (
                                <li key={idx}>{c}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      <div className="space-y-2">
                        <h3 className="font-bold text-[#142218]">Recommended Safe Next Steps</h3>
                        <ol className="list-decimal pl-5 space-y-1 text-[#2A3D2F]">
                          {report.result.recommendedNextSteps.map((step, idx) => (
                            <li key={idx}>{step}</li>
                          ))}
                        </ol>
                        <p className="text-xs sm:text-sm text-[#78350F] bg-[#FEF7E7] border border-[#F0D69A] rounded-xl p-3 mt-3">
                          {report.result.safetyWarning}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#E8EEE4] flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onNavigate("protection", report.crop)}
                        className="inline-flex items-center gap-2 min-h-[48px] px-4 py-2 rounded-xl bg-[#EEF4EB] hover:bg-[#DFEBDA] text-[#142218] text-sm font-bold cursor-pointer"
                      >
                        <ShieldCheck className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                        <span>Open {report.crop} Protection Guide</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteReport(report.id)}
                        className="inline-flex items-center gap-2 min-h-[48px] px-4 py-2 rounded-xl text-[#B91C1C] hover:bg-[#FEF2F2] text-sm font-bold cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                        <span>Delete Report</span>
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
