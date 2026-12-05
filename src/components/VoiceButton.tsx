import { useEffect, useState } from "react";
import { Volume2, Square } from "lucide-react";
import { isSpeechSupported, speakText, stopSpeaking } from "../lib/speech";

interface VoiceButtonProps {
  text: string;
  label?: string;
  stopLabel?: string;
  variant?: "primary" | "secondary" | "quiet";
  className?: string;
}

export function VoiceButton({
  text,
  label = "Listen",
  stopLabel = "Stop Audio",
  variant = "secondary",
  className = "",
}: VoiceButtonProps) {
  const [speaking, setSpeaking] = useState(false);
  const supported = isSpeechSupported();

  useEffect(() => {
    return () => {
      if (speaking) {
        stopSpeaking();
      }
    };
  }, [speaking]);

  if (!supported) return null;

  const handleToggle = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
    } else {
      const ok = speakText(text, {
        onStart: () => setSpeaking(true),
        onEnd: () => setSpeaking(false),
      });
      if (!ok) setSpeaking(false);
    }
  };

  const styles =
    variant === "primary"
      ? "bg-[#15803D] text-white hover:bg-[#166534] border border-transparent"
      : variant === "quiet"
      ? "bg-[#EDF2E9] text-[#142218] hover:bg-[#E1EAD9] border border-[#D4DFCD]"
      : "bg-white text-[#142218] hover:bg-[#F1F5EE] border border-[#CFD9C8]";

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={speaking}
      className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98] ${styles} ${className}`}
    >
      {speaking ? (
        <>
          <Square className="w-4 h-4 fill-current shrink-0" aria-hidden="true" />
          <span>{stopLabel}</span>
        </>
      ) : (
        <>
          <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
