import { Check, LayoutGrid } from "lucide-react";
import { CROPS } from "../data/agriData";
import { CropId } from "../types";
import { CropPhoto } from "./CropPhoto";

interface CropPhotoPickerProps {
  selected: CropId | "All";
  onSelect: (crop: CropId | "All") => void;
  includeAll?: boolean;
  compact?: boolean;
  availableCrops?: CropId[];
  label?: string;
}

export function CropPhotoPicker({
  selected,
  onSelect,
  includeAll = false,
  compact = false,
  availableCrops,
  label = "Choose a crop",
}: CropPhotoPickerProps) {
  const cropsToShow = availableCrops
    ? CROPS.filter((c) => availableCrops.includes(c.id))
    : CROPS;

  return (
    <div role="group" aria-label={label} className="space-y-2.5">
      {includeAll && (
        <button
          type="button"
          onClick={() => onSelect("All")}
          aria-pressed={selected === "All"}
          className={`inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
            selected === "All"
              ? "bg-[#15803D] text-white"
              : "bg-[#F3F6F1] text-[#142218] hover:bg-[#E4EDE0] border border-[#CFD9C8]"
          }`}
        >
          <LayoutGrid className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Show All Crops</span>
          {selected === "All" && <Check className="w-4 h-4 stroke-[3] shrink-0" aria-hidden="true" />}
        </button>
      )}

      <div
        className={`grid gap-3 ${
          compact
            ? "grid-cols-3 sm:grid-cols-6"
            : "grid-cols-2 sm:grid-cols-3"
        }`}
      >
        {cropsToShow.map((crop) => {
          const isSelected = selected === crop.id;
          return (
            <button
              key={crop.id}
              type="button"
              onClick={() => onSelect(crop.id)}
              aria-pressed={isSelected}
              className={`group relative rounded-2xl overflow-hidden text-left transition-transform cursor-pointer active:scale-[0.98] min-h-[84px] ${
                isSelected
                  ? "ring-4 ring-[#15803D] ring-offset-2"
                  : "border border-[#CFD9C8] hover:border-[#15803D]"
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
                <div className="absolute bottom-2 left-2.5 right-2">
                  <p
                    className={`font-bold text-white leading-tight ${
                      compact ? "text-sm" : "text-base"
                    }`}
                  >
                    {crop.name}
                  </p>
                  {!compact && (
                    <p className="text-xs text-white/90 mt-0.5">{crop.season}</p>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
