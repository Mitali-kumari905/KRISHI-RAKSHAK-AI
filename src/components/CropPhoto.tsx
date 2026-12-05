import { useState } from "react";
import { Sprout } from "lucide-react";

interface CropPhotoProps {
  src: string;
  alt: string;
  label: string;
  className?: string;
}

export function CropPhoto({ src, alt, label, className = "" }: CropPhotoProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#E4EFE0] to-[#CBE0C3] text-[#16532D] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Sprout className="w-8 h-8 mb-1.5" aria-hidden="true" />
        <span className="text-xs font-semibold">{label}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
