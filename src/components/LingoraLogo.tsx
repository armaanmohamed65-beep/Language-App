import React from 'react';

interface LingoraLogoProps {
  compact?: boolean;
  inverted?: boolean;
}

export const LingoraLogo: React.FC<LingoraLogoProps> = ({ compact = false, inverted = false }) => {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        width="30"
        height="30"
        viewBox="0 0 120 120"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="120"
          height="120"
          rx="28"
          fill={inverted ? '#F8F7F0' : '#101E32'}
          className="dark:fill-[#1A2D47]"
        />
        <path
          d="M30 28V78C30 84.6274 35.3726 90 42 90H88"
          stroke={inverted ? '#101E32' : '#F8F7F0'}
          strokeWidth="11"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M50 64C58.5 54 68.5 46 84 42"
          stroke="#39B9A7"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d="M62 74C70 65 78 59 90 56"
          stroke="#B8F36A"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <circle cx="88" cy="30" r="6" fill="#B8F36A" />
      </svg>
      {!compact && (
        <span className="font-display text-lg font-bold tracking-tight text-[#101E32] dark:text-[#F8F7F0]">
          LINGORA
        </span>
      )}
    </span>
  );
};

export function speakEnglishText(text: string, rate = 0.95): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = rate;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Speech synthesis unavailable in restricted headless context
  }
}
